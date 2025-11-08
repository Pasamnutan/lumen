import {
  type User,
  type InsertUser,
  type Action,
  type InsertAction,
  type UserAction,
  type InsertUserAction,
  type Memory,
  type InsertMemory,
  type ChatMessage,
  type InsertChatMessage,
  type BiomeState,
  type InsertBiomeState,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getAllActions(): Promise<Action[]>;
  getAction(id: string): Promise<Action | undefined>;
  createAction(action: InsertAction): Promise<Action>;
  
  getUserActions(userId: string): Promise<UserAction[]>;
  createUserAction(userAction: InsertUserAction): Promise<UserAction>;
  
  getMemories(userId: string): Promise<Memory[]>;
  getMemory(id: string): Promise<Memory | undefined>;
  createMemory(memory: InsertMemory): Promise<Memory>;
  updateMemory(id: string, updates: Partial<Memory>): Promise<Memory | undefined>;
  deleteMemory(id: string): Promise<boolean>;
  
  getChatMessages(userId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  
  getBiomeStates(userId: string, limit?: number): Promise<BiomeState[]>;
  createBiomeState(state: InsertBiomeState): Promise<BiomeState>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private actions: Map<string, Action>;
  private userActions: Map<string, UserAction>;
  private memories: Map<string, Memory>;
  private chatMessages: Map<string, ChatMessage>;
  private biomeStates: Map<string, BiomeState>;

  constructor() {
    this.users = new Map();
    this.actions = new Map();
    this.userActions = new Map();
    this.memories = new Map();
    this.chatMessages = new Map();
    this.biomeStates = new Map();
    this.seedData();
  }

  private seedData() {
    const demoUserId = "demo-user-1";
    const demoUser: User = {
      id: demoUserId,
      username: "demo",
      selectedBiome: "forest",
      selectedPersona: "explorer",
      growthLevel: 35,
      theme: "paper-warm",
      fontSize: "medium",
      reducedMotion: false,
      createdAt: new Date("2025-11-01"),
    };
    this.users.set(demoUserId, demoUser);

    const demoActions: Action[] = [
      {
        id: "action-1",
        title: "Box Breathing",
        description: "4-4-4-4 breathing pattern to calm the nervous system",
        category: "emotion",
        duration: 3,
        icon: "breathe",
        growthValue: 5,
        steps: [
          { instruction: "Find a comfortable seated position" },
          { instruction: "Inhale slowly for 4 counts" },
          { instruction: "Hold your breath for 4 counts" },
          { instruction: "Exhale slowly for 4 counts" },
          { instruction: "Hold empty for 4 counts" },
          { instruction: "Repeat for 3-5 minutes" },
        ],
        tags: ["breathing", "calm", "quick"],
      },
      {
        id: "action-2",
        title: "Nature Walk",
        description: "10-minute walk outdoors connecting with nature",
        category: "eco",
        duration: 10,
        icon: "walk",
        growthValue: 8,
        steps: [
          { instruction: "Put on comfortable shoes" },
          { instruction: "Step outside and take 3 deep breaths" },
          { instruction: "Walk at a comfortable pace" },
          { instruction: "Notice the sounds, smells, and sights around you" },
          { instruction: "Feel gratitude for nature's presence" },
        ],
        tags: ["movement", "nature", "outdoor"],
      },
      {
        id: "action-3",
        title: "Gratitude Journaling",
        description: "Write three things you're grateful for today",
        category: "emotion",
        duration: 5,
        icon: "journal",
        growthValue: 6,
        steps: [
          { instruction: "Get your journal or open a note app" },
          { instruction: "Write today's date" },
          { instruction: "List 3 things you're grateful for" },
          { instruction: "Reflect on why each matters to you" },
        ],
        tags: ["reflection", "writing", "mindfulness"],
      },
      {
        id: "action-4",
        title: "Mindful Hydration",
        description: "Drink water slowly and mindfully",
        category: "combined",
        duration: 1,
        icon: "leaf",
        growthValue: 3,
        steps: [
          { instruction: "Fill a glass with fresh water" },
          { instruction: "Hold it with both hands" },
          { instruction: "Take small sips, feeling the water" },
          { instruction: "Notice the sensation of hydration" },
        ],
        tags: ["hydration", "quick", "mindfulness"],
      },
    ];
    demoActions.forEach((action) => this.actions.set(action.id, action));

    const demoMemories: Memory[] = [
      {
        id: "memory-1",
        userId: demoUserId,
        content: "Today I felt grateful for the warm sunshine and the sound of birds outside my window. It reminded me to pause and appreciate the simple moments.",
        mood: 8,
        isPinned: true,
        biomeSnapshot: { growthLevel: 32 },
        createdAt: new Date("2025-11-06"),
      },
      {
        id: "memory-2",
        userId: demoUserId,
        content: "Completed my first full week of morning meditation. Feeling more centered and less reactive to stress.",
        mood: 9,
        isPinned: false,
        biomeSnapshot: { growthLevel: 30 },
        createdAt: new Date("2025-11-05"),
      },
    ];
    demoMemories.forEach((memory) => this.memories.set(memory.id, memory));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      growthLevel: 0,
      theme: "paper-warm",
      fontSize: "medium",
      reducedMotion: false,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async getAllActions(): Promise<Action[]> {
    return Array.from(this.actions.values());
  }

  async getAction(id: string): Promise<Action | undefined> {
    return this.actions.get(id);
  }

  async createAction(insertAction: InsertAction): Promise<Action> {
    const id = randomUUID();
    const action: Action = { ...insertAction, id };
    this.actions.set(id, action);
    return action;
  }

  async getUserActions(userId: string): Promise<UserAction[]> {
    return Array.from(this.userActions.values()).filter(
      (ua) => ua.userId === userId
    );
  }

  async createUserAction(insertUserAction: InsertUserAction): Promise<UserAction> {
    const id = randomUUID();
    const userAction: UserAction = {
      ...insertUserAction,
      id,
      completedAt: new Date(),
    };
    this.userActions.set(id, userAction);
    return userAction;
  }

  async getMemories(userId: string): Promise<Memory[]> {
    return Array.from(this.memories.values())
      .filter((m) => m.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getMemory(id: string): Promise<Memory | undefined> {
    return this.memories.get(id);
  }

  async createMemory(insertMemory: InsertMemory): Promise<Memory> {
    const id = randomUUID();
    const memory: Memory = {
      ...insertMemory,
      id,
      createdAt: new Date(),
    };
    this.memories.set(id, memory);
    return memory;
  }

  async updateMemory(id: string, updates: Partial<Memory>): Promise<Memory | undefined> {
    const memory = this.memories.get(id);
    if (!memory) return undefined;
    const updated = { ...memory, ...updates };
    this.memories.set(id, updated);
    return updated;
  }

  async deleteMemory(id: string): Promise<boolean> {
    return this.memories.delete(id);
  }

  async getChatMessages(userId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter((m) => m.userId === userId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    this.chatMessages.set(id, message);
    return message;
  }

  async getBiomeStates(userId: string, limit = 30): Promise<BiomeState[]> {
    return Array.from(this.biomeStates.values())
      .filter((s) => s.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async createBiomeState(insertState: InsertBiomeState): Promise<BiomeState> {
    const id = randomUUID();
    const state: BiomeState = {
      ...insertState,
      id,
      timestamp: new Date(),
    };
    this.biomeStates.set(id, state);
    return state;
  }
}

export const storage = new MemStorage();
