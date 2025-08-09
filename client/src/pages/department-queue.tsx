import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Clock, Users, User, MapPin, Coffee, ShoppingBag, Nfc } from "lucide-react";
import { useLocation } from "wouter";

export default function DepartmentQueuePage() {
  const [, navigate] = useLocation();
  const [queueData, setQueueData] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);

  useEffect(() => {
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleNFCScan = () => {
    setIsScanning(true);
    
    // Simulate NFC scan
    setTimeout(() => {
      const mockQueueData = {
        id: `queue-${Date.now()}`,
        queueNumber: "A07",
        queuePosition: 3,
        estimatedWaitTime: 45,
        patientsLeft: 3,
        status: "waiting",
        doctorName: "Dr. Michael Tan",
        department: "Cardiology Department"
      };
      
      setQueueData(mockQueueData);
      setIsScanning(false);
      setHasScanned(true);
      localStorage.setItem('queueEntry', JSON.stringify(mockQueueData));
    }, 2000);
  };

  if (!hasScanned) {
    return (
      <div className="flex flex-col h-screen bg-gray-50">
        <div className="bg-white px-6 py-4 shadow-sm">
          <div className="flex items-center">
            <button onClick={() => navigate("/indoor-navigation")} className="mr-4" data-testid="button-back">
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-xl font-semibold">Department Check-in</h1>
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center items-center p-6">
          <div className="text-center space-y-8">
            <div className="mx-auto w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center">
              <Nfc className={`w-16 h-16 ${isScanning ? 'text-blue-600 animate-pulse' : 'text-blue-500'}`} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {isScanning ? "Scanning..." : "Scan Department NFC"}
              </h2>
              <p className="text-gray-600">
                {isScanning 
                  ? "Getting your queue information..." 
                  : "Hold your phone near the NFC tag at the department reception"
                }
              </p>
            </div>

            {!isScanning && (
              <Button
                onClick={handleNFCScan}
                className="w-full max-w-sm bg-blue-600 hover:bg-blue-700 text-white py-4 text-lg font-medium"
                data-testid="button-scan-department-nfc"
              >
                Start Department Scan
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!queueData) {
    return (
      <div className="flex flex-col h-screen">
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
          <h1 className="text-xl font-semibold flex-1 ml-4">Department Queue</h1>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Loading queue information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/indoor-navigation")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">{queueData.department}</h1>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {/* Queue Number Card */}
        <Card className="bg-blue-600 text-white border-0">
          <CardContent className="p-6 text-center">
            <p className="text-blue-100 text-sm mb-2">Your Queue Number</p>
            <h1 className="text-5xl font-bold mb-2" data-testid="text-queue-number">{queueData.queueNumber}</h1>
            <p className="text-blue-100 text-sm">Please keep this number visible</p>
          </CardContent>
        </Card>

        {/* Wait Information */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="border border-gray-200">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Users className="w-5 h-5 text-orange-600" />
              </div>
              <p className="text-xl font-bold text-gray-900" data-testid="text-people-ahead">{queueData.queuePosition}</p>
              <p className="text-xs text-gray-600">people ahead</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="p-4 text-center">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-xl font-bold text-gray-900" data-testid="text-wait-time">{queueData.estimatedWaitTime}m</p>
              <p className="text-xs text-gray-600">estimated wait</p>
            </CardContent>
          </Card>
        </div>

        {/* Queue Status & Countdown */}
        <Card className="border border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Queue Status</h3>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900">{queueData.patientsLeft}</p>
                <p className="text-xs text-gray-600">patients left</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
              <div className="flex-1">
                <p className="font-medium text-yellow-800 capitalize" data-testid="text-queue-status">{queueData.status}</p>
                <p className="text-sm text-yellow-700">Please stay in the waiting area</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Doctor Information */}
        <Card className="border border-gray-200">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3">Your Doctor Today</h3>
            <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-green-800" data-testid="text-doctor-name">{queueData.doctorName}</p>
                <p className="text-sm text-green-700">Cardiology Specialist</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation Options */}
        <Card className="border border-gray-200">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-2">While You Wait</h3>
            <p className="text-sm text-gray-600 mb-4">Instead of being bored, you can navigate to:</p>
            
            <div className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start text-left p-3 h-auto" 
                data-testid="button-navigate-cafe"
              >
                <Coffee className="w-5 h-5 mr-3 flex-shrink-0" />
                <div>
                  <p className="font-medium">Hospital Cafe</p>
                  <p className="text-xs text-gray-500">Level 1, Block A • 2 min walk</p>
                </div>
              </Button>

              <Button 
                variant="outline" 
                className="w-full justify-start text-left p-3 h-auto"
                data-testid="button-navigate-mcdonald"
              >
                <ShoppingBag className="w-5 h-5 mr-3 flex-shrink-0" />
                <div>
                  <p className="font-medium">McDonald's</p>
                  <p className="text-xs text-gray-500">Level B1, Main Building • 5 min walk</p>
                </div>
              </Button>

              <Button 
                variant="outline" 
                className="w-full justify-start text-left p-3 h-auto"
                data-testid="button-navigate-pharmacy"
              >
                <MapPin className="w-5 h-5 mr-3 flex-shrink-0" />
                <div>
                  <p className="font-medium">Pharmacy</p>
                  <p className="text-xs text-gray-500">Level 2, Block B • 3 min walk</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}