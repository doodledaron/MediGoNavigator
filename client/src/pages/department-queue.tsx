import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, User, HelpCircle, Coffee, Settings } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import CountdownTimer from "@/components/countdown-timer";
import NotificationModal from "@/components/notification-modal";

export default function DepartmentQueuePage() {
  const [, navigate] = useLocation();
  const [queueEntry, setQueueEntry] = useState<any>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Create queue entry on component mount
  const createQueueMutation = useMutation({
    mutationFn: (queueData: any) => 
      apiRequest("POST", "/api/queue", queueData),
    onSuccess: async (response) => {
      const data = await response.json();
      setQueueEntry(data);
      localStorage.setItem('queueEntry', JSON.stringify(data));
    }
  });

  // Get queue status
  const { data: queueStatus, refetch } = useQuery({
    queryKey: ['/api/queue', queueEntry?.id],
    enabled: !!queueEntry?.id,
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  useEffect(() => {
    // Check if we already have a queue entry
    const savedQueue = localStorage.getItem('queueEntry');
    if (savedQueue) {
      setQueueEntry(JSON.parse(savedQueue));
    } else {
      // Create new queue entry
      const hospital = JSON.parse(localStorage.getItem('selectedHospital') || '{}');
      const assessment = JSON.parse(localStorage.getItem('currentAssessment') || '{}');
      
      if (hospital.id && assessment.assessment) {
        createQueueMutation.mutate({
          userId: "demo-user",
          hospitalId: hospital.id,
          doctorId: "demo-doctor-1", // This would come from doctor selection
          assessmentId: assessment.assessment.id,
          notificationsEnabled: true
        });
      }
    }
  }, []);

  const handleCountdownComplete = () => {
    setShowNotification(true);
  };

  const handleNotificationToggle = () => {
    setNotificationsEnabled(!notificationsEnabled);
    if (queueEntry) {
      // Update queue entry
      fetch(`/api/queue/${queueEntry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationsEnabled: !notificationsEnabled })
      });
    }
  };

  const getQueuePosition = () => {
    return queueStatus?.queuePosition || queueEntry?.queuePosition || 6;
  };

  const getPeopleAhead = () => {
    return Math.max(0, getQueuePosition() - 1);
  };

  const getEstimatedTime = () => {
    return queueStatus?.estimatedWaitTime || queueEntry?.estimatedWaitTime || 18;
  };

  const mockQueueStatus = [
    { position: 1, status: 'In consultation', time: '15 min', color: 'bg-red-50 border-red-200 text-red-600' },
    { position: 2, status: 'Waiting outside', time: 'Next', color: 'bg-yellow-50 border-yellow-200 text-yellow-600' },
    { position: 3, status: 'Waiting in lobby', time: '', color: 'bg-gray-50 border-gray-200 text-gray-600' },
  ];

  return (
    <div className="flex flex-col h-screen">
      <div className="medigo-gradient text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold" data-testid="header-title">
              {JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.charAt(0).toUpperCase() + 
               JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.slice(1) || 'Department'} Department
            </h1>
            <p className="text-blue-100 text-sm">Block 3, Level 3</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-blue-100">Queue Position</p>
            <p className="text-2xl font-bold" data-testid="text-queue-position">#{getQueuePosition()}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Queue Status - Haidilao Style */}
        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-2 border-green-200">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl font-bold" data-testid="text-people-ahead">{getPeopleAhead()}</span>
            </div>
            <h2 className="text-2xl font-bold text-green-900 mb-2">
              {getPeopleAhead()} people ahead of you
            </h2>
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Clock className="w-5 h-5 text-green-600" />
              <span className="text-green-700 font-semibold text-lg">Est. {getEstimatedTime()} minutes</span>
            </div>
            
            {/* Live countdown */}
            <Card className="bg-white">
              <CardContent className="p-4">
                <p className="text-gray-600 text-sm mb-2">Live countdown:</p>
                <CountdownTimer 
                  initialMinutes={Math.floor(getEstimatedTime() - 1)}
                  initialSeconds={45}
                  onComplete={handleCountdownComplete}
                />
              </CardContent>
            </Card>
          </CardContent>
        </Card>

        {/* Doctor Information */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-3">Your Doctor Today</h3>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-medigo-blue-100 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-medigo-blue-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-lg" data-testid="text-doctor-name">
                  {queueStatus?.doctor?.name || "Dr. Sarah Lim"}
                </h4>
                <p className="text-gray-600">
                  Senior Consultant {JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.charAt(0).toUpperCase() + 
                                    JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty?.slice(1) + 'ist' || 'Cardiologist'}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex">
                    {Array.from({ length: 5 }, (_, i) => (
                      <div key={i} className="w-4 h-4 text-yellow-400">★</div>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">4.9 rating</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Queue Status */}
        <Card className="bg-white border border-gray-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-4">Queue Status</h3>
            <div className="space-y-3">
              {mockQueueStatus.map((item, index) => (
                <div key={index} className={`flex items-center justify-between p-3 rounded-lg ${item.color}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      item.position === 1 ? 'bg-red-500' :
                      item.position === 2 ? 'bg-yellow-500' : 'bg-gray-400'
                    }`}>
                      <span className="text-white font-bold text-sm">{item.position}</span>
                    </div>
                    <span className="font-medium">{item.status}</span>
                  </div>
                  <span className="text-sm font-medium">{item.time}</span>
                </div>
              ))}

              <div className="text-center py-2">
                <span className="text-gray-400">...</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-medigo-blue-50 border-2 border-medigo-blue-500 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-medigo-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{getQueuePosition()}</span>
                  </div>
                  <span className="font-medium">You (Uncle Tan)</span>
                </div>
                <span className="text-medigo-blue-600 text-sm font-medium">~{getEstimatedTime()} min</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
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

        {/* Notification Settings */}
        <Card className="bg-medigo-pink-50 border border-medigo-pink-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-medigo-pink-900">Notifications</h4>
                <p className="text-medigo-pink-700 text-sm">Get notified when it's almost your turn</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={notificationsEnabled}
                  onChange={handleNotificationToggle}
                  className="sr-only peer"
                  data-testid="toggle-notifications"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:bg-medigo-pink-500 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
              </label>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notification Modal */}
      <NotificationModal
        isOpen={showNotification}
        onClose={() => setShowNotification(false)}
        title="You're Next!"
        message="Dr. Sarah Lim will see you in approximately 2 minutes. Please prepare your documents."
        type="success"
      />
    </div>
  );
}
