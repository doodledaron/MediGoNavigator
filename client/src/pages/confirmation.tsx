import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  MapPin, 
  Clock, 
  User, 
  Phone, 
  Calendar,
  Navigation,
  ArrowLeft,
  ExternalLink
} from "lucide-react";
import { useLocation } from "wouter";

export default function ConfirmationPage() {
  const [, navigate] = useLocation();
  const [bookingDetails, setBookingDetails] = useState<any>(null);

  useEffect(() => {
    // Load booking details from localStorage
    const selectedHospital = localStorage.getItem('selectedHospital');
    const selectedDoctor = localStorage.getItem('selectedDoctor');
    const queueEntry = localStorage.getItem('queueEntry');
    
    // Create mock user data if not available
    const mockUser = {
      name: "Uncle Tan",
      phone: "+65 9123 4567",
      insuranceCompany: "Great Eastern"
    };
    
    try {
      const hospital = selectedHospital ? JSON.parse(selectedHospital) : {
        name: "Singapore General Hospital",
        address: "Outram Road, Singapore 169608"
      };
      
      const doctor = selectedDoctor ? JSON.parse(selectedDoctor) : {
        name: "Dr. Michael Tan",
        specialty: "cardiology"
      };
      
      const queue = queueEntry ? JSON.parse(queueEntry) : {
        queuePosition: 3,
        estimatedWaitTime: 20
      };
      
      setBookingDetails({
        hospital,
        doctor,
        user: mockUser,
        queuePosition: queue.queuePosition,
        estimatedWaitTime: queue.estimatedWaitTime
      });
    } catch (error) {
      console.error("Error loading booking details:", error);
      // Set default booking details for demo
      setBookingDetails({
        hospital: {
          name: "Singapore General Hospital",
          address: "Outram Road, Singapore 169608"
        },
        doctor: {
          name: "Dr. Michael Tan",
          specialty: "cardiology"
        },
        user: mockUser,
        queuePosition: 3,
        estimatedWaitTime: 20
      });
    }
  }, []);

  const handleOpenInWaze = () => {
    if (bookingDetails?.hospital) {
      // Create Waze deep link with hospital coordinates
      const wazeUrl = `https://waze.com/ul?q=${encodeURIComponent(bookingDetails.hospital.name)}&navigate=yes`;
      window.open(wazeUrl, '_blank');
    }
  };

  const handleOpenInMaps = () => {
    if (bookingDetails?.hospital) {
      // Create Google Maps deep link
      const mapsUrl = `https://maps.google.com/maps?q=${encodeURIComponent(bookingDetails.hospital.address)}`;
      window.open(mapsUrl, '_blank');
    }
  };

  if (!bookingDetails) {
    return (
      <div className="flex flex-col h-screen bg-gray-50">
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Loading booking details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center">
          <Button
            onClick={() => navigate("/queue")}
            variant="ghost"
            size="sm"
            className="mr-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">Booking Confirmation</h1>
        </div>
      </div>

      {/* Confirmation Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Success Message */}
        <div className="text-center bg-green-50 border border-green-200 rounded-xl p-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-green-800 mb-2">Booking Confirmed!</h2>
          <p className="text-green-700">Your appointment has been scheduled successfully</p>
        </div>

        {/* Patient Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-500" />
              Patient Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Name:</span>
                <span className="font-medium">{bookingDetails.user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <span className="font-medium">{bookingDetails.user.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Insurance:</span>
                <span className="font-medium">{bookingDetails.user.insuranceCompany || 'Not specified'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hospital & Doctor Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-blue-500" />
              Appointment Details
            </h3>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900">{bookingDetails.hospital.name}</h4>
                <p className="text-gray-600 text-sm">{bookingDetails.hospital.address}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">{bookingDetails.doctor.name}</h4>
                <p className="text-gray-600 text-sm capitalize">{bookingDetails.doctor.specialty} Department</p>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1 text-gray-400" />
                  <span>Queue Position: #{bookingDetails.queuePosition || 1}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-1 text-gray-400" />
                  <span>Est. Wait: {bookingDetails.estimatedWaitTime || 15} min</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation Options */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center">
              <Navigation className="w-5 h-5 mr-2 text-blue-500" />
              Get Directions
            </h3>
            <div className="space-y-3">
              <Button
                onClick={handleOpenInWaze}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                data-testid="button-open-waze"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open in Waze
              </Button>
              <Button
                onClick={handleOpenInMaps}
                variant="outline"
                className="w-full"
                data-testid="button-open-maps"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open in Google Maps
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="p-6 bg-white border-t border-gray-200">
        <Button
          onClick={() => navigate("/queue")}
          className="w-full medigo-gradient text-white text-lg py-4"
          data-testid="button-view-queue"
        >
          View Live Queue Status
        </Button>
      </div>
    </div>
  );
}