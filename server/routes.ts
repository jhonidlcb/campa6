import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth } from "./auth";

async function seedDatabase() {
  const existingActivities = await storage.getActivities();
  if (existingActivities.length === 0) {
    await storage.createActivity({
      title: "Encuentro Republicano en Barrio Obrero",
      description: "Conversamos con los correligionarios sobre la importancia de la fiscalización municipal. ¡Unidad y compromiso!",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      imageUrl: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2070&auto=format&fit=crop"
    });
    await storage.createActivity({
      title: "Reunión de Seccional",
      description: "Planificando el trabajo territorial. La marea roja está más fuerte que nunca.",
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      imageUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2070&auto=format&fit=crop"
    });
  }

  const currentCount = await storage.getSupportersCount();
  if (currentCount === 0) {
    await storage.createSupporter({
      name: "Ramón Benítez",
      neighborhood: "Sajonia",
      phone: "0981123456",
      message: "¡Firme con la Lista!"
    });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  // Seed initial data
  await seedDatabase();

  app.post(api.supporters.create.path, async (req, res) => {
    try {
      const input = api.supporters.create.input.parse(req.body);
      const supporter = await storage.createSupporter(input);
      res.status(201).json(supporter);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path[0]?.toString(),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.supporters.count.path, async (req, res) => {
    try {
      const count = await storage.getSupportersCount();
      res.json({ count });
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // New endpoint for supporters list (Admin only)
  app.get("/api/supporters", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.isAdmin) {
      return res.status(403).send("Unauthorized");
    }
    try {
      const supportersList = await storage.getSupporters();
      res.json(supportersList);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.activities.list.path, async (req, res) => {
    try {
      const activities = await storage.getActivities();
      // Sort by date descending
      activities.sort((a, b) => b.date.getTime() - a.date.getTime());
      res.json(activities);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.activities.create.path, async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.isAdmin) {
      return res.status(403).send("Unauthorized");
    }
    try {
      // For date we need coercion if it comes as string
      const bodySchema = api.activities.create.input.extend({
        date: z.coerce.date()
      });
      const input = bodySchema.parse(req.body);
      const activity = await storage.createActivity(input);
      res.status(201).json(activity);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path[0]?.toString(),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // News endpoints
  app.get("/api/news", async (req, res) => {
    try {
      const newsList = await storage.getNews();
      res.json(newsList);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/news", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.isAdmin) {
      return res.status(403).send("Unauthorized");
    }
    try {
      const input = api.news.create.input.parse(req.body);
      const newsItem = await storage.createNews(input);
      res.status(201).json(newsItem);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path[0]?.toString(),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Proposals endpoints
  app.get("/api/proposals", async (req, res) => {
    try {
      const proposalsList = await storage.getProposals();
      res.json(proposalsList);
    } catch (err) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/proposals", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.isAdmin) {
      return res.status(403).send("Unauthorized");
    }
    try {
      const input = api.proposals.create.input.parse(req.body);
      const proposal = await storage.createProposal(input);
      res.status(201).json(proposal);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path[0]?.toString(),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
