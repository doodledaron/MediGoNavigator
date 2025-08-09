import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Nfc, User, MapPin, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

export default function HospitalEntrancePage() {
  const [, navigate] = useLocation();
  const [isScanning, setIsScanning] = useState(false);
  const [scannedData, setScannedData] = useState<any>(null);
  const [selectedHospital, setSelectedHospital] = useState<any>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  useEffect(() => {
    // Load saved data
    const hospital = localStorage.getItem('selectedHospital');
    const doctor = localStorage.getItem('selectedDoctor');
    
    if (hospital) {
      setSelectedHospital(JSON.parse(hospital));
    }
    if (doctor) {
      setSelectedDoctor(JSON.parse(doctor));
    }
  }, []);

  const handleNFCScan = () => {
    setIsScanning(true);
    
    // Simulate NFC scan
    setTimeout(() => {
      const mockScanData = {
        department: "Cardiology Department",
        departmentLocation: "Block A, Level 3",
        doctorName: selectedDoctor?.name || "Dr. Michael Tan",
        appointmentId: `APT-${Date.now()}`,
        scanTime: new Date().toLocaleTimeString()
      };
      
      setScannedData(mockScanData);
      setIsScanning(false);
      localStorage.setItem('nfcEntranceData', JSON.stringify(mockScanData));
    }, 2000);
  };

  const handleNavigate = () => {
    navigate("/indoor-navigation");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 py-4 shadow-sm">
        <h1 className="text-xl font-semibold text-center">Hospital Entrance</h1>
        <p className="text-center text-gray-600 text-sm mt-1">
          {selectedHospital?.name || "Singapore General Hospital"}
        </p>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6">
        {!scannedData ? (
          <div className="text-center space-y-8">
            <div className="mx-auto w-32 h-32 bg-blue-100 rounded-full flex items-center justify-center">
              <Nfc className={`w-16 h-16 ${isScanning ? 'text-blue-600 animate-pulse' : 'text-blue-500'}`} />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {isScanning ? "Scanning..." : "Scan NFC Tag"}
              </h2>
              <p className="text-gray-600">
                {isScanning 
                  ? "Reading your appointment details..." 
                  : "Hold your phone near the NFC tag at the entrance"
                }
              </p>
            </div>

            {!isScanning && (
              <Button
                onClick={handleNFCScan}
                className="w-full max-w-sm bg-blue-600 hover:bg-blue-700 text-white py-4 text-lg font-medium"
                data-testid="button-scan-nfc"
              >
                Start NFC Scan
              </Button>
            )}
          </div>
        ) : (
          <div className="w-full max-w-md space-y-6">
            <div className="text-center mb-6">
              <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Nfc className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Scan Successful!</h2>
              <p className="text-gray-600 text-sm">Welcome to the hospital</p>
            </div>

            <Card className="border border-gray-200">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-semibold text-gray-900">{scannedData.department}</p>
                    <p className="text-sm text-gray-600">{scannedData.departmentLocation}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-semibold text-gray-900">{scannedData.doctorName}</p>
                    <p className="text-sm text-gray-600">Your assigned doctor</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-xs text-gray-500">Appointment ID</p>
                  <p className="font-mono text-sm text-gray-800">{scannedData.appointmentId}</p>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleNavigate}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-xl font-bold"
              data-testid="button-navigate"
            >
              <ArrowRight className="w-6 h-6 mr-2" />
              NAVIGATE ME!
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}