import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertClientSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { syncAllClientsToGoogleSheets } from "./google-sheets";

// Configure multer for photo uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Volunteer authentication
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { volunteerId, accessCode } = loginSchema.parse(req.body);
      
      const volunteer = await storage.getVolunteerByVolunteerId(volunteerId);
      if (!volunteer || volunteer.accessCode !== accessCode) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      res.json({ 
        volunteer: {
          id: volunteer.id,
          volunteerId: volunteer.volunteerId,
          name: volunteer.name,
          role: volunteer.role
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Create new client record
  app.post("/api/clients", async (req, res) => {
    try {
      const clientData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(clientData);
      res.json(client);
    } catch (error) {
      console.error("Client creation error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  });

  // Upload client photo
  app.post("/api/clients/:id/photo", upload.single('photo'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No photo uploaded" });
      }

      const clientId = req.params.id;
      const client = await storage.getClient(clientId);
      if (!client) {
        return res.status(404).json({ message: "Client not found" });
      }

      // Create a more permanent filename
      const ext = path.extname(req.file.originalname);
      const filename = `client-${clientId}-${Date.now()}${ext}`;
      const newPath = path.join('uploads', filename);
      
      fs.renameSync(req.file.path, newPath);

      // Update client with photo path
      await storage.updateClient(clientId, { photoPath: filename });

      res.json({ photoPath: filename });
    } catch (error) {
      res.status(500).json({ message: "Failed to upload photo" });
    }
  });

  // Get all clients (for leadership dashboard)
  app.get("/api/clients", async (req, res) => {
    try {
      const clients = await storage.getAllClients();
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  // Get clients by volunteer
  app.get("/api/volunteers/:volunteerId/clients", async (req, res) => {
    try {
      const clients = await storage.getClientsByVolunteer(req.params.volunteerId);
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  // Search clients
  app.get("/api/clients/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Search query required" });
      }
      
      const clients = await storage.searchClients(query);
      res.json(clients);
    } catch (error) {
      res.status(500).json({ message: "Search failed" });
    }
  });

  // Get dashboard statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getClientStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Sync offline records
  app.post("/api/clients/sync", async (req, res) => {
    try {
      const records = req.body.records;
      if (!Array.isArray(records)) {
        return res.status(400).json({ message: "Records array required" });
      }

      const synced = [];
      for (const record of records) {
        try {
          const clientData = insertClientSchema.parse(record);
          const client = await storage.createClient(clientData);
          synced.push(client);
        } catch (error) {
          console.error("Failed to sync record:", error);
        }
      }

      res.json({ synced: synced.length, total: records.length });
    } catch (error) {
      res.status(500).json({ message: "Sync failed" });
    }
  });

  // Sync all existing data to Google Sheets
  app.post("/api/sync-to-google-sheets", async (req, res) => {
    try {
      const allClients = await storage.getAllClients();
      const syncedCount = await syncAllClientsToGoogleSheets(allClients);
      
      res.json({ 
        message: "Google Sheets sync completed",
        syncedCount,
        totalRecords: allClients.length 
      });
    } catch (error) {
      console.error("Google Sheets sync failed:", error);
      res.status(500).json({ message: "Google Sheets sync failed" });
    }
  });

  // Serve uploaded photos
  app.get("/api/photos/:filename", (req, res) => {
    const filename = req.params.filename;
    const filepath = path.join('uploads', filename);
    
    if (fs.existsSync(filepath)) {
      res.sendFile(path.resolve(filepath));
    } else {
      res.status(404).json({ message: "Photo not found" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
