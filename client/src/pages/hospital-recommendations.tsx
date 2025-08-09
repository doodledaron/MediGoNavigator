import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Star, Phone, Filter } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

interface Hospital {
  id: string;
  name: string;
  address: string;
  phone: string;
  type: string;
  specialties: string[];
  distance: number;
  estimatedTravelTime: number;
  averageWaitTime: number;
}

export default function HospitalRecommendationsPage() {
  const [, navigate] = useLocation();
  const [assessment, setAssessment] = useState<any>(null);
  const [selectedHospital, setSelectedHospital] = useState<string | null>(null);
  const [hospitalFilter, setHospitalFilter] = useState<"all" | "public" | "private">("all");

  useEffect(() => {
    // Load assessment data from localStorage
    const savedAssessment = localStorage.getItem('currentAssessment');
    if (savedAssessment) {
      try {
        const parsedAssessment = JSON.parse(savedAssessment);
        setAssessment(parsedAssessment);
        console.log("Loaded assessment:", parsedAssessment);
      } catch (error) {
        console.error("Error parsing assessment:", error);
        // Create mock assessment for testing
        const mockAssessment = {
          assessment: {
            id: "demo-assessment",
            symptoms: "chest pain",
            urgencyLevel: "urgent",
            recommendedSpecialty: "cardiology"
          },
          analysis: {
            urgency: "urgent",
            specialty: "cardiology",
            confidence: 0.85
          }
        };
        setAssessment(mockAssessment);
      }
    } else {
      // Create mock assessment for direct navigation testing
      const mockAssessment = {
        assessment: {
          id: "demo-assessment", 
          symptoms: "chest pain",
          urgencyLevel: "urgent",
          recommendedSpecialty: "cardiology"
        },
        analysis: {
          urgency: "urgent",
          specialty: "cardiology",
          confidence: 0.85
        }
      };
      setAssessment(mockAssessment);
      localStorage.setItem('currentAssessment', JSON.stringify(mockAssessment));
    }
  }, []);

  // Mock hospital data for demo purposes
  const mockHospitals: Hospital[] = [
    {
      id: "sgh",
      name: "Singapore General Hospital",
      address: "Outram Road, Singapore 169608",
      phone: "+65 6222 3322",
      type: "public",
      specialties: ["cardiology", "general", "emergency"],
      distance: 2.5,
      estimatedTravelTime: 12,
      averageWaitTime: 25
    },
    {
      id: "nuh",
      name: "National University Hospital",
      address: "5 Lower Kent Ridge Road, Singapore 119074", 
      phone: "+65 6779 5555",
      type: "public",
      specialties: ["cardiology", "neurology", "oncology"],
      distance: 4.1,
      estimatedTravelTime: 18,
      averageWaitTime: 35
    },
    {
      id: "mount-e",
      name: "Mount Elizabeth Hospital",
      address: "3 Mount Elizabeth, Singapore 228510",
      phone: "+65 6737 2666",
      type: "private", 
      specialties: ["cardiology", "orthopedics", "general"],
      distance: 3.2,
      estimatedTravelTime: 15,
      averageWaitTime: 15
    }
  ];

  const { data: hospitals, isLoading } = useQuery({
    queryKey: ['/api/hospitals', assessment?.assessment?.recommendedSpecialty],
    enabled: !!assessment?.assessment?.recommendedSpecialty,
    initialData: mockHospitals // Use mock data as fallback
  });

  const handleSelectHospital = (hospitalId: string) => {
    setSelectedHospital(hospitalId);
    const selectedHospitalData = hospitals?.find((h: Hospital) => h.id === hospitalId);
    if (selectedHospitalData) {
      localStorage.setItem('selectedHospital', JSON.stringify(selectedHospitalData));
      navigate("/doctor-selection");
    }
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const getBestMatchHospital = () => {
    if (!hospitals || hospitals.length === 0) return null;
    
    // Prioritize by: specialty match > public hospitals > shortest wait time
    return hospitals.reduce((best: Hospital, current: Hospital) => {
      const currentScore = calculateHospitalScore(current);
      const bestScore = calculateHospitalScore(best);
      return currentScore > bestScore ? current : best;
    });
  };

  const calculateHospitalScore = (hospital: Hospital) => {
    let score = 0;
    
    // Specialty match bonus
    if (hospital.specialties?.includes(assessment?.assessment?.recommendedSpecialty)) {
      score += 50;
    }
    
    // Public hospital preference bonus
    if (hospital.type === 'public') {
      score += 30;
    }
    
    // Distance penalty (closer is better)
    score -= hospital.distance || 0;
    
    // Wait time penalty (shorter is better)
    score -= (hospital.averageWaitTime || 30) / 5;
    
    return score;
  };

  const getWaitTimeColor = (waitTime: number) => {
    if (waitTime <= 15) return 'text-green-600';
    if (waitTime <= 30) return 'text-orange-600';
    return 'text-red-600';
  };

  const getPeopleAhead = (waitTime: number) => {
    return Math.ceil(waitTime / 15); // Assume 15 min per patient
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen">
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
          <h1 className="text-xl font-semibold flex-1 ml-4">Recommended Hospitals</h1>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Finding nearby hospitals...</p>
        </div>
      </div>
    );
  }

  const bestMatch = getBestMatchHospital();
  const otherHospitals = hospitals?.filter((h: Hospital) => h.id !== bestMatch?.id) || [];

  return (
    <div className="flex flex-col h-screen">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/symptom-assessment")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Recommended Hospitals</h1>
        <button className="text-medigo-blue-500" data-testid="button-filter">
          <Filter className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 p-6 space-y-4 overflow-y-auto">
        {/* Top Recommendation */}
        {bestMatch && (
          <Card className="bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-2">
                <Star className="w-5 h-5 text-green-600" />
                <span className="text-green-700 font-semibold text-sm">BEST MATCH</span>
              </div>
              
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900" data-testid="text-hospital-name">{bestMatch.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{bestMatch.address.split(',')[0]} • {bestMatch.type === 'public' ? 'Public' : 'Private'} Hospital</p>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                        {assessment?.assessment?.recommendedSpecialty?.charAt(0).toUpperCase() + 
                         assessment?.assessment?.recommendedSpecialty?.slice(1)} Available
                      </span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                        Insurance Covered
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-green-600">{bestMatch.estimatedTravelTime} min</p>
                    <p className="text-gray-500 text-sm">away</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${getWaitTimeColor(bestMatch.averageWaitTime)}`}>
                      {bestMatch.averageWaitTime} min
                    </p>
                    <p className="text-gray-600 text-sm">Est. wait time</p>
                  </div>
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${getWaitTimeColor(bestMatch.averageWaitTime)}`}>
                      {getPeopleAhead(bestMatch.averageWaitTime)}
                    </p>
                    <p className="text-gray-600 text-sm">people ahead</p>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button 
                    onClick={() => handleSelectHospital(bestMatch.id)}
                    className="flex-1 medigo-gradient text-white py-3 font-semibold"
                    data-testid="button-select-hospital-best"
                  >
                    Select Hospital
                  </Button>
                  <button 
                    onClick={() => handleCall(bestMatch.phone)}
                    className="w-12 h-12 border border-medigo-blue-500 text-medigo-blue-500 rounded-xl flex items-center justify-center hover:bg-medigo-blue-50"
                    data-testid="button-call-hospital-best"
                  >
                    <Phone className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Alternative Options */}
        <div className="space-y-4">
          {otherHospitals.map((hospital: Hospital) => (
            <Card key={hospital.id} className="bg-white border border-gray-200">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{hospital.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{hospital.address.split(',')[0]} • {hospital.type === 'public' ? 'Public' : 'Private'} Hospital</p>
                    <div className="flex items-center space-x-2 mb-2">
                      {hospital.specialties?.includes(assessment?.assessment?.recommendedSpecialty) && (
                        <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
                          {assessment?.assessment?.recommendedSpecialty?.charAt(0).toUpperCase() + 
                           assessment?.assessment?.recommendedSpecialty?.slice(1)} Specialist
                        </span>
                      )}
                      <span className={`px-2 py-1 text-xs font-medium rounded ${
                        hospital.type === 'public' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {hospital.type === 'public' ? 'Insurance Covered' : 'Partial Coverage'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-blue-600">{hospital.estimatedTravelTime} min</p>
                    <p className="text-gray-500 text-sm">away</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${getWaitTimeColor(hospital.averageWaitTime)}`}>
                      {hospital.averageWaitTime} min
                    </p>
                    <p className="text-gray-600 text-sm">Est. wait time</p>
                  </div>
                  <div className="text-center">
                    <p className={`text-2xl font-bold ${getWaitTimeColor(hospital.averageWaitTime)}`}>
                      {getPeopleAhead(hospital.averageWaitTime)}
                    </p>
                    <p className="text-gray-600 text-sm">people ahead</p>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button 
                    onClick={() => handleSelectHospital(hospital.id)}
                    variant="outline"
                    className="flex-1 border-2 border-medigo-blue-500 text-medigo-blue-500 py-3 font-semibold hover:bg-medigo-blue-50"
                    data-testid={`button-select-hospital-${hospital.id}`}
                  >
                    Select Hospital
                  </Button>
                  <button 
                    onClick={() => handleCall(hospital.phone)}
                    className="w-12 h-12 border border-gray-300 text-gray-600 rounded-xl flex items-center justify-center hover:bg-gray-50"
                    data-testid={`button-call-hospital-${hospital.id}`}
                  >
                    <Phone className="w-5 h-5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
