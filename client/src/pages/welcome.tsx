import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle, Mic, MapPin, Clock, Globe } from "lucide-react";
import { useLocation } from "wouter";

export default function WelcomePage() {
  const [, navigate] = useLocation();
  const [language, setLanguage] = useState("en");

  const toggleLanguage = () => {
    setLanguage(prev => prev === "en" ? "zh" : "en");
  };

  const text = {
    en: {
      title: "MediGo",
      subtitle: "Healthcare Assistant",
      symptomChecker: "Symptom Checker",
      hospitalFinder: "Hospital Finder", 
      navigation: "Smart Navigation",
      getStarted: "Get Started",
      existingUser: "Existing User"
    },
    zh: {
      title: "医疗通",
      subtitle: "医疗助手",
      symptomChecker: "症状检查",
      hospitalFinder: "医院查找",
      navigation: "智能导航", 
      getStarted: "开始使用",
      existingUser: "已有账户"
    }
  };

  const t = text[language as keyof typeof text];

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Language Toggle */}
      <div className="absolute top-4 right-4 z-10">
        <Button
          onClick={toggleLanguage}
          variant="ghost"
          size="sm"
          className="bg-white/90 backdrop-blur-sm"
          data-testid="button-language-toggle"
        >
          <Globe className="w-4 h-4 mr-1" />
          {language === "en" ? "中文" : "EN"}
        </Button>
      </div>

      {/* Header */}
      <div className="medigo-gradient text-white px-6 pt-16 pb-12 text-center">
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
          <PlusCircle className="w-10 h-10 text-medigo-blue-500" />
        </div>
        <h1 className="text-3xl font-bold mb-2" data-testid="welcome-title">{t.title}</h1>
        <p className="text-blue-100 text-lg" data-testid="welcome-subtitle">{t.subtitle}</p>
      </div>

      {/* Feature Cards */}
      <div className="flex-1 p-6">
        <div className="grid grid-cols-1 gap-6 mt-8 mb-12">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <div className="w-16 h-16 bg-medigo-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mic className="w-8 h-8 text-medigo-blue-500" />
            </div>
            <h3 className="font-bold text-xl text-gray-900">{t.symptomChecker}</h3>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <div className="w-16 h-16 bg-medigo-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-8 h-8 text-medigo-pink-500" />
            </div>
            <h3 className="font-bold text-xl text-gray-900">{t.hospitalFinder}</h3>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="font-bold text-xl text-gray-900">{t.navigation}</h3>
          </div>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={() => navigate("/profile-setup")} 
            className="w-full button-large medigo-gradient hover:opacity-90 text-white text-lg py-4"
            data-testid="button-get-started"
          >
            {t.getStarted}
          </Button>
          <Button 
            onClick={() => navigate("/dashboard")} 
            variant="outline" 
            className="w-full button-large border-2 border-medigo-blue-500 text-medigo-blue-500 hover:bg-medigo-blue-50 text-lg py-4"
            data-testid="button-login"
          >
            {t.existingUser}
          </Button>
        </div>
      </div>
    </div>
  );
}
