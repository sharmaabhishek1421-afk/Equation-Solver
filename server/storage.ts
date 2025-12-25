import { db } from "./db";
import { history, type InsertHistory, type History } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getHistory(): Promise<History[]>;
  createHistory(item: InsertHistory): Promise<History>;
}

export class DatabaseStorage implements IStorage {
  async getHistory(): Promise<History[]> {
    return await db.select().from(history).orderBy(desc(history.createdAt));
  }

  async createHistory(item: InsertHistory): Promise<History> {
    const [newItem] = await db.insert(history).values(item).returning();
    return newItem;
  }
}

export const storage = new DatabaseStorage();
