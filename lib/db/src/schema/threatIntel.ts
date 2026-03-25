import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const threatIntelTable = pgTable("threat_intel", {
  id: serial("id").primaryKey(),
  ip: text("ip").notNull().unique(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  riskScore: integer("risk_score").notNull().default(50),
  country: text("country").notNull(),
  isp: text("isp").notNull(),
  tags: text("tags").notNull().default("[]"),
  hitCount: integer("hit_count").notNull().default(0),
  lastSeen: timestamp("last_seen").defaultNow().notNull(),
  addedAt: timestamp("added_at").defaultNow().notNull(),
});

export const insertThreatIntelSchema = createInsertSchema(threatIntelTable).omit({
  id: true,
  addedAt: true,
});
export type InsertThreatIntel = z.infer<typeof insertThreatIntelSchema>;
export type ThreatIntelEntry = typeof threatIntelTable.$inferSelect;
