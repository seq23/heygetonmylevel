import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, BookOpen, CheckCircle2, XCircle, Loader2, HelpCircle, TrendingUp, TrendingDown, Bot, X, Home } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSession } from "@/contexts/SessionContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAI } from "@/hooks/useAI";
import { supabase } from "@/integrations/supabase/client";
import AITutor from "@/components/AITutor";
import PhonicsWord from "@/components/PhonicsWord";
import { toast } from "sonner";
import Footer from "@/components/Footer";

interface Question {
  id?: string;
  text: string;
  type: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

interface SkillPerformance {
  correct: number;
  total: number;
}

interface SessionState {
  phase: "loading" | "failed" | "reading" | "questions" | "checkpoint";
  passage: { id?: string; title: string; text: string } | null;
  questions: Question[];
  currentQuestionIndex: number;
  selectedAnswer: string | null;
  showFeedback: boolean;
  isCorrect: boolean | null;
  sessionStats: { correct: number; total: number; skillPerformance: Record<string, SkillPerformance> };
  showTutor: boolean;
}

const Session = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();
  const { session, recordAnswer, setCurrentPassage, checkLevelProgression } = useSession();
  const { t, language } = useLanguage();
  const [levelChangeQueued, setLevelChangeQueued] = useState<{ newLevel: number; direction: 'up' | 'down' } | null>(null);
  const [hasPendingBuddyMessage, setHasPendingBuddyMessage] = useState(false);
  const { getCachedOrGeneratePassage, generateQuestions } = useAI();
  const skillFocus = location.state?.skillFocus;
  const theme = location.state?.theme;
  

  const [state, setState] = useState<SessionState>({
    phase: "loading",
    passage: null,
    questions: [],
    currentQuestionIndex: 0,
    selectedAnswer: null,
    showFeedback: false,
    isCorrect: null,
    sessionStats: { correct: 0, total: 0, skillPerformance: {} },
    showTutor: false,
  });

  // Prevent double-loading with ref
  const hasInitialized = useRef(false);
  const currentSessionId = useRef<string | null>(null);

  useEffect(() => {
    if (!session || !session.readingLevel) {
      navigate("/reading-practice");
      return;
    }
    
    // Only load passage once per session
    if (!hasInitialized.current || currentSessionId.current !== session.id) {
      hasInitialized.current = true;
      currentSessionId.current = session.id;
      loadNewPassage();
    }
  }, [session?.id, session?.readingLevel, navigate]);

  // Store pre-generated questions (from the cache, or written with the passage)
  const [cachedQuestions, setCachedQuestions] = useState<Question[] | null>(null);
  // Questions being written in the background while the child reads the passage
  const questionsInFlight = useRef<Promise<Question[] | null> | null>(null);

  const loadNewPassage = async () => {
    if (!session?.readingLevel) return;

    setState((prev) => ({ ...prev, phase: "loading" }));
    setCachedQuestions(null);
    questionsInFlight.current = null;

    const result = await getCachedOrGeneratePassage(session.readingLevel, skillFocus, theme, language);
    
    if (result) {
      const { passage: passageData, questions: preGeneratedQuestions } = result;
      
      // Store passage in database
      // RLS is insert-only for the browser, so ids are generated here, not read back.
      const passageId = crypto.randomUUID();
      const { error } = await supabase.rpc("add_passage", {
        session_uuid: session.id,
        p_secret: session.secret,
        p_id: passageId,
        p_text: passageData.text,
        p_fk_grade_level: session.readingLevel,
        p_skill_focus: skillFocus || undefined,
      });
      const storedPassage = error ? null : { id: passageId };

      if (storedPassage) {
        setCurrentPassage(storedPassage.id);
      }

      // Questions that came with the passage are kept; otherwise start writing them now,
      // in the background, so they are ready (or nearly) when the child finishes reading.
      if (preGeneratedQuestions.length > 0) {
        setCachedQuestions(preGeneratedQuestions);
      } else {
        questionsInFlight.current = generateQuestions(passageData.text, session.readingLevel, skillFocus, language).catch(() => null);
      }

      setState((prev) => ({
        ...prev,
        phase: "reading",
        passage: {
          id: storedPassage?.id,
          title: passageData.title,
          text: passageData.text,
        },
        questions: [],
        currentQuestionIndex: 0,
        selectedAnswer: null,
        showFeedback: false,
        isCorrect: null,
        showTutor: true, // Default open on all devices
      }));
    } else {
      // Never leave the reader on a spinner that cannot finish.
      setState((prev) => ({ ...prev, phase: "failed", passage: null }));
    }
  };

  const handleReadyForQuestions = async () => {
    if (!state.passage || !session?.readingLevel) return;

    setState((prev) => ({ ...prev, phase: "loading" }));

    // Use cached questions if available, otherwise generate new ones with skillFocus
    const inFlight = questionsInFlight.current;
    questionsInFlight.current = null;
    const questionsData = cachedQuestions
      || (inFlight ? await inFlight : null)
      || await generateQuestions(state.passage.text, session.readingLevel, skillFocus, language);

    if (questionsData) {
      const questionsToInsert = questionsData.map((q) => ({
        id: crypto.randomUUID(),
        passage_id: state.passage!.id,
        text: q.text,
        question_type: q.type,
        correct_answer: q.correctAnswer,
        explanation: q.explanation,
        options: q.options,
      }));

      const { error: questionsError } = await supabase.rpc("add_questions", {
        session_uuid: session.id,
        p_secret: session.secret,
        p_passage_id: state.passage!.id!,
        p_questions: questionsToInsert,
      });
      const storedQuestions = questionsError ? null : questionsToInsert;

      const questionsWithIds = questionsData.map((q, i) => ({
        ...q,
        id: storedQuestions?.[i]?.id,
      }));

      setState((prev) => ({
        ...prev,
        phase: "questions",
        questions: questionsWithIds,
      }));
    } else {
      setState((prev) => ({ ...prev, phase: "failed" }));
    }
  };

  const handleAnswerSelect = (answer: string) => {
    if (state.showFeedback) return;
    setState((prev) => ({ ...prev, selectedAnswer: answer }));
  };

  const handleSubmitAnswer = async () => {
    if (!state.selectedAnswer || !session) return;

    const currentQuestion = state.questions[state.currentQuestionIndex];
    const isCorrect = state.selectedAnswer === currentQuestion.correctAnswer;

    recordAnswer(isCorrect, currentQuestion.type);

    // Check for level progression
    const progression = checkLevelProgression(isCorrect);
    if (progression.levelChanged && progression.newLevel !== null) {
      const gradeText = progression.newLevel <= 12 ? `${t("level.grade")} ${progression.newLevel}` : t("level.college");
      if (progression.direction === 'up') {
        toast.success(`${t("session.levelUp")} ${gradeText}!`, {
          description: t("session.levelUpDesc"),
          duration: 5000,
        });
      } else {
        toast.info(`${t("session.practiceMore")} ${gradeText}`, {
          description: t("session.practiceMoreDesc"),
          duration: 5000,
        });
      }
      setLevelChangeQueued({ newLevel: progression.newLevel, direction: progression.direction });
    }

    if (currentQuestion.id) {
      await supabase.rpc("add_response", {
        session_uuid: session.id,
        p_secret: session.secret,
        p_question_id: currentQuestion.id,
        p_user_answer: state.selectedAnswer,
        p_is_correct: isCorrect,
      });
    }

    setState((prev) => {
      const skillPerf = { ...prev.sessionStats.skillPerformance };
      const skillType = currentQuestion.type;
      
      if (!skillPerf[skillType]) {
        skillPerf[skillType] = { correct: 0, total: 0 };
      }
      skillPerf[skillType].total += 1;
      if (isCorrect) {
        skillPerf[skillType].correct += 1;
      }

      return {
        ...prev,
        showFeedback: true,
        isCorrect,
        sessionStats: {
          correct: prev.sessionStats.correct + (isCorrect ? 1 : 0),
          total: prev.sessionStats.total + 1,
          skillPerformance: skillPerf,
        },
      };
    });
  };

  const handleNextQuestion = () => {
    const isLastQuestion = state.currentQuestionIndex >= state.questions.length - 1;

    if (isLastQuestion) {
      setState((prev) => ({ ...prev, phase: "checkpoint" }));
    } else {
      setState((prev) => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        selectedAnswer: null,
        showFeedback: false,
        isCorrect: null,
      }));
    }
  };

  const handleContinueLearning = () => {
    setLevelChangeQueued(null);
    loadNewPassage();
  };

  const handleEndSession = () => {
    navigate("/summary");
  };

  const toggleTutor = () => {
    setState((prev) => ({ ...prev, showTutor: !prev.showTutor }));
  };

  // Calculate strengths and weaknesses
  const getStrengthsAndWeaknesses = () => {
    const strengths: string[] = [];
    const weaknesses: string[] = [];
    
    Object.entries(state.sessionStats.skillPerformance).forEach(([skill, perf]) => {
      const accuracy = perf.total > 0 ? (perf.correct / perf.total) * 100 : 0;
      if (accuracy >= 70) {
        strengths.push(skill);
      } else if (accuracy < 50 && perf.total > 0) {
        weaknesses.push(skill);
      }
    });

    return { strengths, weaknesses };
  };

  if (!session) return null;

  const gradeLabel =
    session.readingLevel && session.readingLevel <= 12
      ? `${t("level.grade")} ${session.readingLevel}`
      : t("level.college");

  const currentQuestion = state.questions[state.currentQuestionIndex];
  const { strengths, weaknesses } = getStrengthsAndWeaknesses();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 bg-background/80 backdrop-blur-sm border-b border-border z-10">
        <div className="container max-w-7xl py-4 flex items-center gap-4 px-4">
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate("/reading-practice")}
              className="p-2 rounded-xl hover:bg-muted transition-colors"
              aria-label={t("session.goHome")}
              title={t("session.home")}
            >
              <Home className="w-5 h-5 text-muted-foreground" />
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="p-2 rounded-xl hover:bg-muted transition-colors"
              aria-label={t("session.goDashboard")}
              title={t("session.backDashboard")}
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-display font-bold">{t("session.title")}</h1>
            <p className="text-sm text-muted-foreground">{gradeLabel} {t("session.level")}</p>
          </div>
          {state.phase === "questions" && (
            <div className="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
              {state.currentQuestionIndex + 1} / {state.questions.length}
            </div>
          )}
          {(state.phase === "reading" || state.phase === "questions") && (
            <button
              onClick={() => {
                toggleTutor();
                setHasPendingBuddyMessage(false);
              }}
              className={`p-2 rounded-xl transition-colors lg:hidden relative ${
                state.showTutor ? "bg-primary text-primary-foreground" : "hover:bg-muted"
              }`}
              aria-label={t("tutor.toggle")}
            >
              <Bot className="w-5 h-5" />
              {hasPendingBuddyMessage && !state.showTutor && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-accent animate-ping" />
              )}
              {hasPendingBuddyMessage && !state.showTutor && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-accent" />
              )}
            </button>
          )}
        </div>
      </header>

      {/* Main Content - Two Column Layout */}
      <div className="container max-w-7xl px-4">
        <div className="flex flex-col lg:flex-row gap-6 py-6">
          {/* Main Content Area */}
          <main className={`flex-1 ${state.phase === "checkpoint" ? "max-w-4xl mx-auto" : ""}`}>
            {/* Loading State */}
            {state.phase === "loading" && (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-muted-foreground">
                  {state.passage ? t("session.generating") : t("session.creating")}
                </p>
              </div>
            )}

            {/* The passage (or its questions) could not be loaded */}
            {state.phase === "failed" && (
              <div role="alert" className="flex flex-col items-center justify-center py-20 gap-4 text-center px-4">
                <p className="text-lg">{state.passage ? t("session.questionsFailed") : t("session.passageFailed")}</p>
                <button
                  type="button"
                  onClick={state.passage ? handleReadyForQuestions : loadNewPassage}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
                >
                  {t("session.tryAgain")}
                </button>
              </div>
            )}

            {/* Reading Phase */}
            {state.phase === "reading" && state.passage && (
              <div className="space-y-6 fade-in-up">
                <div className="card-elevated">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-display font-bold">{state.passage.title}</h2>
                  </div>
                <div className={`reading-passage text-foreground whitespace-pre-wrap ${
                    session.readingLevel <= 2 
                      ? "text-3xl leading-loose" 
                      : session.readingLevel <= 4 
                        ? "text-2xl leading-relaxed" 
                        : session.readingLevel <= 6 
                          ? "text-xl leading-relaxed" 
                          : session.readingLevel <= 8
                            ? "text-lg leading-relaxed"
                            : "text-base leading-relaxed"
                  }`}>
                    {state.passage.text.split(/\s+/).map((word, index) => (
                      <PhonicsWord key={index} word={word} gradeLevel={session.readingLevel} />
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-muted/50 flex items-start gap-3">
                  <HelpCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-muted-foreground">
                    {t("session.readingHelp")}
                  </p>
                </div>


                {/* Never disabled by the background question writing: tapping it waits for
                    those questions on the loading screen instead of a dead button. */}
                <button
                  onClick={handleReadyForQuestions}
                  className="btn-hero w-full"
                >
                  {t("session.ready")}
                </button>
              </div>
            )}

            {/* Questions Phase */}
            {state.phase === "questions" && currentQuestion && (
              <div className="space-y-6 fade-in-up">
                {/* Passage Reference */}
                <details className="card-elevated cursor-pointer">
                  <summary className="font-semibold text-muted-foreground flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    {t("session.viewPassage")}
                  </summary>
                  <p className="mt-4 text-sm text-muted-foreground whitespace-pre-wrap">
                    {state.passage?.text}
                  </p>
                </details>

                {/* Question Card */}
                <div className="question-card">
                  <div className="mb-2">
                    <span className="skill-chip bg-primary/10 text-primary text-xs">
                      {currentQuestion.type.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold mb-6">{currentQuestion.text}</h3>

                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleAnswerSelect(option)}
                        disabled={state.showFeedback}
                        aria-pressed={state.selectedAnswer === option}
                        className={`answer-option ${
                          state.selectedAnswer === option ? "selected" : ""
                        } ${
                          state.showFeedback
                            ? option === currentQuestion.correctAnswer
                              ? "correct"
                              : state.selectedAnswer === option
                              ? "incorrect"
                              : ""
                            : ""
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-sm font-semibold">
                            {String.fromCharCode(65 + index)}
                          </span>
                          <span className="flex-1 text-left">{option}</span>
                          {state.showFeedback &&
                            option === currentQuestion.correctAnswer && (
                              <CheckCircle2 className="w-5 h-5 text-success" />
                            )}
                          {state.showFeedback &&
                            state.selectedAnswer === option &&
                            option !== currentQuestion.correctAnswer && (
                              <XCircle className="w-5 h-5 text-destructive" />
                            )}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Feedback */}
                  {state.showFeedback && (
                    <div
                      role="alert"
                      aria-live="assertive"
                      className={`mt-6 p-4 rounded-2xl fade-in-up ${
                        state.isCorrect ? "bg-success/10" : "bg-destructive/10"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {state.isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-success flex-shrink-0" />
                        ) : (
                          <XCircle className="w-6 h-6 text-destructive flex-shrink-0" />
                        )}
                        <div>
                          <p className="font-semibold">
                            {state.isCorrect ? t("session.greatJob") : t("session.notQuite")}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {currentQuestion.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-6">
                    {!state.showFeedback ? (
                      <button
                        onClick={handleSubmitAnswer}
                        disabled={!state.selectedAnswer}
                        className="btn-hero w-full disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {t("session.submitAnswer")}
                      </button>
                    ) : (
                      <button onClick={handleNextQuestion} className="btn-hero w-full">
                        {state.currentQuestionIndex < state.questions.length - 1
                          ? t("session.nextQuestion")
                          : t("session.viewResults")}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Checkpoint Phase */}
            {state.phase === "checkpoint" && (
              <div className="space-y-8 py-8 fade-in-up">
                <div className="text-center">
                  <div className="celebration-bounce inline-block">
                    <div className="w-24 h-24 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 className="w-12 h-12 text-success" />
                    </div>
                  </div>
                   <h2 className="text-2xl font-display font-bold">{t("session.passageComplete")}</h2>
                   <p className="text-muted-foreground mt-2">{t("session.greatWork")}</p>
                </div>

                {/* Stats */}
                <div className="card-elevated">
                  <h3 className="font-display font-bold mb-4">{t("session.yourResults")}</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 rounded-xl bg-muted">
                      <p className="text-3xl font-bold text-foreground">
                        {state.sessionStats.correct}/{state.sessionStats.total}
                      </p>
                      <p className="text-sm text-muted-foreground">{t("session.correct")}</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-success/10">
                      <p className="text-3xl font-bold text-success">
                        {state.sessionStats.total > 0
                          ? Math.round((state.sessionStats.correct / state.sessionStats.total) * 100)
                          : 0}
                        %
                      </p>
                      <p className="text-sm text-muted-foreground">{t("dashboard.accuracy")}</p>
                    </div>
                  </div>
                </div>

                {/* Strengths */}
                {strengths.length > 0 && (
                  <div className="card-elevated border-success/30">
                     <div className="flex items-center gap-2 mb-3">
                       <TrendingUp className="w-5 h-5 text-success" />
                       <h3 className="font-display font-bold text-success">{t("session.strengths")}</h3>
                     </div>
                     <p className="text-sm text-muted-foreground mb-3">
                       {t("session.strengthsDesc")}
                     </p>
                    <div className="flex flex-wrap gap-2">
                      {strengths.map((skill) => {
                        const perf = state.sessionStats.skillPerformance[skill];
                        const accuracy = Math.round((perf.correct / perf.total) * 100);
                        return (
                          <span
                            key={skill}
                            className="skill-chip bg-success/10 text-success text-xs"
                          >
                            {skill.replace("_", " ")} ({accuracy}%)
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Weaknesses */}
                {weaknesses.length > 0 && (
                  <div className="card-elevated border-warning/30">
                     <div className="flex items-center gap-2 mb-3">
                       <TrendingDown className="w-5 h-5 text-warning" />
                       <h3 className="font-display font-bold text-warning">{t("session.improve")}</h3>
                     </div>
                     <p className="text-sm text-muted-foreground mb-3">
                       {t("session.improveDesc")}
                     </p>
                    <div className="flex flex-wrap gap-2">
                      {weaknesses.map((skill) => {
                        const perf = state.sessionStats.skillPerformance[skill];
                        const accuracy = Math.round((perf.correct / perf.total) * 100);
                        return (
                          <span
                            key={skill}
                            className="skill-chip bg-warning/10 text-warning text-xs"
                          >
                            {skill.replace("_", " ")} ({accuracy}%)
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Skill Breakdown */}
                {Object.keys(state.sessionStats.skillPerformance).length > 0 && (
                  <div className="card-elevated">
                    <h3 className="font-display font-bold mb-4">{t("session.skillBreakdown")}</h3>
                    <div className="space-y-3">
                      {Object.entries(state.sessionStats.skillPerformance).map(([skill, perf]) => {
                        const accuracy = perf.total > 0 ? (perf.correct / perf.total) * 100 : 0;
                        return (
                          <div key={skill}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-foreground capitalize">{skill.replace("_", " ")}</span>
                              <span className="text-muted-foreground">
                                {perf.correct}/{perf.total} ({Math.round(accuracy)}%)
                              </span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  accuracy >= 70
                                    ? "bg-success"
                                    : accuracy >= 50
                                    ? "bg-warning"
                                    : "bg-destructive"
                                }`}
                                style={{ width: `${accuracy}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="space-y-3">
                  <button onClick={handleContinueLearning} className="btn-hero w-full">
                    {t("session.continueLearning")}
                  </button>
                  <button
                    onClick={handleEndSession}
                    className="w-full py-4 px-8 rounded-2xl border-2 border-border text-foreground font-semibold hover:bg-muted transition-colors"
                  >
                    {t("session.endSession")}
                  </button>
                </div>
              </div>
            )}
          </main>

          {/* AI Tutor Sidebar - Desktop: Always visible, Mobile: Toggleable */}
          {(state.phase === "reading" || state.phase === "questions") && state.passage && (
            <>
              {/* Desktop Sidebar */}
              {!isMobile && (
                <aside className="hidden lg:block w-80 xl:w-96 flex-shrink-0">
                  <div className="sticky top-24 h-[calc(100vh-8rem)]">
                    <AITutor
                      passageText={state.passage.text}
                      gradeLevel={session?.readingLevel || 5}
                      currentQuestion={currentQuestion?.text}
                      currentQuestionType={currentQuestion?.type}
                      passageId={state.passage.id}
                      isVisible={true}
                    />
                  </div>
                </aside>
              )}

              {/* Mobile Drawer */}
              {isMobile && state.showTutor && (
                <div className="fixed inset-0 z-50 lg:hidden">
                  <div
                    className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                    onClick={toggleTutor}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-[100dvh] max-h-[100dvh] bg-background rounded-t-3xl shadow-2xl px-3 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] fade-in-up flex flex-col overflow-hidden">
                    {/* Close button row */}
                    <div className="flex items-center justify-between mb-2 flex-shrink-0">
                      <div className="w-12 h-1 bg-muted rounded-full" />
                      <button
                        onClick={toggleTutor}
                        className="p-2 rounded-xl hover:bg-muted transition-colors"
                        aria-label={t("tutor.close")}
                      >
                        <X className="w-5 h-5 text-muted-foreground" />
                      </button>
                    </div>
                    <div className="flex-1 min-h-0">
                      <AITutor
                        passageText={state.passage.text}
                        gradeLevel={session?.readingLevel || 5}
                        currentQuestion={currentQuestion?.text}
                        currentQuestionType={currentQuestion?.type}
                        passageId={state.passage.id}
                        isVisible={state.showTutor}
                        onPendingMessage={setHasPendingBuddyMessage}
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Session;
