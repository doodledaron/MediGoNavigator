import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, MapPin, Users, Clock, Settings, CheckCircle, Plus, Phone, Coffee, HelpCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function MainDashboardPage() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Load user from localStorage or API
    const savedUser = localStorage.getItem('medigoUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      // Mock user for demo
      setUser({
        id: "demo-user",
        name: "Uncle Tan",
        initials: "UT"
      });
    }
  }, []);

  const handleEmergencyCall = () => {
    if (typeof window !== 'undefined' && window.confirm('Call 995 for emergency services?')) {
      window.location.href = 'tel:995';
    }
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header with Profile */}
      <div className="medigo-gradient text-white px-6 pt-12 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <span className="text-medigo-blue-500 font-bold text-lg" data-testid="text-user-initials">
                {user?.initials || "U"}
              </span>
            </div>
            <div>
              <h2 className="font-semibold text-lg" data-testid="text-user-name">{user?.name || "User"}</h2>
              <p className="text-blue-100 text-sm">Good morning! How can I help?</p>
            </div>
          </div>
          <button className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center" data-testid="button-settings">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => navigate("/symptom-checker")} 
            className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md transition-shadow"
            data-testid="button-symptom-check"
          >
            <div className="w-12 h-12 bg-medigo-pink-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <Mic className="w-6 h-6 text-medigo-pink-500" />
            </div>
            <h3 className="font-semibold mb-1">Symptom Check</h3>
            <p className="text-gray-600 text-sm">Tell us what's wrong</p>
          </button>

          <button 
            onClick={() => navigate("/hospitals")} 
            className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md transition-shadow"
            data-testid="button-find-hospital"
          >
            <div className="w-12 h-12 bg-medigo-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
              <MapPin className="w-6 h-6 text-medigo-blue-500" />
            </div>
            <h3 className="font-semibold mb-1">Find Hospital</h3>
            <p className="text-gray-600 text-sm">Search nearby</p>
          </button>
        </div>

        {/* Register for Others */}
        <Card className="bg-green-50 border border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900">Register for Family</h3>
                <p className="text-green-700 text-sm">Help a family member get medical care</p>
              </div>
            </div>
            <Button 
              onClick={() => navigate("/family-registration")}
              className="w-full bg-green-500 text-white py-3 hover:bg-green-600"
              data-testid="button-add-family"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Family Member
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-medigo-blue-50 rounded-full flex items-center justify-center">
                  <Clock className="w-4 h-4 text-medigo-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Appointment completed</p>
                  <p className="text-gray-600 text-xs">SGH - Cardiology, 2 days ago</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Test results received</p>
                  <p className="text-gray-600 text-xs">Blood test - Normal, 1 week ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Help Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button className="bg-white border-2 border-medigo-pink-300 text-medigo-pink-600 p-4 rounded-xl text-center hover:bg-medigo-pink-50">
            <HelpCircle className="w-6 h-6 mx-auto mb-2" />
            <span className="text-sm font-semibold">Need Help</span>
          </button>
          
          <button className="bg-white border-2 border-blue-300 text-blue-600 p-4 rounded-xl text-center hover:bg-blue-50">
            <Coffee className="w-6 h-6 mx-auto mb-2" />
            <span className="text-sm font-semibold">Find Facilities</span>
          </button>
        </div>

        {/* Emergency Button */}
        <Card className="bg-red-50 border-2 border-red-200 text-center">
          <CardContent className="p-4">
            <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Phone className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-bold text-red-900 text-lg mb-2">Emergency</h3>
            <p className="text-red-700 mb-4">Call for immediate medical assistance</p>
            <Button 
              onClick={handleEmergencyCall}
              className="bg-red-500 text-white px-8 py-3 font-bold text-lg hover:bg-red-600"
              data-testid="button-call-emergency"
            >
              Call 995
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
