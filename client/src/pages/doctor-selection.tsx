import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, 
  User, 
  Star, 
  Clock,
  Users,
  CheckCircle
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function DoctorSelectionPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedHospital, setSelectedHospital] = useState<any>(null);
  const [hasPreference, setHasPreference] = useState<boolean | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string>("");
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  useEffect(() => {
    const hospital = localStorage.getItem('selectedHospital');
    if (hospital) {
      setSelectedHospital(JSON.parse(hospital));
    }
  }, []);

  // Mock data for doctors
  const mockDoctors = [
    {
      id: "dr1",
      name: "Dr. Michael Tan",
      specialty: "cardiology",
      rating: "4.9",
      currentPatients: 5,
      maxPatients: 20,
      isAvailable: true,
      waitTime: 15
    },
    {
      id: "dr2", 
      name: "Dr. Sarah Lim",
      specialty: "general",
      rating: "4.7",
      currentPatients: 12,
      maxPatients: 20, 
      isAvailable: true,
      waitTime: 25
    },
    {
      id: "dr3",
      name: "Dr. James Wong",
      specialty: "neurology", 
      rating: "4.8",
      currentPatients: 3,
      maxPatients: 15,
      isAvailable: true,
      waitTime: 10
    }
  ];

  // Use mock data directly
  const departments = ["General Medicine", "Cardiology", "Neurology"];
  const doctors = mockDoctors;

  const bookAppointmentMutation = useMutation({
    mutationFn: async (data: any) => {
      // Simulate booking delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        id: `queue-${Date.now()}`,
        queuePosition: Math.floor(Math.random() * 5) + 1,
        estimatedWaitTime: Math.floor(Math.random() * 30) + 15,
        ...data
      };
    },
    onSuccess: (data) => {
      localStorage.setItem('selectedDoctor', JSON.stringify(selectedDoctor));
      localStorage.setItem('queueEntry', JSON.stringify(data));
      navigate('/confirmation');
    },
    onError: () => {
      toast({
        title: "Booking Failed",
        description: "Unable to book appointment. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handlePreferenceChoice = (preference: boolean) => {
    setHasPreference(preference);
    
    if (!preference) {
      // AI assigns doctor automatically
      handleAIAssignment();
    }
  };

  const handleAIAssignment = () => {
    // Simulate AI doctor assignment based on symptoms
    const mockAssignment = {
      department: "General Medicine",
      doctor: {
        id: "dr-ai-assigned",
        name: "Dr. Sarah Lee",
        specialty: "general",
        rating: "4.8",
        currentPatients: 8,
        maxPatients: 20,
        isAvailable: true
      }
    };
    
    setSelectedDepartment(mockAssignment.department);
    setSelectedDoctor(mockAssignment.doctor);
    
    // Auto-book appointment
    bookAppointmentMutation.mutate({
      hospitalId: selectedHospital.id,
      doctorId: mockAssignment.doctor.id,
      userId: 'demo-user',
      familyMemberId: null,
      assessmentId: localStorage.getItem('currentAssessmentId')
    });
  };

  const handleDoctorSelect = (doctor: any) => {
    setSelectedDoctor(doctor);
    
    // Book appointment with selected doctor
    bookAppointmentMutation.mutate({
      hospitalId: selectedHospital.id,
      doctorId: doctor.id,
      userId: 'demo-user', 
      familyMemberId: null,
      assessmentId: localStorage.getItem('currentAssessmentId')
    });
  };

  const availableDepartments = [
    "General Medicine",
    "Cardiology", 
    "Neurology",
    "Orthopedics",
    "Gastroenterology",
    "Dermatology"
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center">
          <Button
            onClick={() => navigate("/hospitals")}
            variant="ghost"
            size="sm"
            className="mr-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">Doctor Selection</h1>
        </div>
      </div>

      <div className="flex-1 p-6">
        {selectedHospital && (
          <div className="mb-6">
            <h2 className="font-semibold text-lg text-gray-900">{selectedHospital.name}</h2>
            <p className="text-gray-600">{selectedHospital.address}</p>
          </div>
        )}

        {hasPreference === null && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Any preference for doctor?</h2>
              <p className="text-gray-600">We can help you choose the best doctor for your needs</p>
            </div>
            
            <div className="space-y-4">
              <Button
                onClick={() => handlePreferenceChoice(false)}
                className="w-full p-6 h-auto bg-blue-50 hover:bg-blue-100 text-blue-700 border-2 border-blue-200 hover:border-blue-300"
                data-testid="button-ai-assign"
              >
                <div className="text-center">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-semibold text-lg">No, let AI choose for me</div>
                  <div className="text-sm text-blue-600">We'll assign the best available doctor</div>
                </div>
              </Button>
              
              <Button
                onClick={() => handlePreferenceChoice(true)}
                variant="outline"
                className="w-full p-6 h-auto border-2 hover:bg-gray-50"
                data-testid="button-choose-myself"
              >
                <div className="text-center">
                  <User className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                  <div className="font-semibold text-lg text-gray-900">Yes, I want to choose</div>
                  <div className="text-sm text-gray-600">Select department and doctor</div>
                </div>
              </Button>
            </div>
          </div>
        )}

        {hasPreference === true && !selectedDepartment && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Select Department</h2>
            <div className="grid grid-cols-1 gap-3">
              {availableDepartments.map((dept) => (
                <Button
                  key={dept}
                  onClick={() => setSelectedDepartment(dept)}
                  variant="outline"
                  className="justify-start h-auto p-4 text-left"
                  data-testid={`button-department-${dept.toLowerCase().replace(' ', '-')}`}
                >
                  <div>
                    <div className="font-medium">{dept}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {hasPreference === true && selectedDepartment && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Available Doctors</h2>
              <Button
                onClick={() => setSelectedDepartment("")}
                variant="ghost"
                size="sm"
                data-testid="button-change-department"
              >
                Change Department
              </Button>
            </div>
            
            <div className="space-y-4">
              {mockDoctors
                .filter(doctor => selectedDepartment === "General Medicine" || doctor.specialty === selectedDepartment.toLowerCase())
                .map((doctor) => (
                <Card key={doctor.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{doctor.name}</h3>
                        <p className="text-gray-600 capitalize">{doctor.specialty} Specialist</p>
                        <div className="flex items-center space-x-4 mt-2 text-sm">
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-500 mr-1" />
                            <span>{doctor.rating}</span>
                          </div>
                          <div className="flex items-center">
                            <Users className="w-4 h-4 text-gray-400 mr-1" />
                            <span>{doctor.currentPatients}/{doctor.maxPatients}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 text-gray-400 mr-1" />
                            <span>~{doctor.waitTime} min wait</span>
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleDoctorSelect(doctor)}
                        className="medigo-gradient text-white"
                        disabled={bookAppointmentMutation.isPending}
                        data-testid={`button-select-doctor-${doctor.id}`}
                      >
                        {bookAppointmentMutation.isPending ? "Booking..." : "Select"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}