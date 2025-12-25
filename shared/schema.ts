import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const history = pgTable("history", {
  id: serial("id").primaryKey(),
  m: text("m").notNull(),
  n: text("n").notNull(),
  solution: text("solution").notNull(),
  isExact: boolean("is_exact").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertHistorySchema = createInsertSchema(history).omit({ 
  id: true, 
  createdAt: true 
});

export type History = typeof history.$inferSelect;
export type InsertHistory = z.infer<typeof insertHistorySchema>;

// Request/Response types
export const solveRequestSchema = z.object({
  m: z.string().min(1, "M(x,y) is required"),
  n: z.string().min(1, "N(x,y) is required"),
});

export type SolveRequest = z.infer<typeof solveRequestSchema>;

export type SolveResponse = {
  isExact: boolean;
  isHomogeneous?: boolean;
  integratingFactor?: string;
  steps: string[];
  solution: string;
};
