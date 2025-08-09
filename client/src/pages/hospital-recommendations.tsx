import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Phone, ChevronDown, ChevronUp } from "lucide-react";
import { useLocation } from "wouter";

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
  const [hospitalFilter, setHospitalFilter] = useState<"all" | "public" | "private">("all");
  const [expandedHospital, setExpandedHospital] = useState<string | null>(null);

  useEffect(() => {
    // Load assessment data from localStorage
    const savedAssessment = localStorage.getItem('currentAssessment');
    if (savedAssessment) {
      try {
        const parsedAssessment = JSON.parse(savedAssessment);
        setAssessment(parsedAssessment);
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
      address: "Outram Road",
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
      address: "Lower Kent Ridge Road", 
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
      address: "Mount Elizabeth",
      phone: "+65 6737 2666",
      type: "private", 
      specialties: ["cardiology", "orthopedics", "general"],
      distance: 3.2,
      estimatedTravelTime: 15,
      averageWaitTime: 15
    },
    {
      id: "ttsh",
      name: "Tan Tock Seng Hospital",
      address: "Jalan Tan Tock Seng",
      phone: "+65 6256 6011",
      type: "public",
      specialties: ["cardiology", "general", "emergency"],
      distance: 5.8,
      estimatedTravelTime: 22,
      averageWaitTime: 40
    }
  ];

  const hospitals = mockHospitals;

  const handleSelectHospital = (hospitalId: string) => {
    const selectedHospitalData = hospitals?.find((h: Hospital) => h.id === hospitalId);
    if (selectedHospitalData) {
      localStorage.setItem('selectedHospital', JSON.stringify(selectedHospitalData));
      navigate("/doctor-selection");
    }
  };

  const toggleExpanded = (hospitalId: string) => {
    setExpandedHospital(expandedHospital === hospitalId ? null : hospitalId);
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const filteredHospitals = hospitals.filter(hospital => {
    if (hospitalFilter === 'all') return true;
    return hospital.type === hospitalFilter;
  });

  const getPeopleAhead = (waitTime: number) => {
    return Math.ceil(waitTime / 15); // Assume 15 min per patient
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/symptom-assessment")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Nearby Hospitals</h1>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        {/* Hospital Filter Toggle */}
        <div className="flex bg-gray-100 rounded-lg p-1 mb-4">
          <button 
            className={`flex-1 py-2 px-3 rounded-md font-medium text-sm transition-colors ${
              hospitalFilter === 'all' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
            onClick={() => setHospitalFilter('all')}
            data-testid="filter-all"
          >
            All
          </button>
          <button 
            className={`flex-1 py-2 px-3 rounded-md font-medium text-sm transition-colors ${
              hospitalFilter === 'public' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
            onClick={() => setHospitalFilter('public')}
            data-testid="filter-public"
          >
            Public
          </button>
          <button 
            className={`flex-1 py-2 px-3 rounded-md font-medium text-sm transition-colors ${
              hospitalFilter === 'private' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
            onClick={() => setHospitalFilter('private')}
            data-testid="filter-private"
          >
            Private
          </button>
        </div>

        {/* Hospital List */}
        <div className="space-y-3">
          {filteredHospitals.map((hospital: Hospital) => (
            <Card key={hospital.id} className="border border-gray-200">
              <CardContent className="p-4">
                {/* Hospital Image Placeholder */}
                <div className="w-full h-24 bg-gray-200 rounded-lg mb-3 flex items-center justify-center">
                  <div className="text-gray-400 text-sm font-medium">Hospital Image</div>
                </div>

                {/* Basic Info */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900" data-testid="text-hospital-name">
                      {hospital.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-1">{hospital.address}</p>
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <span>{hospital.estimatedTravelTime} min</span>
                      <span>•</span>
                      <span>{hospital.distance} km away</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleExpanded(hospital.id)}
                    className="p-1 hover:bg-gray-100 rounded"
                    data-testid={`button-expand-${hospital.id}`}
                  >
                    {expandedHospital === hospital.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                </div>

                {/* Expanded Details */}
                {expandedHospital === hospital.id && (
                  <div className="border-t pt-3 mt-3">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center bg-gray-50 rounded-lg p-3">
                        <p className="text-2xl font-bold text-gray-900">
                          {hospital.averageWaitTime} min
                        </p>
                        <p className="text-gray-600 text-sm">Wait time</p>
                      </div>
                      <div className="text-center bg-gray-50 rounded-lg p-3">
                        <p className="text-2xl font-bold text-gray-900">
                          {getPeopleAhead(hospital.averageWaitTime)}
                        </p>
                        <p className="text-gray-600 text-sm">People ahead</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-3 mt-3">
                  <Button 
                    onClick={() => handleSelectHospital(hospital.id)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2"
                    data-testid={`button-select-${hospital.id}`}
                  >
                    Select Hospital
                  </Button>
                  <button 
                    onClick={() => handleCall(hospital.phone)}
                    className="w-10 h-10 border border-gray-300 text-gray-600 rounded-lg flex items-center justify-center hover:bg-gray-50"
                    data-testid={`button-call-${hospital.id}`}
                  >
                    <Phone className="w-4 h-4" />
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