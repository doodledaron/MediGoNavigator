import { Button } from "@/components/ui/button";
import { PlusCircle, Mic, Navigation, Clock } from "lucide-react";
import { useLocation } from "wouter";

export default function WelcomePage() {
  const [, navigate] = useLocation();

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="medigo-gradient text-white px-6 pt-12 pb-8 text-center">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
          <PlusCircle className="w-8 h-8 text-medigo-blue-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2" data-testid="welcome-title">Welcome to MediGo</h1>
        <p className="text-blue-100 text-lg" data-testid="welcome-subtitle">From home to hospital, all in one app</p>
      </div>

      {/* Welcome Content */}
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div className="space-y-6 mt-8">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-medigo-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
              <Mic className="w-6 h-6 text-medigo-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Voice-Guided Care</h3>
              <p className="text-gray-600 text-base">Tell us your symptoms and we'll guide you to the right hospital</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-medigo-pink-50 rounded-full flex items-center justify-center flex-shrink-0">
              <Navigation className="w-6 h-6 text-medigo-pink-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Smart Navigation</h3>
              <p className="text-gray-600 text-base">Never get lost in hospitals with our step-by-step guidance</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Real-time Updates</h3>
              <p className="text-gray-600 text-base">Know your queue position and estimated waiting time</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={() => navigate("/profile-setup")} 
            className="w-full button-large medigo-gradient hover:opacity-90 text-white"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
          <Button 
            onClick={() => navigate("/dashboard")} 
            variant="outline" 
            className="w-full button-large border-2 border-medigo-blue-500 text-medigo-blue-500 hover:bg-medigo-blue-50"
            data-testid="button-login"
          >
            I Already Have an Account
          </Button>
        </div>
      </div>
    </div>
  );
}
