import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Navigation, Phone, CheckCircle, Smartphone } from "lucide-react";
import { useLocation } from "wouter";

export default function NavigationPage() {
  const [, navigate] = useLocation();
  const [hospital, setHospital] = useState<any>(null);

  useEffect(() => {
    const selectedHospital = localStorage.getItem('selectedHospital');
    if (selectedHospital) {
      setHospital(JSON.parse(selectedHospital));
    }
  }, []);

  const handleArrived = () => {
    navigate("/hospital-entrance");
  };

  const handleCall = () => {
    if (hospital?.phone) {
      window.location.href = `tel:${hospital.phone}`;
    }
  };

  if (!hospital) {
    return (
      <div className="flex flex-col h-screen">
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
          <h1 className="text-xl font-semibold flex-1 ml-4">Navigation</h1>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Loading navigation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="medigo-gradient text-white px-6 py-4 flex items-center">
        <button onClick={() => navigate("/hospitals")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-semibold" data-testid="header-title">Navigation to {hospital.name.split(' ').slice(0, 2).join(' ')}</h1>
          <p className="text-blue-100 text-sm">{hospital.estimatedTravelTime} min drive • {(hospital.distance || 5).toFixed(1)} km</p>
        </div>
        <button 
          onClick={handleCall}
          className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center"
          data-testid="button-call-hospital"
        >
          <Phone className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto">
        {/* Map Placeholder */}
        <div className="h-64 bg-gray-200 relative">
          <img 
            src="https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400" 
            alt="City map with navigation route" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-medigo-blue-500 bg-opacity-20 flex items-center justify-center">
            <Card className="bg-white shadow-lg text-center max-w-xs">
              <CardContent className="p-4">
                <Navigation className="w-8 h-8 text-medigo-blue-500 mx-auto mb-2" />
                <p className="font-semibold text-medigo-blue-900">Turn right in 200m</p>
                <p className="text-sm text-gray-600">onto {hospital.address.split(',')[0]}</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Pre-arrival Checklist */}
        <div className="p-6 space-y-4">
          <Card className="bg-green-50 border border-green-200">
            <CardContent className="p-4">
              <h3 className="font-semibold text-green-900 mb-3">Pre-arrival Checklist</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-green-800">IC/Passport ready</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-green-800">Insurance documents ready</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-green-800">Previous medical records (if any)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* NFC Ready */}
          <Card className="bg-medigo-blue-50 border border-medigo-blue-200 text-center">
            <CardContent className="p-4">
              <div className="w-16 h-16 bg-medigo-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Smartphone className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-medigo-blue-900 mb-2">NFC Ready</h3>
              <p className="text-medigo-blue-700 text-sm">Your phone is ready for hospital navigation. Look for MediGo NFC tags at the entrance.</p>
            </CardContent>
          </Card>

          {/* Arrival Instructions */}
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-3">When you arrive:</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-medigo-pink-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
                  <p>Look for the MediGo NFC tag at the main entrance</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-medigo-pink-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
                  <p>Tap your phone on the tag to start indoor navigation</p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-medigo-pink-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
                  <p>Follow the turn-by-turn directions to {
                    localStorage.getItem('currentAssessment') ? 
                    JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.charAt(0).toUpperCase() + 
                    JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.slice(1) 
                    : 'your department'
                  }</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Arrived Button */}
      <div className="p-6 border-t border-gray-200">
        <Button 
          onClick={handleArrived}
          className="w-full button-large medigo-pink-gradient text-white"
          data-testid="button-arrived"
        >
          <Navigation className="w-5 h-5 mr-2" />
          I've Arrived at Hospital
        </Button>
      </div>
    </div>
  );
}
