import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import SpinWheel from "./pages/SpinWheel";
import Grade5Assessment from "./pages/Grade5Assessment";
import WorkoutTimer from "./pages/WorkoutTimer";
import PEToolbox from "./pages/PEToolbox";
import StandardAssessment from "./pages/StandardAssessment";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/wheel" element={<SpinWheel />} />
            <Route path="/grade5-assessment" element={<Grade5Assessment />} />
            <Route path="/workout-timer" element={<WorkoutTimer />} />
            <Route path="/pe-toolbox" element={<PEToolbox />} />
            <Route path="/standard-assessment" element={<StandardAssessment />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
