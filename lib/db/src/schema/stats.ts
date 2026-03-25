import { pgTable, serial, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const statsTable = pgTable("ids_stats", {
  id: serial("id").primaryKey(),
  packetsProcessed: integer("packets_processed").notNull().default(0),
  alertsGenerated: integer("alerts_generated").notNull().default(0),
  packetsPerSecond: real("packets_per_second").notNull().default(0),
  alertsPerSecond: real("alerts_per_second").notNull().default(0),
  isRunning: boolean("is_running").notNull().default(false),
  uptime: integer("uptime").notNull().default(0),
  lastPacketTime: timestamp("last_packet_time").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertStatsSchema = createInsertSchema(statsTable).omit({ id: true, updatedAt: true });
export type InsertStats = z.infer<typeof insertStatsSchema>;
export type Stats = typeof statsTable.$inferSelect;
