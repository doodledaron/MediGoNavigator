import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, createContext, useContext } from "react";

// Pages
import WelcomePage from "./pages/welcome";
import ProfileSetupPage from "./pages/profile-setup";
import InsuranceSetupPage from "./pages/insurance-setup";
import LocationSetupPage from "./pages/location-setup";
import MainDashboardPage from "./pages/main-dashboard";
import SymptomCheckerPage from "./pages/symptom-checker";
import SymptomAssessmentPage from "./pages/symptom-assessment";
import HospitalRecommendationsPage from "./pages/hospital-recommendations";
import NavigationPage from "./pages/navigation";
import HospitalEntrancePage from "./pages/hospital-entrance";
import IndoorNavigationPage from "./pages/indoor-navigation";
import DepartmentQueuePage from "./pages/department-queue";
import FamilyRegistrationPage from "./pages/family-registration";
import DoctorSelectionPage from "./pages/doctor-selection";
import ConfirmationPage from "./pages/confirmation";
import NotFoundPage from "./pages/not-found";

// Context for user state
interface UserContextType {
  user: any;
  setUser: (user: any) => void;
  currentSession: any;
  setCurrentSession: (session: any) => void;
}

const UserContext = createContext<UserContextType | null>(null);

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

function Router() {
  return (
    <Switch>
      <Route path="/" component={WelcomePage} />
      <Route path="/profile-setup" component={ProfileSetupPage} />
      <Route path="/insurance-setup" component={InsuranceSetupPage} />
      <Route path="/location-setup" component={LocationSetupPage} />
      <Route path="/dashboard" component={MainDashboardPage} />
      <Route path="/symptom-checker" component={SymptomCheckerPage} />
      <Route path="/symptom-assessment" component={SymptomAssessmentPage} />
      <Route path="/hospitals" component={HospitalRecommendationsPage} />
      <Route path="/navigation" component={NavigationPage} />
      <Route path="/hospital-entrance" component={HospitalEntrancePage} />
      <Route path="/indoor-navigation" component={IndoorNavigationPage} />
      <Route path="/queue" component={DepartmentQueuePage} />
      <Route path="/department-queue" component={DepartmentQueuePage} />
      <Route path="/family-registration" component={FamilyRegistrationPage} />
      <Route path="/doctor-selection" component={DoctorSelectionPage} />
      <Route path="/confirmation" component={ConfirmationPage} />
      <Route component={NotFoundPage} />
    </Switch>
  );
}

function App() {
  const [user, setUser] = useState<any>(null);
  const [currentSession, setCurrentSession] = useState<any>(null);

  return (
    <QueryClientProvider client={queryClient}>
      <UserContext.Provider value={{ user, setUser, currentSession, setCurrentSession }}>
        <TooltipProvider>
          <div className="mobile-container bg-white min-h-screen">
            <Toaster />
            <Router />
          </div>
        </TooltipProvider>
      </UserContext.Provider>
    </QueryClientProvider>
  );
}

export default App;
