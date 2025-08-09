import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, AlertTriangle, Heart, User } from "lucide-react";
import { useLocation } from "wouter";

export default function SymptomAssessmentPage() {
  const [, navigate] = useLocation();
  const [assessment, setAssessment] = useState<any>(null);

  useEffect(() => {
    // Load assessment from localStorage (passed from symptom checker)
    const savedAssessment = localStorage.getItem('currentAssessment');
    if (savedAssessment) {
      try {
        setAssessment(JSON.parse(savedAssessment));
      } catch (error) {
        console.error("Error parsing assessment:", error);
        // Create fallback assessment for demo
        const fallbackAssessment = {
          assessment: {
            id: "demo-assessment",
            symptoms: "I have chest pain that started this morning",
            urgencyLevel: "urgent",
            recommendedSpecialty: "cardiology"
          },
          analysis: {
            urgency: "urgent",
            specialty: "cardiology",
            confidence: 0.8
          },
          patientDetails: {
            mainSymptom: "Chest pain",
            whenStarted: "This morning around 8 AM",
            elaboration: "Sharp pain in the center of chest, gets worse when I breathe deeply or move around. Pain level is about 7 out of 10.",
            duration: "About 4 hours now",
            additionalSymptoms: ["Shortness of breath", "Mild nausea"]
          }
        };
        setAssessment(fallbackAssessment);
      }
    } else {
      // Create demo assessment if none exists
      const demoAssessment = {
        assessment: {
          id: "demo-assessment",
          symptoms: "I have chest pain that started this morning",
          urgencyLevel: "urgent", 
          recommendedSpecialty: "cardiology"
        },
        analysis: {
          urgency: "urgent",
          specialty: "cardiology",
          confidence: 0.85
        },
        patientDetails: {
          mainSymptom: "Chest pain",
          whenStarted: "This morning around 8 AM",
          elaboration: "Sharp pain in the center of chest, gets worse when I breathe deeply or move around. Pain level is about 7 out of 10.",
          duration: "About 4 hours now",
          additionalSymptoms: ["Shortness of breath", "Mild nausea"]
        }
      };
      setAssessment(demoAssessment);
      localStorage.setItem('currentAssessment', JSON.stringify(demoAssessment));
    }
  }, []);

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'emergency': return 'bg-red-50 border-red-200 text-red-900';
      case 'urgent': return 'bg-orange-50 border-orange-200 text-orange-900';
      default: return 'bg-yellow-50 border-yellow-200 text-yellow-900';
    }
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'emergency': return 'bg-red-500';
      case 'urgent': return 'bg-orange-500';
      default: return 'bg-yellow-500';
    }
  };

  const getSpecialtyIcon = (specialty: string) => {
    switch (specialty.toLowerCase()) {
      case 'cardiology': return Heart;
      default: return User;
    }
  };

  const handleContinue = () => {
    // Save current assessment state and navigate
    localStorage.setItem('currentAssessment', JSON.stringify(assessment));
    navigate("/hospitals");
  };

  const handleBackToVoice = () => {
    navigate("/symptom-checker");
  };

  if (!assessment) {
    return (
      <div className="flex flex-col h-screen">
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
          <button onClick={() => navigate("/symptom-checker")} className="mr-4" data-testid="button-back">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-xl font-semibold flex-1">Assessment Results</h1>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  const IconComponent = getSpecialtyIcon(assessment.assessment?.recommendedSpecialty || 'general');

  return (
    <div className="flex flex-col h-screen">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/symptom-checker")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Assessment Results</h1>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Urgency Assessment */}
        <Card className={`border-2 ${getUrgencyColor(assessment.assessment?.urgencyLevel || 'routine')}`}>
          <CardContent className="p-5">
            <div className="flex items-center space-x-4 mb-4">
              <div className={`w-14 h-14 ${getUrgencyIcon(assessment.assessment?.urgencyLevel || 'routine')} rounded-full flex items-center justify-center`}>
                <AlertTriangle className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-xl">
                  {assessment.assessment?.urgencyLevel === 'urgent' ? 'Medium Priority' : 
                   assessment.assessment?.urgencyLevel === 'emergency' ? 'High Priority' : 'Routine Care'}
                </h3>
                <p className="text-gray-600">
                  {assessment.assessment?.urgencyLevel === 'urgent' ? 'See a doctor within 4-6 hours' :
                   assessment.assessment?.urgencyLevel === 'emergency' ? 'Seek immediate medical attention' :
                   'Can schedule regular appointment'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommended Specialty */}
        <Card className="bg-blue-50 border border-blue-200">
          <CardContent className="p-5">
            <h3 className="font-semibold text-gray-800 text-lg mb-4">Recommended Specialist</h3>
            <div className="flex items-center space-x-4 p-4 bg-white rounded-lg border">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <IconComponent className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-lg capitalize">{assessment.assessment?.recommendedSpecialty || 'General Medicine'}</h4>
                <p className="text-gray-600">
                  {assessment.assessment?.recommendedSpecialty === 'cardiology' ? 'Heart and cardiovascular specialist' :
                   assessment.assessment?.recommendedSpecialty === 'neurology' ? 'Brain and nervous system specialist' :
                   'General medical practitioner'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Patient Information Confirmation */}
        <Card className="border border-gray-300">
          <CardContent className="p-5">
            <h3 className="font-semibold text-lg mb-4 text-gray-900">Please confirm your information:</h3>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-1">Symptom:</h4>
                <p className="text-gray-900">{assessment.patientDetails?.mainSymptom || "Chest pain"}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-1">Started:</h4>
                <p className="text-gray-900">{assessment.patientDetails?.whenStarted || "This morning around 8 AM"}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-1">Description:</h4>
                <p className="text-gray-900">{assessment.patientDetails?.elaboration || "Sharp pain in the center of chest, gets worse when I breathe deeply or move around. Pain level is about 7 out of 10."}</p>
              </div>
            </div>
            
            {/* Confirmation Buttons */}
            <div className="mt-6 space-y-3">
              <Button 
                onClick={handleContinue} 
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-medium"
                data-testid="button-confirm-info"
              >
                ✓ Yes, this is correct
              </Button>
              <Button 
                onClick={handleBackToVoice} 
                variant="outline"
                className="w-full border-gray-300 text-gray-700 py-3 text-base"
                data-testid="button-back-to-voice"
              >
                Record again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>


    </div>
  );
}