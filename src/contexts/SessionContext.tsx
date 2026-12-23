import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

import { makeSessionSecret } from "@/lib/sessionSecret";

interface SessionData {
  id: string;
  secret: string;
  readingLevel: number | null;
  assessmentTaken: boolean;
  currentPassageId: string | null;
  questionsAnswered: number;
  correctAnswers: number;
  skillsAttempted: string[];
  consecutiveCorrect: number;
  consecutiveIncorrect: number;
}

interface SessionContextType {
  session: SessionData | null;
  isLoading: boolean;
  createSession: () => Promise<string>;
  updateReadingLevel: (level: number) => Promise<void>;
  setAssessmentTaken: (taken: boolean) => Promise<void>;
  setCurrentPassage: (passageId: string) => void;
  recordAnswer: (correct: boolean, skill: string) => void;
  checkLevelProgression: (correct: boolean) => { levelChanged: boolean; newLevel: number | null; direction: 'up' | 'down' | null };
  endSession: () => Promise<void>;
  resetSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const createSession = useCallback(async (): Promise<string> => {
    setIsLoading(true);
    try {
      // The browser may add a session but never read it back (RLS: insert-only),
      // so the id is generated here and is the only key to the session.
      const id = crypto.randomUUID();
      const { secret, hash } = await makeSessionSecret();
      const { error } = await supabase.from("sessions").insert({ id, secret_hash: hash });

      if (error) throw error;
      const data = { id };

      const newSession: SessionData = {
        id: data.id,
        secret,
        readingLevel: null,
        assessmentTaken: false,
        currentPassageId: null,
        questionsAnswered: 0,
        correctAnswers: 0,
        skillsAttempted: [],
        consecutiveCorrect: 0,
        consecutiveIncorrect: 0,
      };

      setSession(newSession);
      localStorage.setItem("currentSessionId", data.id);
      return data.id;
    } catch (error) {
      console.error("Error creating session:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateReadingLevel = useCallback(async (level: number): Promise<void> => {
    if (!session) return;

    try {
      const { error } = await supabase.rpc("update_session", {
        session_uuid: session.id,
        p_secret: session.secret,
        p_reading_level: level,
      });

      if (error) throw error;

      setSession((prev) => prev ? { ...prev, readingLevel: level } : null);
    } catch (error) {
      console.error("Error updating reading level:", error);
      throw error;
    }
  }, [session]);

  const setAssessmentTaken = useCallback(async (taken: boolean): Promise<void> => {
    if (!session) return;

    try {
      const { error } = await supabase.rpc("update_session", {
        session_uuid: session.id,
        p_secret: session.secret,
        p_assessment_taken: taken,
      });

      if (error) throw error;

      setSession((prev) => prev ? { ...prev, assessmentTaken: taken } : null);
    } catch (error) {
      console.error("Error updating assessment status:", error);
      throw error;
    }
  }, [session]);

  const setCurrentPassage = useCallback((passageId: string): void => {
    setSession((prev) => prev ? { ...prev, currentPassageId: passageId } : null);
  }, []);

  const recordAnswer = useCallback((correct: boolean, skill: string): void => {
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        questionsAnswered: prev.questionsAnswered + 1,
        correctAnswers: correct ? prev.correctAnswers + 1 : prev.correctAnswers,
        skillsAttempted: prev.skillsAttempted.includes(skill)
          ? prev.skillsAttempted
          : [...prev.skillsAttempted, skill],
        consecutiveCorrect: correct ? prev.consecutiveCorrect + 1 : 0,
        consecutiveIncorrect: correct ? 0 : prev.consecutiveIncorrect + 1,
      };
    });
  }, []);

  const checkLevelProgression = useCallback((correct: boolean): { levelChanged: boolean; newLevel: number | null; direction: 'up' | 'down' | null } => {
    if (!session) return { levelChanged: false, newLevel: null, direction: null };

    const currentLevel = session.readingLevel || 1;
    const newConsecutiveCorrect = correct ? session.consecutiveCorrect + 1 : 0;
    const newConsecutiveIncorrect = correct ? 0 : session.consecutiveIncorrect + 1;

    // Level UP: 5 consecutive correct answers
    if (newConsecutiveCorrect >= 5 && currentLevel < 13) {
      const newLevel = currentLevel + 1;
      updateReadingLevel(newLevel);
      // Reset consecutive counts after level change
      setSession((prev) => prev ? { ...prev, consecutiveCorrect: 0, consecutiveIncorrect: 0 } : null);
      return { levelChanged: true, newLevel, direction: 'up' };
    }

    // Level DOWN: 3 consecutive incorrect answers
    if (newConsecutiveIncorrect >= 3 && currentLevel > 1) {
      const newLevel = currentLevel - 1;
      updateReadingLevel(newLevel);
      // Reset consecutive counts after level change
      setSession((prev) => prev ? { ...prev, consecutiveCorrect: 0, consecutiveIncorrect: 0 } : null);
      return { levelChanged: true, newLevel, direction: 'down' };
    }

    return { levelChanged: false, newLevel: null, direction: null };
  }, [session, updateReadingLevel]);

  const endSession = useCallback(async (): Promise<void> => {
    if (!session) return;

    try {
      // Update end time
      await supabase.rpc("update_session", { session_uuid: session.id, p_secret: session.secret, p_end: true });

      // Delete all session data (cascade will handle related records)
      await supabase.rpc("delete_session_data", { session_uuid: session.id, p_secret: session.secret });

      localStorage.removeItem("currentSessionId");
      setSession(null);
    } catch (error) {
      console.error("Error ending session:", error);
      // Still clear local state even if server delete fails
      localStorage.removeItem("currentSessionId");
      setSession(null);
    }
  }, [session]);

  const resetSession = useCallback((): void => {
    localStorage.removeItem("currentSessionId");
    setSession(null);
  }, []);

  // Cleanup on unmount or page leave
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (session?.id) {
        // Attempt to delete session data when user leaves
        // A keepalive fetch, not sendBeacon: the call needs the apikey header and a JSON content
        // type, which a beacon cannot set. The secret proves this browser owns the session.
        const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
        fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/delete_session_data`, {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
          body: JSON.stringify({ session_uuid: session.id, p_secret: session.secret }),
        }).catch(() => {});
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [session?.id, session?.secret]);

  return (
    <SessionContext.Provider
      value={{
        session,
        isLoading,
        createSession,
        updateReadingLevel,
        setAssessmentTaken,
        setCurrentPassage,
        recordAnswer,
        checkLevelProgression,
        endSession,
        resetSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = (): SessionContextType => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
};
