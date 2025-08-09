import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Mic, 
  Phone,
  Clock,
  MapPin,
  Calendar,
  User
} from "lucide-react";
import { useLocation } from "wouter";

export default function MainDashboardPage() {
  const [, navigate] = useLocation();
  const [isListening, setIsListening] = useState(false);

  // Mock user data - in real app this would come from context
  const userName = "Uncle Tan";

  const recentActivity = [
    {
      id: 1,
      title: "Last Visit",
      description: "Singapore General Hospital - Cardiology",
      time: "2 days ago",
      icon: <MapPin className="w-5 h-5 text-blue-500" />
    },
    {
      id: 2, 
      title: "Appointment",
      description: "Dr. Michael Tan - Follow up",
      time: "Next Tuesday 2:00 PM",
      icon: <Calendar className="w-5 h-5 text-green-500" />
    },
    {
      id: 3,
      title: "Assessment",
      description: "Chest pain evaluation completed",
      time: "1 week ago", 
      icon: <Clock className="w-5 h-5 text-purple-500" />
    }
  ];

  const handleMicClick = () => {
    setIsListening(true);
    // Navigate to symptom checker with voice mode active
    navigate("/symptom-checker?voice=true");
  };

  const handleEmergencyCall = () => {
    window.location.href = "tel:995";
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="medigo-gradient text-white px-6 py-8 text-center">
        <h1 className="text-3xl font-bold mb-2" data-testid="dashboard-greeting">
          How are you, {userName}?
        </h1>
        <p className="text-blue-100 text-lg">Tap the mic to tell me your symptoms</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-6 py-8">
        {/* Large Circular Mic Button */}
        <div className="text-center mb-12">
          <Button
            onClick={handleMicClick}
            className={`w-32 h-32 rounded-full ${
              isListening 
                ? "bg-red-500 hover:bg-red-600 animate-pulse" 
                : "medigo-gradient hover:opacity-90"
            } text-white shadow-2xl transition-all duration-300 transform hover:scale-105`}
            data-testid="button-main-mic"
          >
            <Mic className="w-12 h-12" />
          </Button>
          <p className="text-gray-600 mt-4 text-lg">
            {isListening ? "Listening..." : "Start Speaking"}
          </p>
        </div>

        {/* Recent Activity */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Recent Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <Card key={activity.id} className="shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {activity.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        {activity.title}
                      </h3>
                      <p className="text-gray-600 text-sm truncate">
                        {activity.description}
                      </p>
                      <p className="text-gray-400 text-xs mt-1">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* SOS Call Button */}
      <div className="p-6 bg-white border-t border-gray-200">
        <Button
          onClick={handleEmergencyCall}
          className="w-full bg-red-500 hover:bg-red-600 text-white text-lg py-4 font-semibold"
          data-testid="button-emergency-call"
        >
          <Phone className="w-5 h-5 mr-2" />
          SOS Emergency Call (995)
        </Button>
      </div>
    </div>
  );
}