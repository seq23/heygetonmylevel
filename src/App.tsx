import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import type { ReactNode, ComponentType } from "react";
import { SessionProvider } from "@/contexts/SessionContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import SkipNav from "@/components/SkipNav";
import Index from "./pages/Index";
import SelectLevel from "./pages/SelectLevel";
import Assessment from "./pages/Assessment";
import Dashboard from "./pages/Dashboard";
import Session from "./pages/Session";
import Summary from "./pages/Summary";
import Privacy from "./pages/Privacy";
import PrivacyEs from "./pages/PrivacyEs";
import Terms from "./pages/Terms";
import Phonics from "./pages/Phonics";
import Curriculum from "./pages/Curriculum";
import CurriculumBand from "./pages/CurriculumBand";
import Install from "./pages/Install";
import About from "./pages/About";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import FeedbackBubble from "./components/FeedbackBubble";
import FrontDoor from "./levels/FrontDoor";
import SubjectDoor from "./levels/SubjectDoor";
import CodePage from "./levels/CodePage";
import GroupPage from "./levels/GroupPage";
import { LevelsProvider } from "./levels/LevelsContext";


/**
 * The whole app, router-agnostic: the browser passes BrowserRouter, the build-time
 * prerender (src/entry-server.tsx) passes StaticRouter so crawlers get real HTML.
 */
const App = ({ Router, queryClient = new QueryClient() }: { Router: ComponentType<{ children: ReactNode }>; queryClient?: QueryClient }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <SessionProvider>
          <Toaster />
          <Sonner />
          <Router>
            <SkipNav />
            {/* Ages and levels live here, so moving between doors keeps them. Saved only when the learner asks. */}
            <LevelsProvider>
            <Routes>
              <Route path="/" element={<FrontDoor />} />
              <Route path="/es" element={<FrontDoor lang="es" />} />
              <Route path="/es/lectura" element={<SubjectDoor key="es-reading" subject="reading" lang="es" />} />
              <Route path="/es/escritura" element={<SubjectDoor key="es-writing" subject="writing" lang="es" />} />
              <Route path="/es/matematicas" element={<SubjectDoor key="es-math" subject="math" lang="es" />} />
              <Route path="/es/privacidad" element={<PrivacyEs />} />
              <Route path="/es/codigo" element={<CodePage key="es" lang="es" />} />
              <Route path="/es/grupo" element={<GroupPage key="es" lang="es" />} />
              <Route path="/levels/code" element={<CodePage key="en" />} />
              <Route path="/levels/group" element={<GroupPage key="en" />} />
              <Route path="/reading-practice" element={<Index />} />
              <Route path="/levels/reading" element={<SubjectDoor key="reading" subject="reading" />} />
              <Route path="/levels/writing" element={<SubjectDoor key="writing" subject="writing" />} />
              <Route path="/levels/math" element={<SubjectDoor key="math" subject="math" />} />
              <Route path="/select-level" element={<SelectLevel />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/session" element={<Session />} />
              <Route path="/phonics" element={<Phonics />} />
              <Route path="/curriculum" element={<Curriculum />} />
              <Route path="/curriculum/:band" element={<CurriculumBand />} />
              <Route path="/install" element={<Install />} />
              <Route path="/about" element={<About />} />
              <Route path="/summary" element={<Summary />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </LevelsProvider>
            <FeedbackBubble />
          </Router>
        </SessionProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
