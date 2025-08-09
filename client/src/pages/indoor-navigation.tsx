import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowUp, Check, Volume2, VolumeX } from "lucide-react";
import { useLocation } from "wouter";

interface NavigationStep {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  nfcTag: string;
  completed: boolean;
}

export default function IndoorNavigationPage() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [navigationSteps, setNavigationSteps] = useState<NavigationStep[]>([]);

  useEffect(() => {
    // Load navigation session
    const session = localStorage.getItem('navigationSession');
    if (session) {
      const navigationSession = JSON.parse(session);
      setNavigationSteps(navigationSession.navigationSteps || []);
    } else {
      // Default steps for demo
      setNavigationSteps([
        {
          id: "entrance",
          title: "Main Entrance",
          description: "Successfully scanned NFC tag",
          imageUrl: "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
          nfcTag: "entrance_001",
          completed: true
        },
        {
          id: "lifts",
          title: "Main Lifts",
          description: "50 meters ahead",
          imageUrl: "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
          nfcTag: "lifts_001",
          completed: false
        },
        {
          id: "level3",
          title: "Level 3",
          description: "Take lift to Level 3",
          imageUrl: "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
          nfcTag: "level3_001",
          completed: false
        },
        {
          id: "cardiology",
          title: "Cardiology Department",
          description: "Turn left from lifts",
          imageUrl: "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
          nfcTag: "cardiology_001",
          completed: false
        }
      ]);
    }
  }, []);

  const speakDirection = (text: string) => {
    if (voiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    if (navigationSteps.length > 0 && currentStep < navigationSteps.length) {
      const step = navigationSteps[currentStep];
      if (!step.completed) {
        speakDirection(step.description);
      }
    }
  }, [currentStep, navigationSteps, voiceEnabled]);

  const handleNextCheckpoint = () => {
    if (currentStep < navigationSteps.length - 1) {
      setCurrentStep(currentStep + 1);
      // Mark current step as completed
      setNavigationSteps(prev => 
        prev.map((step, index) => 
          index === currentStep ? { ...step, completed: true } : step
        )
      );
    } else {
      // Navigation complete, go to queue
      navigate("/queue");
    }
  };

  const getCurrentDirection = () => {
    if (currentStep >= navigationSteps.length) return null;
    const step = navigationSteps[currentStep];
    
    switch (step.id) {
      case 'lifts':
        return { icon: ArrowUp, text: "Walk Straight", description: "Continue straight for 50 meters towards the main lifts" };
      case 'level3':
        return { icon: ArrowUp, text: "Take Lift", description: "Take the lift to Level 3 for Cardiology" };
      case 'cardiology':
        return { icon: ArrowUp, text: "Turn Left", description: "Turn left from the lifts to reach Cardiology" };
      default:
        return { icon: ArrowUp, text: "Follow Signs", description: "Continue following the signs" };
    }
  };

  const direction = getCurrentDirection();
  const totalSteps = navigationSteps.length;
  const currentStepNumber = Math.min(currentStep + 1, totalSteps);

  return (
    <div className="flex flex-col h-screen">
      <div className="medigo-gradient text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold" data-testid="header-title">Indoor Navigation</h1>
            <p className="text-blue-100 text-sm">
              To {JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.charAt(0).toUpperCase() + 
                  JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.slice(1) || 'Department'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold">Step {currentStepNumber} of {totalSteps}</p>
            <p className="text-blue-100 text-sm">2 minutes</p>
          </div>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto">
        {/* Current Direction Image */}
        {direction && (
          <div className="bg-gray-100 relative">
            <img 
              src="https://images.unsplash.com/photo-1551601651-2a8555f1a136?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400" 
              alt="Modern hospital lobby with clear signage and directions" 
              className="w-full h-48 object-cover" 
            />
            <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
              <Card className="bg-white shadow-lg text-center max-w-sm">
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-medigo-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <direction.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{direction.text}</h3>
                  <p className="text-gray-600">{direction.description}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Progress Steps */}
        <div className="p-6 space-y-4">
          {navigationSteps.map((step, index) => (
            <div key={step.id} className="flex items-center space-x-4">
              <div className="flex flex-col items-center space-y-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step.completed ? 'bg-medigo-blue-500' :
                  index === currentStep ? 'bg-medigo-pink-500' : 'bg-gray-300'
                }`}>
                  {step.completed ? (
                    <Check className="w-5 h-5 text-white" />
                  ) : (
                    <span className="text-white font-bold text-sm">{index + 1}</span>
                  )}
                </div>
                {index < navigationSteps.length - 1 && (
                  <div className={`w-1 h-12 rounded ${
                    step.completed ? 'bg-medigo-blue-500' : 'bg-gray-300'
                  }`} />
                )}
              </div>
              <div>
                <h4 className={`font-semibold ${
                  step.completed ? 'text-green-600' :
                  index === currentStep ? 'text-medigo-pink-600' : 'text-gray-500'
                }`}>
                  {step.title}
                </h4>
                <p className={`text-sm ${
                  step.completed ? 'text-green-800' :
                  index === currentStep ? 'text-medigo-pink-700' : 'text-gray-500'
                }`}>
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Voice Guidance */}
        <div className="px-6 pb-4">
          <Card className="bg-medigo-pink-50 border border-medigo-pink-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-medigo-pink-500 rounded-full flex items-center justify-center">
                  <Volume2 className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-medigo-pink-900">Voice Guidance Active</h4>
                  <p className="text-medigo-pink-700 text-sm">
                    "{direction?.description || 'Follow the directions'}"
                  </p>
                </div>
                <button 
                  onClick={() => setVoiceEnabled(!voiceEnabled)}
                  className="text-medigo-pink-600"
                  data-testid="button-toggle-voice"
                >
                  {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Next Checkpoint */}
      <div className="p-6 border-t border-gray-200">
        <Button 
          onClick={handleNextCheckpoint}
          className="w-full button-large medigo-pink-gradient text-white"
          data-testid="button-next-checkpoint"
        >
          {currentStep >= navigationSteps.length - 1 ? "Arrive at Department" : `I'm at ${navigationSteps[currentStep + 1]?.title}`}
        </Button>
      </div>
    </div>
  );
}
