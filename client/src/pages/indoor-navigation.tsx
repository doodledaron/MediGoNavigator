import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Play, Pause, MapPin, ArrowRight, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function IndoorNavigationPage() {
  const [, navigate] = useLocation();
  const [currentCheckpoint, setCurrentCheckpoint] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [checkpointCompleted, setCheckpointCompleted] = useState(false);

  const checkpoints = [
    {
      id: 1,
      title: "Main Entrance to Elevator",
      description: "Walk straight ahead to the elevator bank",
      duration: "45 seconds",
      instructions: "Continue straight through the main lobby, past the information desk"
    },
    {
      id: 2,
      title: "Elevator to Level 3",
      description: "Take elevator to Block A, Level 3",
      duration: "30 seconds", 
      instructions: "Press button 3, exit when doors open on Level 3"
    },
    {
      id: 3,
      title: "Level 3 to Cardiology",
      description: "Turn right and walk to Cardiology Department",
      duration: "60 seconds",
      instructions: "Exit elevator, turn right, walk down the corridor to Room 3A-12"
    }
  ];

  const currentStep = checkpoints[currentCheckpoint];

  useEffect(() => {
    // Auto-play video when component loads
    setIsVideoPlaying(true);
    
    // Simulate video completion
    const timer = setTimeout(() => {
      setIsVideoPlaying(false);
      setCheckpointCompleted(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [currentCheckpoint]);

  const handleNextCheckpoint = () => {
    if (currentCheckpoint < checkpoints.length - 1) {
      setCurrentCheckpoint(currentCheckpoint + 1);
      setCheckpointCompleted(false);
      setIsVideoPlaying(true);
    } else {
      // Navigate to final NFC scan page
      navigate("/department-queue");
    }
  };

  const toggleVideo = () => {
    setIsVideoPlaying(!isVideoPlaying);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center">
          <button onClick={() => navigate("/hospital-entrance")} className="mr-4" data-testid="button-back">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-semibold">Indoor Navigation</h1>
            <p className="text-sm text-gray-600">Checkpoint {currentCheckpoint + 1} of {checkpoints.length}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6">
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${((currentCheckpoint + 1) / checkpoints.length) * 100}%` }}
          ></div>
        </div>

        {/* Current Step Info */}
        <Card className="border border-gray-200">
          <CardContent className="p-6">
            <div className="flex items-start space-x-3 mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {currentStep.id}
              </div>
              <div className="flex-1">
                <h2 className="font-bold text-lg text-gray-900">{currentStep.title}</h2>
                <p className="text-gray-600">{currentStep.description}</p>
              </div>
            </div>
            
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="flex items-center space-x-2 text-blue-800">
                <MapPin className="w-4 h-4" />
                <p className="text-sm font-medium">{currentStep.instructions}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Video Placeholder */}
        <Card className="border border-gray-200">
          <CardContent className="p-0">
            <div className="relative">
              <div className="w-full h-64 bg-gray-800 rounded-t-lg flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="mb-4">
                    {isVideoPlaying ? (
                      <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
                    ) : (
                      <Play className="w-16 h-16 mx-auto" />
                    )}
                  </div>
                  <p className="text-lg font-medium">
                    {isVideoPlaying ? "Playing Navigation Video..." : "Navigation Video"}
                  </p>
                  <p className="text-sm text-gray-300">Duration: {currentStep.duration}</p>
                </div>
              </div>
              
              <div className="p-4">
                <Button
                  onClick={toggleVideo}
                  variant="outline"
                  className="w-full"
                  data-testid="button-toggle-video"
                >
                  {isVideoPlaying ? (
                    <>
                      <Pause className="w-4 h-4 mr-2" />
                      Pause Video
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Play Video
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Completion Status */}
        {checkpointCompleted && (
          <Card className="border-2 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-green-800">Checkpoint Completed!</p>
                  <p className="text-sm text-green-600">Ready to proceed to next step</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Navigation Button */}
      <div className="p-6 bg-white border-t border-gray-200">
        <Button
          onClick={handleNextCheckpoint}
          disabled={!checkpointCompleted}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white py-4 text-lg font-medium"
          data-testid="button-next-checkpoint"
        >
          {currentCheckpoint < checkpoints.length - 1 ? (
            <>
              Next Checkpoint
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          ) : (
            <>
              Arrive at Department
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}