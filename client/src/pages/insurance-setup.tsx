import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Shield } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function InsuranceSetupPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    insuranceCompany: "",
    coverageType: ""
  });

  const insuranceProviders = [
    "Great Eastern",
    "AIA",
    "Prudential", 
    "NTUC Income",
    "Aviva",
    "AXA",
    "Tokio Marine",
    "Zurich",
    "No Insurance"
  ];

  const coverageTypes = [
    "Basic",
    "Standard", 
    "Premium",
    "Corporate"
  ];

  const handleContinue = () => {
    if (!formData.insuranceCompany) {
      toast({
        title: "Missing Information",
        description: "Please select your insurance provider",
        variant: "destructive"
      });
      return;
    }
    navigate("/location-setup");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 py-4 shadow-sm">
        <div className="flex items-center">
          <Button
            onClick={() => navigate("/profile-setup")}
            variant="ghost"
            size="sm"
            className="mr-4"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">Insurance Details</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-6">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-blue-600" />
          </div>
          <p className="text-gray-600">Select your insurance provider and coverage</p>
        </div>

        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="insurance-provider">Insurance Provider</Label>
              <Select 
                value={formData.insuranceCompany} 
                onValueChange={(value) => setFormData(prev => ({...prev, insuranceCompany: value}))}
              >
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select your insurance provider" />
                </SelectTrigger>
                <SelectContent>
                  {insuranceProviders.map(provider => (
                    <SelectItem key={provider} value={provider}>{provider}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverage-type">Coverage Type</Label>
              <Select 
                value={formData.coverageType} 
                onValueChange={(value) => setFormData(prev => ({...prev, coverageType: value}))}
                disabled={!formData.insuranceCompany || formData.insuranceCompany === "No Insurance"}
              >
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select coverage type" />
                </SelectTrigger>
                <SelectContent>
                  {coverageTypes.map(type => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="p-6 bg-white border-t">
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
