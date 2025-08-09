import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertFamilyMemberSchema, insertSymptomAssessmentSchema, insertQueueEntrySchema, insertNavigationSessionSchema } from "@shared/schema";
import { z } from "zod";
import multer from 'multer';

// Configure multer for file uploads
const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // User Management
  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data", error: error.message });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Error fetching user", error: error.message });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const updates = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data", error: error.message });
    }
  });

  // Document Upload
  app.post("/api/upload/ic/:userId", upload.single('ic'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // In a real implementation, you would:
      // 1. Process the IC image with OCR
      // 2. Extract name, IC number, etc.
      // 3. Store the file securely
      
      const mockExtractedData = {
        name: "Tan Wei Ming",
        icNumber: "S1234567A",
        address: "123 Main Street, Singapore 123456"
      };
      
      res.json({ 
        message: "IC processed successfully",
        extractedData: mockExtractedData,
        fileUrl: `/uploads/${req.file.filename}`
      });
    } catch (error) {
      res.status(500).json({ message: "Error processing IC", error: error.message });
    }
  });

  app.post("/api/upload/insurance/:userId", upload.single('insurance'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // Mock insurance processing
      const mockInsuranceData = {
        company: "Great Eastern",
        policyNumber: "GE123456789",
        coverageType: "premium",
        coverage: ["public_hospitals", "private_hospitals", "specialists"]
      };
      
      res.json({ 
        message: "Insurance document processed successfully",
        extractedData: mockInsuranceData,
        fileUrl: `/uploads/${req.file.filename}`
      });
    } catch (error) {
      res.status(500).json({ message: "Error processing insurance document", error: error.message });
    }
  });

  // Family Members
  app.get("/api/family-members/:userId", async (req, res) => {
    try {
      const familyMembers = await storage.getFamilyMembers(req.params.userId);
      res.json(familyMembers);
    } catch (error) {
      res.status(500).json({ message: "Error fetching family members", error: error.message });
    }
  });

  app.post("/api/family-members", async (req, res) => {
    try {
      const familyMemberData = insertFamilyMemberSchema.parse(req.body);
      const familyMember = await storage.createFamilyMember(familyMemberData);
      res.json(familyMember);
    } catch (error) {
      res.status(400).json({ message: "Invalid family member data", error: error.message });
    }
  });

  // Symptom Assessment
  app.post("/api/symptom-assessment", async (req, res) => {
    try {
      // More flexible validation - only require essential fields
      const { symptoms, userId, familyMemberId } = req.body;
      
      if (!symptoms || typeof symptoms !== 'string') {
        return res.status(400).json({ message: "Symptoms are required" });
      }
      
      // AI-powered symptom analysis (simplified)
      const symptomAnalysis = analyzeSymptoms(symptoms);
      
      const assessmentData = {
        symptoms,
        userId: userId || null,
        familyMemberId: familyMemberId || null,
        urgencyLevel: symptomAnalysis.urgency,
        recommendedSpecialty: symptomAnalysis.specialty,
        painLevel: req.body.painLevel || null,
        symptomDuration: req.body.symptomDuration || null,
        symptomProgression: req.body.symptomProgression || null,
        additionalQuestions: req.body.additionalQuestions || {}
      };
      
      const assessment = await storage.createSymptomAssessment(assessmentData);
      
      res.json({ assessment, analysis: symptomAnalysis });
    } catch (error) {
      console.error("Symptom assessment error:", error);
      res.status(400).json({ message: "Invalid assessment data", error: error.message });
    }
  });

  app.get("/api/symptom-assessment/:id", async (req, res) => {
    try {
      const assessment = await storage.getSymptomAssessment(req.params.id);
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      res.status(500).json({ message: "Error fetching assessment", error: error.message });
    }
  });

  // Hospitals & Doctors
  app.get("/api/hospitals", async (req, res) => {
    try {
      const { specialty } = req.query;
      let hospitals;
      
      if (specialty && typeof specialty === 'string') {
        hospitals = await storage.getHospitalsBySpecialty(specialty);
      } else {
        hospitals = await storage.getHospitals();
      }
      
      // Add distance calculation (mock implementation)
      const hospitalsWithDistance = hospitals.map(hospital => ({
        ...hospital,
        distance: calculateDistance(hospital),
        estimatedTravelTime: Math.floor(Math.random() * 30) + 10 // 10-40 min
      }));
      
      res.json(hospitalsWithDistance);
    } catch (error) {
      res.status(500).json({ message: "Error fetching hospitals", error: error.message });
    }
  });

  app.get("/api/hospitals/:hospitalId/doctors", async (req, res) => {
    try {
      const { specialty } = req.query;
      if (!specialty || typeof specialty !== 'string') {
        return res.status(400).json({ message: "Specialty is required" });
      }
      
      const doctors = await storage.getDoctorsByHospitalAndSpecialty(req.params.hospitalId, specialty);
      res.json(doctors);
    } catch (error) {
      res.status(500).json({ message: "Error fetching doctors", error: error.message });
    }
  });

  // Queue Management
  app.post("/api/queue", async (req, res) => {
    try {
      const queueData = insertQueueEntrySchema.parse(req.body);
      
      // Get current queue for the doctor
      const currentQueue = await storage.getQueueByHospitalAndDoctor(
        queueData.hospitalId, 
        queueData.doctorId
      );
      
      const queuePosition = currentQueue.length + 1;
      const estimatedWaitTime = queuePosition * 15; // 15 min per patient
      
      const queueEntry = await storage.createQueueEntry({
        ...queueData,
        queuePosition,
        estimatedWaitTime
      });
      
      res.json(queueEntry);
    } catch (error) {
      res.status(400).json({ message: "Invalid queue data", error: error.message });
    }
  });

  app.get("/api/queue/:id", async (req, res) => {
    try {
      const queueEntry = await storage.getQueueEntry(req.params.id);
      if (!queueEntry) {
        return res.status(404).json({ message: "Queue entry not found" });
      }
      
      // Get current queue status
      const currentQueue = await storage.getQueueByHospitalAndDoctor(
        queueEntry.hospitalId, 
        queueEntry.doctorId
      );
      
      const doctor = await storage.getDoctor(queueEntry.doctorId);
      
      res.json({
        ...queueEntry,
        doctor,
        currentQueueLength: currentQueue.length,
        queueStatus: currentQueue.slice(0, 5) // Show first 5 in queue
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching queue status", error: error.message });
    }
  });

  app.patch("/api/queue/:id", async (req, res) => {
    try {
      const updates = insertQueueEntrySchema.partial().parse(req.body);
      const queueEntry = await storage.updateQueueEntry(req.params.id, updates);
      if (!queueEntry) {
        return res.status(404).json({ message: "Queue entry not found" });
      }
      res.json(queueEntry);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data", error: error.message });
    }
  });

  // Navigation
  app.post("/api/navigation", async (req, res) => {
    try {
      const sessionData = insertNavigationSessionSchema.parse(req.body);
      
      // Generate navigation steps based on target department
      const navigationSteps = generateNavigationSteps(sessionData.targetDepartment);
      
      const session = await storage.createNavigationSession({
        ...sessionData,
        navigationSteps
      });
      
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid navigation data", error: error.message });
    }
  });

  app.get("/api/navigation/:id", async (req, res) => {
    try {
      const session = await storage.getNavigationSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Navigation session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Error fetching navigation session", error: error.message });
    }
  });

  app.patch("/api/navigation/:id", async (req, res) => {
    try {
      const updates = insertNavigationSessionSchema.partial().parse(req.body);
      const session = await storage.updateNavigationSession(req.params.id, updates);
      if (!session) {
        return res.status(404).json({ message: "Navigation session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid update data", error: error.message });
    }
  });

  // NFC Simulation
  app.post("/api/nfc/scan", async (req, res) => {
    try {
      const { tagId, sessionId } = req.body;
      
      // Simulate NFC tag scanning
      const tagInfo = {
        tagId,
        location: getLocationFromTag(tagId),
        nextStep: getNextNavigationStep(tagId),
        timestamp: new Date()
      };
      
      if (sessionId) {
        // Update navigation session
        await storage.updateNavigationSession(sessionId, {
          currentCheckpoint: tagInfo.location
        });
      }
      
      res.json({
        success: true,
        tagInfo,
        message: `Successfully scanned NFC tag at ${tagInfo.location}`
      });
    } catch (error) {
      res.status(500).json({ message: "Error processing NFC scan", error: error.message });
    }
  });

  // Geolocation & Distance
  app.post("/api/location/distance", async (req, res) => {
    try {
      const { userLat, userLng, hospitalId } = req.body;
      const hospitals = await storage.getHospitals();
      const hospital = hospitals.find(h => h.id === hospitalId);
      
      if (!hospital) {
        return res.status(404).json({ message: "Hospital not found" });
      }
      
      const distance = calculateDistanceFromCoords(
        userLat, userLng,
        parseFloat(hospital.latitude), parseFloat(hospital.longitude)
      );
      
      res.json({ 
        distance: Math.round(distance * 100) / 100, // Round to 2 decimal places
        estimatedTravelTime: Math.ceil(distance * 3) // Rough estimate: 3 min per km
      });
    } catch (error) {
      res.status(500).json({ message: "Error calculating distance", error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions
function analyzeSymptoms(symptoms: string) {
  const lowerSymptoms = symptoms.toLowerCase();
  
  if (lowerSymptoms.includes('chest') || lowerSymptoms.includes('heart') || lowerSymptoms.includes('cardiac')) {
    return {
      urgency: lowerSymptoms.includes('severe') || lowerSymptoms.includes('sharp') ? 'urgent' : 'routine',
      specialty: 'cardiology',
      confidence: 0.85
    };
  }
  
  if (lowerSymptoms.includes('head') || lowerSymptoms.includes('migraine')) {
    return {
      urgency: 'routine',
      specialty: 'neurology',
      confidence: 0.75
    };
  }
  
  if (lowerSymptoms.includes('fever') || lowerSymptoms.includes('temperature')) {
    return {
      urgency: 'routine',
      specialty: 'general',
      confidence: 0.70
    };
  }
  
  return {
    urgency: 'routine',
    specialty: 'general',
    confidence: 0.60
  };
}

function calculateDistance(hospital: any): number {
  // Mock distance calculation - in real app, use user's location
  return Math.random() * 20 + 5; // 5-25 km
}

function calculateDistanceFromCoords(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function generateNavigationSteps(targetDepartment: string) {
  const commonSteps = [
    {
      id: "entrance",
      title: "Main Entrance",
      description: "Start your journey from the main entrance",
      imageUrl: "https://images.unsplash.com/photo-1632833239869-a37e3a5806d2",
      nfcTag: "entrance_001",
      completed: false
    },
    {
      id: "lifts",
      title: "Main Lifts",
      description: "Walk straight to the main lifts",
      imageUrl: "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
      nfcTag: "lifts_001",
      completed: false
    }
  ];
  
  if (targetDepartment.toLowerCase().includes('cardiology')) {
    commonSteps.push({
      id: "level3",
      title: "Level 3",
      description: "Take the lift to Level 3",
      imageUrl: "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
      nfcTag: "level3_001",
      completed: false
    });
    commonSteps.push({
      id: "cardiology",
      title: "Cardiology Department",
      description: "Turn left from the lifts to reach Cardiology",
      imageUrl: "https://images.unsplash.com/photo-1551601651-2a8555f1a136",
      nfcTag: "cardiology_001",
      completed: false
    });
  }
  
  return commonSteps;
}

function getLocationFromTag(tagId: string): string {
  const tagLocations: Record<string, string> = {
    'entrance_001': 'Main Entrance',
    'lifts_001': 'Main Lifts',
    'level3_001': 'Level 3',
    'cardiology_001': 'Cardiology Department'
  };
  return tagLocations[tagId] || 'Unknown Location';
}

function getNextNavigationStep(tagId: string): string {
  const nextSteps: Record<string, string> = {
    'entrance_001': 'Walk straight to the main lifts',
    'lifts_001': 'Take the lift to Level 3',
    'level3_001': 'Turn left to Cardiology Department',
    'cardiology_001': 'You have arrived at your destination'
  };
  return nextSteps[tagId] || 'Continue to your destination';
}
