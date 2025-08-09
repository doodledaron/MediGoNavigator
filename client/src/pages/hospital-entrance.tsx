import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Smartphone, Camera, Phone } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function HospitalEntrancePage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);

  const nfcScanMutation = useMutation({
    mutationFn: (tagId: string) => 
      apiRequest("POST", "/api/nfc/scan", { tagId }),
    onSuccess: (response) => {
      toast({
        title: "NFC Scan Successful",
        description: "Starting indoor navigation...",
      });
      // Start navigation session
      const navigationData = {
        userId: "demo-user",
        hospitalId: JSON.parse(localStorage.getItem('selectedHospital') || '{}').id,
        targetDepartment: JSON.parse(localStorage.getItem('currentAssessment') || '{}').assessment?.recommendedSpecialty || 'general'
      };
      
      fetch('/api/navigation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(navigationData)
      }).then(res => res.json()).then(session => {
        localStorage.setItem('navigationSession', JSON.stringify(session));
        navigate("/indoor-navigation");
      });
    },
    onError: () => {
      toast({
        title: "Scan Failed",
        description: "Unable to scan NFC tag. Please try again.",
        variant: "destructive"
      });
      setIsScanning(false);
    }
  });

  const handleNFCScan = () => {
    setIsScanning(true);
    // Simulate NFC scan
    setTimeout(() => {
      nfcScanMutation.mutate("entrance_001");
      setIsScanning(false);
    }, 2000);
  };

  const handleQRScan = () => {
    // In a real implementation, this would open camera for QR scanning
    toast({
      title: "QR Scanner",
      description: "QR code scanning would open camera here",
    });
  };

  const handleCallHelp = () => {
    const hospital = JSON.parse(localStorage.getItem('selectedHospital') || '{}');
    if (hospital.phone) {
      window.location.href = `tel:${hospital.phone}`;
    }
  };

  const hospital = JSON.parse(localStorage.getItem('selectedHospital') || '{}');

  return (
    <div className="flex flex-col h-screen">
      <div className="medigo-gradient text-white px-6 py-4 text-center">
        <h1 className="text-xl font-semibold" data-testid="header-title">{hospital.name || 'Hospital'}</h1>
        <p className="text-blue-100">Main Entrance</p>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Hospital Entrance Photo */}
        <div className="bg-gray-100 rounded-xl overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1632833239869-a37e3a5806d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400" 
            alt="Modern hospital entrance with glass facade and signage" 
            className="w-full h-48 object-cover" 
          />
        </div>

        {/* NFC Scan Interface */}
        <div className="text-center space-y-4">
          <div className="w-24 h-24 medigo-gradient rounded-full flex items-center justify-center mx-auto shadow-lg">
            <Smartphone className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Tap to Start Indoor Navigation</h2>
          <p className="text-gray-600 text-lg">Look for the MediGo NFC tag near the entrance</p>
        </div>

        {/* NFC Instructions */}
        <Card className="bg-medigo-blue-50 border border-medigo-blue-200">
          <CardContent className="p-4">
            <h3 className="font-semibold text-medigo-blue-900 mb-3">How to scan:</h3>
            <div className="space-y-3 text-sm text-medigo-blue-800">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-medigo-blue-500 rounded-full flex items-center justify-center text-white text-xs">1</div>
                <p>Enable NFC on your phone</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-medigo-blue-500 rounded-full flex items-center justify-center text-white text-xs">2</div>
                <p>Hold phone close to the blue MediGo tag</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-medigo-blue-500 rounded-full flex items-center justify-center text-white text-xs">3</div>
                <p>Wait for the confirmation sound</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alternative QR Option */}
        <div className="text-center">
          <p className="text-gray-600 mb-3">Don't have NFC? No problem!</p>
          <Button 
            onClick={handleQRScan}
            variant="outline"
            className="border-2 border-medigo-blue-500 text-medigo-blue-500 px-6 py-3 font-semibold hover:bg-medigo-blue-50"
            data-testid="button-qr-scan"
          >
            <Camera className="w-5 h-5 mr-2" />
            Scan QR Code Instead
          </Button>
        </div>

        {/* Emergency Contact */}
        <Card className="bg-red-50 border border-red-200 text-center">
          <CardContent className="p-4">
            <h3 className="font-semibold text-red-900 mb-2">Need Help?</h3>
            <p className="text-red-700 text-sm mb-3">Can't find the entrance or having trouble?</p>
            <Button 
              onClick={handleCallHelp}
              className="bg-red-500 text-white px-6 py-3 font-semibold hover:bg-red-600"
              data-testid="button-call-help"
            >
              <Phone className="w-5 h-5 mr-2" />
              Call Hospital Reception
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Mock NFC Scan Button */}
      <div className="p-6 border-t border-gray-200">
        <Button 
          onClick={handleNFCScan}
          disabled={isScanning || nfcScanMutation.isPending}
          className="w-full button-large medigo-gradient text-white"
          data-testid="button-nfc-scan"
        >
          <Smartphone className="w-5 h-5 mr-2" />
          {isScanning || nfcScanMutation.isPending ? "Scanning..." : "Simulate NFC Scan"}
        </Button>
      </div>
    </div>
  );
}
