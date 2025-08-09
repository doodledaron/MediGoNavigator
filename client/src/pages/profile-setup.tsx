import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, CreditCard, Camera } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function ProfileSetupPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    dateOfBirth: "",
    phone: "",
    address: ""
  });

  const uploadIcMutation = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('ic', file);
      return fetch('/api/upload/ic/temp-user-id', {
        method: 'POST',
        body: formData
      }).then(res => res.json());
    },
    onSuccess: (data) => {
      toast({
        title: "IC Processed Successfully",
        description: "Your information has been extracted automatically",
      });
      // Auto-fill form with extracted data
      setFormData(prev => ({
        ...prev,
        name: data.extractedData.name || prev.name,
        address: data.extractedData.address || prev.address
      }));
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process IC document",
        variant: "destructive"
      });
    }
  });

  const handleIcUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadIcMutation.mutate(file);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleContinue = () => {
    if (!formData.name || !formData.phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name and phone number",
        variant: "destructive"
      });
      return;
    }
    navigate("/insurance-setup");
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Profile Setup</h1>
        <span className="text-sm text-gray-500">Step 1 of 3</span>
      </div>

      {/* Profile Form */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div>
          <h2 className="text-xl font-semibold mb-2">Personal Information</h2>
          <p className="text-gray-600 mb-6">Help us serve you better with your details</p>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Full Name</Label>
            <Input 
              type="text" 
              placeholder="Enter your full name" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              data-testid="input-full-name"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</Label>
            <Input 
              type="date" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.dateOfBirth}
              onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
              data-testid="input-date-of-birth"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</Label>
            <Input 
              type="tel" 
              placeholder="+65 9xxx xxxx" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              data-testid="input-phone"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Address</Label>
            <Textarea 
              placeholder="Enter your home address" 
              rows={3}
              className="w-full px-4 py-3 text-lg elder-friendly resize-none"
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              data-testid="textarea-address"
            />
          </div>

          {/* IC Upload Section */}
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Upload IC/Identity Card</h3>
              <p className="text-gray-600 mb-4">We'll automatically extract your information</p>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleIcUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  data-testid="input-ic-upload"
                />
                <Button 
                  className="bg-medigo-blue-500 text-white px-6 py-3 hover:bg-medigo-blue-600"
                  disabled={uploadIcMutation.isPending}
                >
                  <Camera className="w-5 h-5 mr-2" />
                  {uploadIcMutation.isPending ? "Processing..." : "Scan IC"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Continue Button */}
      <div className="p-6 border-t border-gray-200">
        <Button 
          onClick={handleContinue}
          className="w-full button-large medigo-gradient text-white"
          data-testid="button-continue"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
