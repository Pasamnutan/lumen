import { insertChatMessageSchema, insertMemorySchema, insertUserActionSchema } from "@shared/schema";
import { spawnSync } from "child_process";
import type { Express } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { z } from "zod";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  const DEMO_USER_ID = "demo-user-1";

  app.get("/api/user", async (_req, res) => {
    try {
      const user = await storage.getUser(DEMO_USER_ID);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.patch("/api/user", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(DEMO_USER_ID, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.get("/api/actions", async (_req, res) => {
    try {
      const actions = await storage.getAllActions();
      res.json(actions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch actions" });
    }
  });

  app.get("/api/actions/:id", async (req, res) => {
    try {
      const action = await storage.getAction(req.params.id);
      if (!action) {
        return res.status(404).json({ error: "Action not found" });
      }
      res.json(action);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch action" });
    }
  });

  app.post("/api/user-actions", async (req, res) => {
    try {
      const data = insertUserActionSchema.parse({
        ...req.body,
        userId: DEMO_USER_ID,
      });
      const userAction = await storage.createUserAction(data);
      
      const user = await storage.getUser(DEMO_USER_ID);
      if (user) {
        const action = await storage.getAction(data.actionId);
        const growthIncrease = action?.growthValue || 5;
        await storage.updateUser(DEMO_USER_ID, {
          growthLevel: Math.min(100, user.growthLevel + growthIncrease),
        });
      }
      
      res.json(userAction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create user action" });
    }
  });

  app.get("/api/user-actions", async (_req, res) => {
    try {
      const userActions = await storage.getUserActions(DEMO_USER_ID);
      res.json(userActions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user actions" });
    }
  });

  app.get("/api/memories", async (_req, res) => {
    try {
      const memories = await storage.getMemories(DEMO_USER_ID);
      res.json(memories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch memories" });
    }
  });

  app.post("/api/memories", async (req, res) => {
    try {
      const data = insertMemorySchema.parse({
        ...req.body,
        userId: DEMO_USER_ID,
      });
      const memory = await storage.createMemory(data);
      res.json(memory);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create memory" });
    }
  });

  app.patch("/api/memories/:id", async (req, res) => {
    try {
      const updates = req.body;
      const memory = await storage.updateMemory(req.params.id, updates);
      if (!memory) {
        return res.status(404).json({ error: "Memory not found" });
      }
      res.json(memory);
    } catch (error) {
      res.status(500).json({ error: "Failed to update memory" });
    }
  });

  app.delete("/api/memories/:id", async (req, res) => {
    try {
      const success = await storage.deleteMemory(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Memory not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete memory" });
    }
  });

  app.get("/api/chat", async (_req, res) => {
    try {
      const messages = await storage.getChatMessages(DEMO_USER_ID);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const userMessageData = insertChatMessageSchema.parse({
        ...req.body,
        userId: DEMO_USER_ID,
        role: "user",
      });
      const userMessage = await storage.createChatMessage(userMessageData);
      
      // Try to generate using the server-side Python Gemini helper.
      // This keeps the GEMINI_API_KEY on the server and prevents exposing it to the client.
      let assistantContent = { message: "", provenance: "" };
      try {
        assistantContent = callPythonGemini(req.body.content);
      } catch (err) {
        // Fallback to the local rule-based generator if the helper fails
        assistantContent = generateAIResponse(req.body.content);
      }
      const assistantMessageData = insertChatMessageSchema.parse({
        userId: DEMO_USER_ID,
        role: "assistant",
        content: assistantContent.message,
        provenance: assistantContent.provenance,
      });
      const assistantMessage = await storage.createChatMessage(assistantMessageData);
      
      res.json({ userMessage, assistantMessage });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.get("/api/biome-states", async (_req, res) => {
    try {
      const states = await storage.getBiomeStates(DEMO_USER_ID, 30);
      res.json(states);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch biome states" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function callPythonGemini(userInput: string): { message: string; provenance: string } {
  try {
    const scriptPath = path.join(process.cwd(), "server", "gemini_agent.py");
    const payload = JSON.stringify({ content: userInput });
    const result = spawnSync("python", [scriptPath], {
      input: payload,
      encoding: "utf-8",
      env: process.env,
      timeout: 15000,
    });

    if (result.error) {
      throw result.error;
    }

    const stdout = (result.stdout || "").toString().trim();
    if (!stdout) {
      throw new Error("No output from python gemini helper");
    }

    const parsed = JSON.parse(stdout);
    return {
      message: parsed.message || String(parsed || ""),
      provenance: parsed.provenance || "gemini",
    };
  } catch (err) {
    // Let the caller handle fallback; rethrow minimal error to let route catch it
    throw err;
  }
}

function generateAIResponse(userInput: string): { message: string; provenance: string } {
  const lowerInput = userInput.toLowerCase();
  
  if (lowerInput.includes("mood") || lowerInput.includes("feeling")) {
    return {
      message: "I notice you've been consistent with your morning breathing exercises. That's wonderful! Would you like to explore a new micro-action to complement your routine?",
      provenance: "Based on: 5-day streak of morning activities",
    };
  }
  
  if (lowerInput.includes("calm") || lowerInput.includes("stress") || lowerInput.includes("anxious")) {
    return {
      message: "When feeling stressed, I recommend the Box Breathing exercise. It's quick, effective, and can be done anywhere. Would you like me to guide you through it?",
      provenance: "Based on: stress reduction patterns in your history",
    };
  }
  
  if (lowerInput.includes("pattern") || lowerInput.includes("insight")) {
    return {
      message: "I've noticed that your mood improves significantly on days when you complete 3 or more micro-actions. Your nature walks seem particularly effective at boosting your well-being.",
      provenance: "Based on: correlation analysis of mood and activities",
    };
  }
  
  if (lowerInput.includes("goal")) {
    return {
      message: "Setting small, achievable goals is key to sustainable growth. What if you aimed to complete one mindful micro-action each morning this week? I'll check in with you daily.",
      provenance: "Based on: your current consistency patterns",
    };
  }
  
  return {
    message: "I'm here to support your wellness journey. Whether you're looking to reduce stress, improve mood, or build healthy habits, I can suggest personalized micro-actions and track your progress. What would you like to explore today?",
    provenance: "General wellness guidance",
  };
}
