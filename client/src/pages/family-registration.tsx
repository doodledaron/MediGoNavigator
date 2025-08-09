import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Users, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function FamilyRegistrationPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    relationship: "",
    dateOfBirth: "",
    phone: "",
    insuranceCompany: "",
    policyNumber: "",
    medicalConditions: [] as string[]
  });

  // Get current user's family members
  const { data: familyMembers } = useQuery({
    queryKey: ['/api/family-members', 'demo-user'],
  });

  const createFamilyMemberMutation = useMutation({
    mutationFn: (memberData: any) => 
      apiRequest("POST", "/api/family-members", memberData),
    onSuccess: () => {
      toast({
        title: "Family Member Added",
        description: "Family member has been registered successfully.",
      });
      setFormData({
        name: "",
        relationship: "",
        dateOfBirth: "",
        phone: "",
        insuranceCompany: "",
        policyNumber: "",
        medicalConditions: []
      });
    },
    onError: () => {
      toast({
        title: "Registration Failed",
        description: "Failed to register family member. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMedicalConditionChange = (condition: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      medicalConditions: checked
        ? [...prev.medicalConditions, condition]
        : prev.medicalConditions.filter(c => c !== condition)
    }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.relationship) {
      toast({
        title: "Missing Information",
        description: "Please fill in the name and relationship",
        variant: "destructive"
      });
      return;
    }

    createFamilyMemberMutation.mutate({
      userId: "demo-user",
      ...formData
    });
  };

  const handleRegisterForMember = (memberId: string) => {
    // Navigate to symptom checker for this family member
    localStorage.setItem('registrationFor', memberId);
    navigate("/symptom-checker");
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center">
        <button onClick={() => navigate("/dashboard")} className="mr-4" data-testid="button-back">
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </button>
        <h1 className="text-xl font-semibold flex-1" data-testid="header-title">Family Registration</h1>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Existing Family Members */}
        {familyMembers && familyMembers.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Family Members</h2>
            <div className="space-y-3">
              {familyMembers.map((member: any) => (
                <Card key={member.id} className="bg-white border border-gray-200">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-medigo-blue-100 rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-medigo-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{member.name}</h3>
                          <p className="text-gray-600 text-sm capitalize">{member.relationship}</p>
                          {member.medicalConditions && member.medicalConditions.length > 0 && (
                            <p className="text-orange-600 text-xs">
                              {member.medicalConditions.join(', ')}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        onClick={() => handleRegisterForMember(member.id)}
                        className="bg-medigo-blue-500 text-white px-4 py-2 hover:bg-medigo-blue-600"
                        data-testid={`button-register-${member.id}`}
                      >
                        Register
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Add New Family Member */}
        <div>
          <h2 className="text-xl font-semibold mb-2">Add New Family Member</h2>
          <p className="text-gray-600 mb-6">Register a family member for medical appointments</p>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Full Name</Label>
            <Input 
              type="text" 
              placeholder="Enter family member's name" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              data-testid="input-member-name"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Relationship</Label>
            <Select value={formData.relationship} onValueChange={(value) => handleInputChange('relationship', value)}>
              <SelectTrigger className="w-full px-4 py-3 text-lg elder-friendly" data-testid="select-relationship">
                <SelectValue placeholder="Select relationship" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="spouse">Spouse</SelectItem>
                <SelectItem value="child">Child</SelectItem>
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="sibling">Sibling</SelectItem>
                <SelectItem value="grandparent">Grandparent</SelectItem>
                <SelectItem value="grandchild">Grandchild</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</Label>
            <Input 
              type="date" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.dateOfBirth}
              onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
              data-testid="input-member-dob"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Phone Number (Optional)</Label>
            <Input 
              type="tel" 
              placeholder="+65 9xxx xxxx" 
              className="w-full px-4 py-3 text-lg elder-friendly"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              data-testid="input-member-phone"
            />
          </div>

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Insurance Company (Optional)</Label>
            <Select value={formData.insuranceCompany} onValueChange={(value) => handleInputChange('insuranceCompany', value)}>
              <SelectTrigger className="w-full px-4 py-3 text-lg elder-friendly" data-testid="select-member-insurance">
                <SelectValue placeholder="Select insurance company" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">None</SelectItem>
                <SelectItem value="great-eastern">Great Eastern</SelectItem>
                <SelectItem value="aia">AIA Singapore</SelectItem>
                <SelectItem value="prudential">Prudential</SelectItem>
                <SelectItem value="ntuc-income">NTUC Income</SelectItem>
                <SelectItem value="aviva">Aviva</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.insuranceCompany && (
            <div>
              <Label className="block text-sm font-medium text-gray-700 mb-2">Policy Number</Label>
              <Input 
                type="text" 
                placeholder="Enter policy number" 
                className="w-full px-4 py-3 text-lg elder-friendly"
                value={formData.policyNumber}
                onChange={(e) => handleInputChange('policyNumber', e.target.value)}
                data-testid="input-member-policy"
              />
            </div>
          )}

          <div>
            <Label className="block text-sm font-medium text-gray-700 mb-2">Known Medical Conditions</Label>
            <div className="space-y-3">
              {['diabetes', 'hypertension', 'heart-disease', 'asthma', 'allergies'].map((condition) => (
                <label key={condition} className="flex items-center space-x-3 p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
                  <Checkbox 
                    checked={formData.medicalConditions.includes(condition)}
                    onCheckedChange={(checked) => handleMedicalConditionChange(condition, !!checked)}
                    data-testid={`checkbox-condition-${condition}`}
                  />
                  <span className="font-medium capitalize">{condition.replace('-', ' ')}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 border-t border-gray-200">
        <Button 
          onClick={handleSubmit}
          disabled={createFamilyMemberMutation.isPending}
          className="w-full button-large bg-green-500 text-white hover:bg-green-600"
          data-testid="button-add-member"
        >
          <Plus className="w-5 h-5 mr-2" />
          {createFamilyMemberMutation.isPending ? "Adding..." : "Add Family Member"}
        </Button>
      </div>
    </div>
  );
}
