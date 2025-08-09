import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Heart, Zap, Thermometer, Circle } from "lucide-react";
import { useLocation } from "wouter";
import VoiceRecorder from "@/components/voice-recorder";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function SymptomCheckerPage() {
  const [, navigate] = useLocation();
  const [transcript, setTranscript] = useState("");
  const [selectedSymptom, setSelectedSymptom] = useState("");

  // Skip API calls - just create mock data and navigate
  const submitSymptomMutation = useMutation({
    mutationFn: async (symptoms: string) => {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Create mock assessment based on symptoms
      let urgency = "routine";
      let specialty = "general";
      
      if (symptoms.toLowerCase().includes("chest pain")) {
        urgency = "urgent";
        specialty = "cardiology";
      } else if (symptoms.toLowerCase().includes("headache")) {
        urgency = "routine";
        specialty = "neurology";
      } else if (symptoms.toLowerCase().includes("fever")) {
        urgency = "urgent";
        specialty = "general";
      }
      
      return {
        assessment: {
          id: `demo-${Date.now()}`,
          symptoms,
          urgencyLevel: urgency,
          recommendedSpecialty: specialty
        },
        analysis: {
          urgency,
          specialty,
          confidence: 0.85
        }
      };
    },
    onSuccess: (data) => {
      console.log("Assessment created:", data);
      localStorage.setItem('currentAssessment', JSON.stringify(data));
      localStorage.setItem('currentAssessmentId', data.assessment.id);
      navigate("/symptom-assessment");
    },
    onError: (error) => {
      console.error("Assessment creation error:", error);
    }
  });

  const handleQuickSymptom = (symptom: string) => {
    setSelectedSymptom(symptom);
    const symptomMap: Record<string, string> = {
      'chest-pain': 'I have chest pain that started recently',
      'headache': 'I have a persistent headache',
      'fever': 'I have fever and feel unwell',
      'stomach': 'I have stomach pain and discomfort'
    };
    
    const symptomText = symptomMap[symptom] || symptom;
    submitSymptomMutation.mutate(symptomText);
  };

  const handleTranscriptSubmit = () => {
    if (transcript.trim()) {
      submitSymptomMutation.mutate(transcript);
    }
  };

  // Add bypass for testing - allow navigation without voice input
  const handleSkipToNext = () => {
    const mockSymptoms = "I have chest pain that started this morning";
    submitSymptomMutation.mutate(mockSymptoms);
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/dashboard")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Symptom Checker</h1>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-8">
        <VoiceRecorder 
          onTranscriptChange={setTranscript}
          className="w-full"
        />

        {transcript && (
          <Button
            onClick={handleTranscriptSubmit}
            className="w-full max-w-sm medigo-gradient text-white button-large"
            disabled={submitSymptomMutation.isPending}
            data-testid="button-submit-symptoms"
          >
            {submitSymptomMutation.isPending ? "Analyzing..." : "Analyze Symptoms"}
          </Button>
        )}

        {/* Quick Symptom Options */}
        <div className="w-full max-w-sm space-y-3">
          <p className="text-center text-gray-600 font-medium">Or choose from common symptoms:</p>
          
          {/* Testing bypass button */}
          <Button
            onClick={handleSkipToNext}
            variant="outline"
            className="w-full mb-2 text-gray-600"
            disabled={submitSymptomMutation.isPending}
            data-testid="button-skip-demo"
          >
            Skip to Next (Demo)
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => handleQuickSymptom('chest-pain')} 
              className="bg-white border-2 border-gray-200 rounded-xl p-3 text-center hover:border-medigo-pink-300 hover:bg-medigo-pink-50 transition-colors"
              disabled={submitSymptomMutation.isPending}
              data-testid="button-symptom-chest-pain"
            >
              <Heart className="w-5 h-5 text-medigo-pink-500 mx-auto mb-1" />
              <span className="text-sm font-medium">Chest Pain</span>
            </button>
            <button 
              onClick={() => handleQuickSymptom('headache')} 
              className="bg-white border-2 border-gray-200 rounded-xl p-3 text-center hover:border-medigo-pink-300 hover:bg-medigo-pink-50 transition-colors"
              disabled={submitSymptomMutation.isPending}
              data-testid="button-symptom-headache"
            >
              <Zap className="w-5 h-5 text-medigo-pink-500 mx-auto mb-1" />
              <span className="text-sm font-medium">Headache</span>
            </button>
            <button 
              onClick={() => handleQuickSymptom('fever')} 
              className="bg-white border-2 border-gray-200 rounded-xl p-3 text-center hover:border-medigo-pink-300 hover:bg-medigo-pink-50 transition-colors"
              disabled={submitSymptomMutation.isPending}
              data-testid="button-symptom-fever"
            >
              <Thermometer className="w-5 h-5 text-medigo-pink-500 mx-auto mb-1" />
              <span className="text-sm font-medium">Fever</span>
            </button>
            <button 
              onClick={() => handleQuickSymptom('stomach')} 
              className="bg-white border-2 border-gray-200 rounded-xl p-3 text-center hover:border-medigo-pink-300 hover:bg-medigo-pink-50 transition-colors"
              disabled={submitSymptomMutation.isPending}
              data-testid="button-symptom-stomach"
            >
              <Circle className="w-5 h-5 text-medigo-pink-500 mx-auto mb-1" />
              <span className="text-sm font-medium">Stomach Pain</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
