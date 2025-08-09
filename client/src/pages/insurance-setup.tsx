import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, FileText, Upload } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";

export default function InsuranceSetupPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    insuranceCompany: "",
    policyNumber: "",
    coverageType: "",
    hospitalPreferences: [] as string[]
  });

  const uploadInsuranceMutation = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('insurance', file);
      return fetch('/api/upload/insurance/temp-user-id', {
        method: 'POST',
        body: formData
      }).then(res => res.json());
    },
    onSuccess: (data) => {
      toast({
        title: "Insurance Document Processed",
        description: "Your coverage details have been extracted",
      });
      // Auto-fill form with extracted data
      setFormData(prev => ({
        ...prev,
        insuranceCompany: data.extractedData.company || prev.insuranceCompany,
        policyNumber: data.extractedData.policyNumber || prev.policyNumber,
        coverageType: data.extractedData.coverageType || prev.coverageType
      }));
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process insurance document",
        variant: "destructive"
      });
    }
  });

  const handleInsuranceUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadInsuranceMutation.mutate(file);
    }
  };

  const handleHospitalPreferenceChange = (preference: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      hospitalPreferences: checked
        ? [...prev.hospitalPreferences, preference]
        : prev.hospitalPreferences.filter(p => p !== preference)
    }));
  };

  const handleContinue = () => {
    navigate("/location-setup");
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/profile-setup")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Insurance Details</h1>
        <span className="text-sm text-gray-500">Step 2 of 3</span>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div>
          <h2 className="text-xl font-semibold mb-2">Insurance Information</h2>
          <p className="text-gray-600 mb-6">Upload your insurance documents for automatic processing</p>
        </div>

        {/* Insurance Card Upload */}
        <Card className="border-2 border-dashed border-medigo-blue-300 bg-medigo-blue-50">
          <CardContent className="p-6 text-center">
            <div className="w-24 h-16 bg-white border border-gray-300 rounded-lg mx-auto mb-4 flex items-center justify-center">
              <FileText className="w-8 h-8 text-medigo-blue-500" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Upload Insurance Policy</h3>
            <p className="text-gray-600 mb-4">We'll extract coverage details automatically</p>
            <div className="relative">
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleInsuranceUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                data-testid="input-insurance-upload"
              />
              <Button 
                className="bg-medigo-blue-500 text-white px-6 py-3 hover:bg-medigo-blue-600"
                disabled={uploadInsuranceMutation.isPending}
              >
                <Upload className="w-5 h-5 mr-2" />
                {uploadInsuranceMutation.isPending ? "Processing..." : "Upload Document"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Manual Insurance Details */}
        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Insurance Company</Label>
            <Select value={formData.insuranceCompany} onValueChange={(value) => setFormData(prev => ({ ...prev, insuranceCompany: value }))}>
              <SelectTrigger className="w-full px-4 py-3 text-lg elder-friendly" data-testid="select-insurance-company">
                <SelectValue placeholder="Select insurance company" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="great-eastern">Great Eastern</SelectItem>
                <SelectItem value="aia">AIA Singapore</SelectItem>
                <SelectItem value="prudential">Prudential</SelectItem>
                <SelectItem value="ntuc-income">NTUC Income</SelectItem>
                <SelectItem value="aviva">Aviva</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Policy Number</Label>
            <Input 
              type="text" 
              placeholder="Enter policy number" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.policyNumber}
              onChange={(e) => setFormData(prev => ({ ...prev, policyNumber: e.target.value }))}
              data-testid="input-policy-number"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Coverage Type</Label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
                <input 
                  type="radio" 
                  name="coverage" 
                  value="basic" 
                  className="w-5 h-5 text-medigo-blue-500"
                  checked={formData.coverageType === "basic"}
                  onChange={(e) => setFormData(prev => ({ ...prev, coverageType: e.target.value }))}
                  data-testid="radio-coverage-basic"
                />
                <span className="font-medium">Basic</span>
              </label>
              <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
                <input 
                  type="radio" 
                  name="coverage" 
                  value="premium" 
                  className="w-5 h-5 text-medigo-blue-500"
                  checked={formData.coverageType === "premium"}
                  onChange={(e) => setFormData(prev => ({ ...prev, coverageType: e.target.value }))}
                  data-testid="radio-coverage-premium"
                />
                <span className="font-medium">Premium</span>
              </label>
            </div>
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Hospital Preference</Label>
            <div className="space-y-3">
              <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
                <Checkbox 
                  checked={formData.hospitalPreferences.includes("public")}
                  onCheckedChange={(checked) => handleHospitalPreferenceChange("public", !!checked)}
                  data-testid="checkbox-public-hospitals"
                />
                <span className="font-medium">Public hospitals preferred</span>
              </label>
              <label className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
                <Checkbox 
                  checked={formData.hospitalPreferences.includes("private")}
                  onCheckedChange={(checked) => handleHospitalPreferenceChange("private", !!checked)}
                  data-testid="checkbox-private-hospitals"
                />
                <span className="font-medium">Private hospitals acceptable</span>
              </label>
            </div>
          </div>
        </div>
      </div>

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
