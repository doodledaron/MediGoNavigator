import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  dateOfBirth: text("date_of_birth"),
  phone: text("phone").notNull(),
  address: text("address"),
  postalCode: text("postal_code"),
  emergencyContactName: text("emergency_contact_name"),
  emergencyContactPhone: text("emergency_contact_phone"),
  insuranceCompany: text("insurance_company"),
  policyNumber: text("policy_number"),
  coverageType: text("coverage_type"),
  hospitalPreferences: jsonb("hospital_preferences").$type<string[]>().default([]),
  accessibilityNeeds: jsonb("accessibility_needs").$type<string[]>().default([]),
  icDocumentUrl: text("ic_document_url"),
  insuranceDocumentUrl: text("insurance_document_url"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const familyMembers = pgTable("family_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  relationship: text("relationship").notNull(),
  dateOfBirth: text("date_of_birth"),
  phone: text("phone"),
  insuranceCompany: text("insurance_company"),
  policyNumber: text("policy_number"),
  medicalConditions: jsonb("medical_conditions").$type<string[]>().default([]),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const symptomAssessments = pgTable("symptom_assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  familyMemberId: varchar("family_member_id").references(() => familyMembers.id),
  symptoms: text("symptoms").notNull(),
  urgencyLevel: text("urgency_level").notNull(), // emergency, urgent, routine
  recommendedSpecialty: text("recommended_specialty").notNull(),
  painLevel: integer("pain_level"),
  symptomDuration: text("symptom_duration"),
  symptomProgression: text("symptom_progression"), // better, same, worse
  additionalQuestions: jsonb("additional_questions").$type<Record<string, string>>().default({}),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const hospitals = pgTable("hospitals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull(),
  type: text("type").notNull(), // public, private
  specialties: jsonb("specialties").$type<string[]>().default([]),
  latitude: text("latitude").notNull(),
  longitude: text("longitude").notNull(),
  nfcEnabled: boolean("nfc_enabled").default(true),
  averageWaitTime: integer("average_wait_time").default(30),
});

export const doctors = pgTable("doctors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hospitalId: varchar("hospital_id").references(() => hospitals.id).notNull(),
  name: text("name").notNull(),
  specialty: text("specialty").notNull(),
  rating: text("rating").default("4.5"),
  currentPatients: integer("current_patients").default(0),
  maxPatients: integer("max_patients").default(20),
  isAvailable: boolean("is_available").default(true),
});

export const queueEntries = pgTable("queue_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  familyMemberId: varchar("family_member_id").references(() => familyMembers.id),
  hospitalId: varchar("hospital_id").references(() => hospitals.id).notNull(),
  doctorId: varchar("doctor_id").references(() => doctors.id).notNull(),
  assessmentId: varchar("assessment_id").references(() => symptomAssessments.id),
  queuePosition: integer("queue_position").notNull(),
  estimatedWaitTime: integer("estimated_wait_time").notNull(),
  status: text("status").default("waiting"), // waiting, in_consultation, completed, cancelled
  notificationsEnabled: boolean("notifications_enabled").default(true),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const navigationSessions = pgTable("navigation_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  hospitalId: varchar("hospital_id").references(() => hospitals.id).notNull(),
  queueEntryId: varchar("queue_entry_id").references(() => queueEntries.id),
  currentCheckpoint: text("current_checkpoint"),
  targetDepartment: text("target_department").notNull(),
  navigationSteps: jsonb("navigation_steps").$type<Array<{
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    nfcTag: string;
    completed: boolean;
  }>>().default([]),
  isActive: boolean("is_active").default(true),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users);
export const insertFamilyMemberSchema = createInsertSchema(familyMembers);
export const insertSymptomAssessmentSchema = createInsertSchema(symptomAssessments);
export const insertHospitalSchema = createInsertSchema(hospitals);
export const insertDoctorSchema = createInsertSchema(doctors);
export const insertQueueEntrySchema = createInsertSchema(queueEntries);
export const insertNavigationSessionSchema = createInsertSchema(navigationSessions);

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type FamilyMember = typeof familyMembers.$inferSelect;
export type InsertSymptomAssessment = z.infer<typeof insertSymptomAssessmentSchema>;
export type SymptomAssessment = typeof symptomAssessments.$inferSelect;
export type InsertHospital = z.infer<typeof insertHospitalSchema>;
export type Hospital = typeof hospitals.$inferSelect;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type Doctor = typeof doctors.$inferSelect;
export type InsertQueueEntry = z.infer<typeof insertQueueEntrySchema>;
export type QueueEntry = typeof queueEntries.$inferSelect;
export type InsertNavigationSession = z.infer<typeof insertNavigationSessionSchema>;
export type NavigationSession = typeof navigationSessions.$inferSelect;
