import {
  supporters,
  activities,
  users,
  news,
  proposals,
  type InsertSupporter,
  type Supporter,
  type InsertActivity,
  type Activity,
  type User,
  type InsertUser,
  type News,
  type InsertNews,
  type Proposal,
  type InsertProposal,
} from "@shared/schema";
import { db } from "./db";
import { count, eq } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  createSupporter(supporter: InsertSupporter): Promise<Supporter>;
  getSupportersCount(): Promise<number>;
  getSupporters(): Promise<Supporter[]>;
  
  createActivity(activity: InsertActivity): Promise<Activity>;
  getActivities(): Promise<Activity[]>;

  createNews(news: InsertNews): Promise<News>;
  getNews(): Promise<News[]>;

  createProposal(proposal: InsertProposal): Promise<Proposal>;
  getProposals(): Promise<Proposal[]>;

  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new (PostgresSessionStore as any)({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async createSupporter(supporter: InsertSupporter): Promise<Supporter> {
    const [newSupporter] = await db.insert(supporters).values(supporter).returning();
    return newSupporter;
  }

  async getSupportersCount(): Promise<number> {
    const [result] = await db.select({ value: count() }).from(supporters);
    return result.value;
  }

  async getSupporters(): Promise<Supporter[]> {
    return await db.select().from(supporters);
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [newActivity] = await db.insert(activities).values(activity).returning();
    return newActivity;
  }

  async getActivities(): Promise<Activity[]> {
    return await db.select().from(activities);
  }

  async createNews(newsItem: InsertNews): Promise<News> {
    const [newNews] = await db.insert(news).values(newsItem).returning();
    return newNews;
  }

  async getNews(): Promise<News[]> {
    return await db.select().from(news);
  }

  async createProposal(proposal: InsertProposal): Promise<Proposal> {
    const [newProposal] = await db.insert(proposals).values(proposal).returning();
    return newProposal;
  }

  async getProposals(): Promise<Proposal[]> {
    return await db.select().from(proposals);
  }
}

export const storage = new DatabaseStorage();
