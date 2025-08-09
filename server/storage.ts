import {
  type User, type InsertUser, type FamilyMember, type InsertFamilyMember,
  type SymptomAssessment, type InsertSymptomAssessment,
  type Hospital, type InsertHospital, type Doctor, type InsertDoctor,
  type QueueEntry, type InsertQueueEntry, type NavigationSession, type InsertNavigationSession
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;

  // Family Members
  getFamilyMembers(userId: string): Promise<FamilyMember[]>;
  createFamilyMember(familyMember: InsertFamilyMember): Promise<FamilyMember>;

  // Symptom Assessments
  createSymptomAssessment(assessment: InsertSymptomAssessment): Promise<SymptomAssessment>;
  getSymptomAssessment(id: string): Promise<SymptomAssessment | undefined>;

  // Hospitals & Doctors
  getHospitals(): Promise<Hospital[]>;
  getHospitalsBySpecialty(specialty: string): Promise<Hospital[]>;
  getDoctorsByHospitalAndSpecialty(hospitalId: string, specialty: string): Promise<Doctor[]>;
  getDoctor(id: string): Promise<Doctor | undefined>;

  // Queue Management
  createQueueEntry(entry: InsertQueueEntry): Promise<QueueEntry>;
  getQueueEntry(id: string): Promise<QueueEntry | undefined>;
  getQueueByHospitalAndDoctor(hospitalId: string, doctorId: string): Promise<QueueEntry[]>;
  updateQueueEntry(id: string, updates: Partial<InsertQueueEntry>): Promise<QueueEntry | undefined>;

  // Navigation
  createNavigationSession(session: InsertNavigationSession): Promise<NavigationSession>;
  getNavigationSession(id: string): Promise<NavigationSession | undefined>;
  updateNavigationSession(id: string, updates: Partial<InsertNavigationSession>): Promise<NavigationSession | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private familyMembers: Map<string, FamilyMember> = new Map();
  private symptomAssessments: Map<string, SymptomAssessment> = new Map();
  private hospitals: Map<string, Hospital> = new Map();
  private doctors: Map<string, Doctor> = new Map();
  private queueEntries: Map<string, QueueEntry> = new Map();
  private navigationSessions: Map<string, NavigationSession> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed hospitals
    const sgh: Hospital = {
      id: randomUUID(),
      name: "Singapore General Hospital",
      address: "Outram Road, Singapore 169608",
      phone: "+65 6222 3322",
      type: "public",
      specialties: ["cardiology", "orthopedic", "neurology", "general"],
      latitude: "1.2788",
      longitude: "103.8355",
      nfcEnabled: true,
      averageWaitTime: 25,
    };

    const nhc: Hospital = {
      id: randomUUID(),
      name: "National Heart Centre",
      address: "5 Hospital Dr, Singapore 169609",
      phone: "+65 6704 2000",
      type: "public",
      specialties: ["cardiology", "cardiac_surgery"],
      latitude: "1.2794",
      longitude: "103.8356",
      nfcEnabled: true,
      averageWaitTime: 45,
    };

    const meh: Hospital = {
      id: randomUUID(),
      name: "Mount Elizabeth Hospital",
      address: "3 Mount Elizabeth, Singapore 228510",
      phone: "+65 6737 2666",
      type: "private",
      specialties: ["cardiology", "orthopedic", "neurology", "oncology"],
      latitude: "1.3048",
      longitude: "103.8357",
      nfcEnabled: true,
      averageWaitTime: 15,
    };

    this.hospitals.set(sgh.id, sgh);
    this.hospitals.set(nhc.id, nhc);
    this.hospitals.set(meh.id, meh);

    // Seed doctors
    const drLim: Doctor = {
      id: randomUUID(),
      hospitalId: sgh.id,
      name: "Dr. Sarah Lim",
      specialty: "cardiology",
      rating: "4.9",
      currentPatients: 5,
      maxPatients: 20,
      isAvailable: true,
    };

    const drTan: Doctor = {
      id: randomUUID(),
      hospitalId: nhc.id,
      name: "Dr. Michael Tan",
      specialty: "cardiology",
      rating: "4.7",
      currentPatients: 12,
      maxPatients: 20,
      isAvailable: true,
    };

    this.doctors.set(drLim.id, drLim);
    this.doctors.set(drTan.id, drTan);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
      hospitalPreferences: insertUser.hospitalPreferences as string[] || [],
      accessibilityNeeds: insertUser.accessibilityNeeds as string[] || []
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getFamilyMembers(userId: string): Promise<FamilyMember[]> {
    return Array.from(this.familyMembers.values()).filter(
      member => member.userId === userId
    );
  }

  async createFamilyMember(insertFamilyMember: InsertFamilyMember): Promise<FamilyMember> {
    const id = randomUUID();
    const familyMember: FamilyMember = {
      ...insertFamilyMember,
      id,
      createdAt: new Date(),
      medicalConditions: insertFamilyMember.medicalConditions as string[] || []
    };
    this.familyMembers.set(id, familyMember);
    return familyMember;
  }

  async createSymptomAssessment(insertAssessment: InsertSymptomAssessment): Promise<SymptomAssessment> {
    const id = randomUUID();
    const assessment: SymptomAssessment = {
      ...insertAssessment,
      id,
      createdAt: new Date(),
      additionalQuestions: insertAssessment.additionalQuestions || {}
    };
    this.symptomAssessments.set(id, assessment);
    return assessment;
  }

  async getSymptomAssessment(id: string): Promise<SymptomAssessment | undefined> {
    return this.symptomAssessments.get(id);
  }

  async getHospitals(): Promise<Hospital[]> {
    return Array.from(this.hospitals.values());
  }

  async getHospitalsBySpecialty(specialty: string): Promise<Hospital[]> {
    return Array.from(this.hospitals.values()).filter(
      hospital => hospital.specialties?.includes(specialty)
    );
  }

  async getDoctorsByHospitalAndSpecialty(hospitalId: string, specialty: string): Promise<Doctor[]> {
    return Array.from(this.doctors.values()).filter(
      doctor => doctor.hospitalId === hospitalId && doctor.specialty === specialty
    );
  }

  async getDoctor(id: string): Promise<Doctor | undefined> {
    return this.doctors.get(id);
  }

  async createQueueEntry(insertEntry: InsertQueueEntry): Promise<QueueEntry> {
    const id = randomUUID();
    const entry: QueueEntry = {
      ...insertEntry,
      id,
      createdAt: new Date()
    };
    this.queueEntries.set(id, entry);
    return entry;
  }

  async getQueueEntry(id: string): Promise<QueueEntry | undefined> {
    return this.queueEntries.get(id);
  }

  async getQueueByHospitalAndDoctor(hospitalId: string, doctorId: string): Promise<QueueEntry[]> {
    return Array.from(this.queueEntries.values()).filter(
      entry => entry.hospitalId === hospitalId && entry.doctorId === doctorId && entry.status === "waiting"
    );
  }

  async updateQueueEntry(id: string, updates: Partial<InsertQueueEntry>): Promise<QueueEntry | undefined> {
    const entry = this.queueEntries.get(id);
    if (!entry) return undefined;
    
    const updatedEntry = { ...entry, ...updates };
    this.queueEntries.set(id, updatedEntry);
    return updatedEntry;
  }

  async createNavigationSession(insertSession: InsertNavigationSession): Promise<NavigationSession> {
    const id = randomUUID();
    const session: NavigationSession = {
      ...insertSession,
      id,
      createdAt: new Date(),
      navigationSteps: insertSession.navigationSteps as any[] || []
    };
    this.navigationSessions.set(id, session);
    return session;
  }

  async getNavigationSession(id: string): Promise<NavigationSession | undefined> {
    return this.navigationSessions.get(id);
  }

  async updateNavigationSession(id: string, updates: Partial<InsertNavigationSession>): Promise<NavigationSession | undefined> {
    const session = this.navigationSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.navigationSessions.set(id, updatedSession);
    return updatedSession;
  }
}

export const storage = new MemStorage();
