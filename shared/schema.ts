import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const volunteers = pgTable("volunteers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  volunteerId: text("volunteer_id").notNull().unique(),
  accessCode: text("access_code").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("volunteer"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  volunteerId: varchar("volunteer_id").notNull().references(() => volunteers.id),
  
  // Personal Information
  fullName: text("full_name").notNull(),
  age: integer("age"),
  gender: text("gender"),
  idNumber: text("id_number"),
  origin: text("origin"),
  
  // Current Situation
  currentLocation: text("current_location"),
  homelessDuration: text("homeless_duration"),
  primarySubstance: text("primary_substance"),
  
  // Family & Background
  hasFamily: text("has_family"),
  familyContacts: text("family_contacts"),
  familyRelationship: text("family_relationship"),
  education: text("education"),
  
  // Physical Description
  physicalDescription: text("physical_description"),
  identifyingMarks: text("identifying_marks"),
  clothing: text("clothing"),
  photoPath: text("photo_path"),
  
  // POPI Act Compliance
  consentPersonalInfo: boolean("consent_personal_info").notNull(),
  consentPhoto: boolean("consent_photo").default(false),
  consentContact: boolean("consent_contact").default(false),
  consentMethod: text("consent_method").notNull(),
  
  // Additional
  additionalNotes: text("additional_notes"),
  
  // Metadata
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  syncedAt: timestamp("synced_at"),
  offlineId: text("offline_id"),
});

export const volunteersRelations = relations(volunteers, ({ many }) => ({
  clients: many(clients),
}));

export const clientsRelations = relations(clients, ({ one }) => ({
  volunteer: one(volunteers, {
    fields: [clients.volunteerId],
    references: [volunteers.id],
  }),
}));

export const insertVolunteerSchema = createInsertSchema(volunteers).pick({
  volunteerId: true,
  accessCode: true,
  name: true,
  role: true,
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  syncedAt: true,
});

export const loginSchema = z.object({
  volunteerId: z.string().min(1, "Volunteer ID is required"),
  accessCode: z.string().min(1, "Access code is required"),
});

export type InsertVolunteer = z.infer<typeof insertVolunteerSchema>;
export type Volunteer = typeof volunteers.$inferSelect;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;
export type LoginRequest = z.infer<typeof loginSchema>;
