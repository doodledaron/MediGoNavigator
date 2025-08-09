import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, MapPin, Navigation } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useGeolocation } from "../hooks/use-geolocation";

export default function LocationSetupPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { getCurrentPosition, isLoading } = useGeolocation();
  const [formData, setFormData] = useState({
    postalCode: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    accessibilityNeeds: [] as string[]
  });

  const handleLocationRequest = async () => {
    try {
      const position = await getCurrentPosition();
      toast({
        title: "Location Found",
        description: `Your location has been set: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
      });
    } catch (error) {
      toast({
        title: "Location Error",
        description: "Unable to get your location. Please enter your postal code manually.",
        variant: "destructive"
      });
    }
  };

  const handleAccessibilityChange = (need: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      accessibilityNeeds: checked
        ? [...prev.accessibilityNeeds, need]
        : prev.accessibilityNeeds.filter(n => n !== need)
    }));
  };

  const handleComplete = async () => {
    // Create user profile
    const userData = {
      name: "Uncle Tan", // This would come from previous steps
      phone: "+65 9123 4567", // This would come from previous steps
      postalCode: formData.postalCode,
      emergencyContactName: formData.emergencyContactName,
      emergencyContactPhone: formData.emergencyContactPhone,
      accessibilityNeeds: formData.accessibilityNeeds,
      hospitalPreferences: ["public"], // This would come from previous steps
      insuranceCompany: "Great Eastern" // This would come from previous steps
    };

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });

      if (response.ok) {
        const user = await response.json();
        localStorage.setItem('medigoUser', JSON.stringify(user));
        toast({
          title: "Welcome to MediGo!",
          description: "Your profile has been set up successfully.",
        });
        navigate("/dashboard");
      } else {
        throw new Error('Failed to create user');
      }
    } catch (error) {
      toast({
        title: "Setup Error",
        description: "Failed to complete setup. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/insurance-setup")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Location & Preferences</h1>
        <span className="text-sm text-gray-500">Step 3 of 3</span>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div>
          <h2 className="text-xl font-semibold mb-2">Your Location</h2>
          <p className="text-gray-600 mb-6">We'll use this to find nearby hospitals</p>
        </div>

        {/* Location Permission */}
        <Card className="bg-medigo-blue-50 border border-medigo-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-medigo-blue-500 rounded-full flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-medigo-blue-900">Enable Location Services</h3>
                <p className="text-medigo-blue-700 text-sm">For accurate hospital recommendations</p>
              </div>
            </div>
            <Button 
              onClick={handleLocationRequest}
              className="w-full mt-4 bg-medigo-blue-500 text-white py-3 hover:bg-medigo-blue-600"
              disabled={isLoading}
              data-testid="button-use-location"
            >
              <Navigation className="w-5 h-5 mr-2" />
              {isLoading ? "Getting Location..." : "Use Current Location"}
            </Button>
          </CardContent>
        </Card>

        {/* Manual Location Entry */}
        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Postal Code</Label>
            <Input 
              type="text" 
              placeholder="Enter postal code (e.g. 123456)" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.postalCode}
              onChange={(e) => setFormData(prev => ({ ...prev, postalCode: e.target.value }))}
              data-testid="input-postal-code"
            />
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Emergency Contact</h3>
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Contact Name</Label>
            <Input 
              type="text" 
              placeholder="Family member or friend" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.emergencyContactName}
              onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactName: e.target.value }))}
              data-testid="input-emergency-name"
            />
          </div>
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</Label>
            <Input 
              type="tel" 
              placeholder="+65 9xxx xxxx" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.emergencyContactPhone}
              onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
              data-testid="input-emergency-phone"
            />
          </div>
        </div>

        {/* Accessibility Options */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Accessibility Needs</h3>
          <div className="space-y-3">
            <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
              <Checkbox 
                checked={formData.accessibilityNeeds.includes("wheelchair")}
                onCheckedChange={(checked) => handleAccessibilityChange("wheelchair", !!checked)}
                data-testid="checkbox-wheelchair"
              />
              <span className="font-medium">Wheelchair access required</span>
            </label>
            <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
              <Checkbox 
                checked={formData.accessibilityNeeds.includes("voice")}
                onCheckedChange={(checked) => handleAccessibilityChange("voice", !!checked)}
                data-testid="checkbox-voice-guidance"
              />
              <span className="font-medium">Voice guidance preferred</span>
            </label>
            <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
              <Checkbox 
                checked={formData.accessibilityNeeds.includes("large-text")}
                onCheckedChange={(checked) => handleAccessibilityChange("large-text", !!checked)}
                data-testid="checkbox-large-text"
              />
              <span className="font-medium">Large text display</span>
            </label>
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-gray-200">
        <Button 
          onClick={handleComplete}
          className="w-full button-large medigo-gradient text-white"
          data-testid="button-complete-setup"
        >
          Complete Setup
        </Button>
      </div>
    </div>
  );
}
