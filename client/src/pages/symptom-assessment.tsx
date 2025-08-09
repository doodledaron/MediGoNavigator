import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, AlertTriangle, Heart, User } from "lucide-react";
import { useLocation } from "wouter";

export default function SymptomAssessmentPage() {
  const [, navigate] = useLocation();
  const [assessment, setAssessment] = useState<any>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);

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
    if (!isConfirmed) {
      setIsConfirmed(true);
      return;
    }
    
    // Save current assessment state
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
        {!isConfirmed ? (
          <>
            {/* Patient Information Summary */}
            <Card className="border border-gray-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4 text-gray-900">Please confirm your information:</h3>
                
                {/* Main Symptom */}
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Main Symptom:</h4>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {assessment.patientDetails?.mainSymptom || "Chest pain"}
                  </p>
                </div>

                {/* When Started */}
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">When did it start:</h4>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {assessment.patientDetails?.whenStarted || "This morning around 8 AM"}
                  </p>
                </div>

                {/* Elaboration */}
                <div className="mb-4">
                  <h4 className="font-medium text-gray-700 mb-2">Details:</h4>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">
                    {assessment.patientDetails?.elaboration || "Sharp pain in the center of chest, gets worse when I breathe deeply or move around. Pain level is about 7 out of 10."}
                  </p>
                </div>

                {/* Additional Symptoms */}
                {assessment.patientDetails?.additionalSymptoms && (
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-700 mb-2">Additional symptoms:</h4>
                    <div className="space-y-2">
                      {assessment.patientDetails.additionalSymptoms.map((symptom: string, index: number) => (
                        <p key={index} className="text-gray-900 bg-gray-50 p-2 rounded-lg text-sm">
                          • {symptom}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Confirmation Buttons */}
            <div className="space-y-3">
              <Button 
                onClick={handleContinue} 
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg"
                data-testid="button-confirm-info"
              >
                Yes, this information is correct
              </Button>
              <Button 
                onClick={handleBackToVoice} 
                variant="outline"
                className="w-full border-gray-300 text-gray-700 py-4 text-lg"
                data-testid="button-back-to-voice"
              >
                No, let me record again
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Urgency Assessment */}
            <Card className={`border-2 ${getUrgencyColor(assessment.assessment?.urgencyLevel || 'routine')}`}>
              <CardContent className="p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`w-12 h-12 ${getUrgencyIcon(assessment.assessment?.urgencyLevel || 'routine')} rounded-full flex items-center justify-center`}>
                    <AlertTriangle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg capitalize">
                      {assessment.assessment?.urgencyLevel === 'urgent' ? 'Medium Urgency' : 
                       assessment.assessment?.urgencyLevel === 'emergency' ? 'High Urgency' : 'Routine Care'}
                    </h3>
                    <p className="">
                      {assessment.assessment?.urgencyLevel === 'urgent' ? 'Should be seen within 4-6 hours' :
                       assessment.assessment?.urgencyLevel === 'emergency' ? 'Seek immediate medical attention' :
                       'Can be scheduled for regular appointment'}
                    </p>
                  </div>
                </div>
                <p className="">
                  Based on your symptoms, this appears to be a {assessment.assessment?.recommendedSpecialty}-related concern 
                  {assessment.assessment?.urgencyLevel === 'urgent' ? ' that should be evaluated promptly.' : 
                   assessment.assessment?.urgencyLevel === 'emergency' ? ' requiring immediate attention.' : 
                   ' that can be addressed during regular clinic hours.'}
                </p>
              </CardContent>
            </Card>

            {/* Recommended Specialty */}
            <Card className="bg-medigo-blue-50 border border-medigo-blue-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-medigo-blue-900 text-lg mb-2">Recommended Specialty</h3>
                <div className="flex items-center space-x-3 p-3 bg-white rounded-lg">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <IconComponent className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold capitalize">{assessment.assessment?.recommendedSpecialty || 'General Medicine'}</h4>
                    <p className="text-gray-600 text-sm">
                      {assessment.assessment?.recommendedSpecialty === 'cardiology' ? 'Heart and cardiovascular specialist' :
                       assessment.assessment?.recommendedSpecialty === 'neurology' ? 'Brain and nervous system specialist' :
                       'General medical practitioner'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Continue Button */}
      {isConfirmed && (
        <div className="p-6 bg-white border-t border-gray-200">
          <Button onClick={handleContinue} className="w-full bg-medigo-blue-600 hover:bg-medigo-blue-700 text-white py-4 text-lg" data-testid="button-continue">
            Find Hospitals
          </Button>
        </div>
      )}
    </div>
  );
}