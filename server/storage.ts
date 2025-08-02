import { volunteers, clients, type Volunteer, type InsertVolunteer, type Client, type InsertClient } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";
import { syncClientToGoogleSheets } from "./google-sheets";

export interface IStorage {
  // Volunteer methods
  getVolunteer(id: string): Promise<Volunteer | undefined>;
  getVolunteerByVolunteerId(volunteerId: string): Promise<Volunteer | undefined>;
  createVolunteer(volunteer: InsertVolunteer): Promise<Volunteer>;
  
  // Client methods
  getClient(id: string): Promise<Client | undefined>;
  getClientsByVolunteer(volunteerId: string): Promise<Client[]>;
  getAllClients(): Promise<Client[]>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client>;
  searchClients(query: string): Promise<Client[]>;
  getClientStats(): Promise<{
    totalRecords: number;
    thisWeek: number;
    pendingSync: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getVolunteer(id: string): Promise<Volunteer | undefined> {
    const [volunteer] = await db.select().from(volunteers).where(eq(volunteers.id, id));
    return volunteer || undefined;
  }

  async getVolunteerByVolunteerId(volunteerId: string): Promise<Volunteer | undefined> {
    const [volunteer] = await db.select().from(volunteers).where(eq(volunteers.volunteerId, volunteerId));
    return volunteer || undefined;
  }

  async createVolunteer(insertVolunteer: InsertVolunteer): Promise<Volunteer> {
    const [volunteer] = await db
      .insert(volunteers)
      .values(insertVolunteer)
      .returning();
    return volunteer;
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async getClientsByVolunteer(volunteerId: string): Promise<Client[]> {
    return await db
      .select()
      .from(clients)
      .where(eq(clients.volunteerId, volunteerId))
      .orderBy(desc(clients.createdAt));
  }

  async getAllClients(): Promise<Client[]> {
    return await db
      .select()
      .from(clients)
      .orderBy(desc(clients.createdAt));
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    // Get the volunteer's database ID from their volunteerId
    const volunteer = await this.getVolunteerByVolunteerId(insertClient.volunteerId);
    if (!volunteer) {
      throw new Error(`Volunteer ${insertClient.volunteerId} not found`);
    }

    const [client] = await db
      .insert(clients)
      .values({
        ...insertClient,
        volunteerId: volunteer.id, // Use the database ID, not the string
        updatedAt: new Date(),
        syncedAt: new Date(),
      })
      .returning();
    
    // Automatically sync to Google Sheets in background
    syncClientToGoogleSheets(client).catch(error => 
      console.error('Background Google Sheets sync failed:', error)
    );
    
    return client;
  }

  async updateClient(id: string, updateData: Partial<InsertClient>): Promise<Client> {
    const [client] = await db
      .update(clients)
      .set({
        ...updateData,
        updatedAt: new Date(),
        syncedAt: new Date(),
      })
      .where(eq(clients.id, id))
      .returning();
    return client;
  }

  async searchClients(query: string): Promise<Client[]> {
    return await db
      .select()
      .from(clients)
      .where(
        or(
          ilike(clients.fullName, `%${query}%`),
          ilike(clients.idNumber, `%${query}%`),
          ilike(clients.currentLocation, `%${query}%`)
        )
      )
      .orderBy(desc(clients.createdAt));
  }

  async getClientStats(): Promise<{
    totalRecords: number;
    thisWeek: number;
    pendingSync: number;
  }> {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [totalRecords] = await db
      .select({ count: sql<number>`count(*)` })
      .from(clients);

    const [thisWeek] = await db
      .select({ count: sql<number>`count(*)` })
      .from(clients)
      .where(sql`${clients.createdAt} >= ${weekAgo}`);

    const [pendingSync] = await db
      .select({ count: sql<number>`count(*)` })
      .from(clients)
      .where(sql`${clients.syncedAt} IS NULL OR ${clients.updatedAt} > ${clients.syncedAt}`);

    return {
      totalRecords: totalRecords?.count || 0,
      thisWeek: thisWeek?.count || 0,
      pendingSync: pendingSync?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
