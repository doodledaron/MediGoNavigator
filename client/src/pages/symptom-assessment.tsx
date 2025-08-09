import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, AlertTriangle, Heart, User } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";

export default function SymptomAssessmentPage() {
  const [, navigate] = useLocation();
  const [assessment, setAssessment] = useState<any>(null);
  const [painLevel, setPainLevel] = useState<number | null>(null);
  const [symptomDuration, setSymptomDuration] = useState<string>("");
  const [symptomProgression, setSymptomProgression] = useState<string>("");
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
            symptoms: "chest pain",
            urgencyLevel: "urgent",
            recommendedSpecialty: "cardiology"
          },
          analysis: {
            urgency: "urgent",
            specialty: "cardiology",
            confidence: 0.8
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
    // Save current assessment state
    const updatedAssessment = {
      ...assessment,
      painLevel,
      symptomDuration,
      symptomProgression
    };
    localStorage.setItem('currentAssessment', JSON.stringify(updatedAssessment));
    navigate("/hospitals");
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

        {/* Available Doctors */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-4">
              Available {assessment.assessment?.recommendedSpecialty ? 
                assessment.assessment.recommendedSpecialty.charAt(0).toUpperCase() + 
                assessment.assessment.recommendedSpecialty.slice(1) + 'ists' : 'Doctors'} Today
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">Dr. Sarah Lim</h4>
                  <p className="text-gray-600 text-sm">Singapore General Hospital</p>
                  <p className="text-green-600 text-sm font-medium">Available - 2 patients ahead</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">Dr. Michael Tan</h4>
                  <p className="text-gray-600 text-sm">National Heart Centre</p>
                  <p className="text-yellow-600 text-sm font-medium">Busy - 8 patients ahead</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Follow-up Questions */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">A few more questions:</h3>
          
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4 space-y-4">
              <div>
                <p className="font-medium mb-3">When did the symptoms start?</p>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    className={`py-2 px-4 rounded-xl font-medium border-2 ${
                      symptomDuration === 'yesterday' 
                        ? 'border-medigo-blue-500 bg-medigo-blue-50 text-medigo-blue-700' 
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => setSymptomDuration('yesterday')}
                    data-testid="button-duration-yesterday"
                  >
                    Yesterday
                  </button>
                  <button 
                    className={`py-2 px-4 rounded-xl font-medium border-2 ${
                      symptomDuration === 'today' 
                        ? 'border-medigo-blue-500 bg-medigo-blue-50 text-medigo-blue-700' 
                        : 'border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => setSymptomDuration('today')}
                    data-testid="button-duration-today"
                  >
                    Today
                  </button>
                </div>
              </div>

              <div>
                <p className="font-medium mb-3">How would you rate the pain (1-10)?</p>
                <div className="flex space-x-2 overflow-x-auto">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((level) => (
                    <button 
                      key={level}
                      className={`w-10 h-10 rounded-full text-sm font-medium border-2 flex-shrink-0 ${
                        painLevel === level 
                          ? 'border-medigo-blue-500 bg-medigo-blue-50 text-medigo-blue-700' 
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setPainLevel(level)}
                      data-testid={`button-pain-level-${level}`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-medium mb-3">Have symptoms gotten:</p>
                <div className="grid grid-cols-3 gap-2">
                  {['better', 'same', 'worse'].map((progression) => (
                    <button 
                      key={progression}
                      className={`py-2 px-3 rounded-xl text-sm font-medium border-2 ${
                        symptomProgression === progression 
                          ? progression === 'same' 
                            ? 'border-orange-500 bg-orange-50 text-orange-700'
                            : 'border-medigo-blue-500 bg-medigo-blue-50 text-medigo-blue-700'
                          : 'border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setSymptomProgression(progression)}
                      data-testid={`button-progression-${progression}`}
                    >
                      {progression.charAt(0).toUpperCase() + progression.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="p-6 border-t border-gray-200">
        <Button 
          onClick={handleContinue}
          className="w-full button-large medigo-gradient text-white"
          data-testid="button-find-hospitals"
        >
          Find Hospitals
        </Button>
      </div>
    </div>
  );
}
