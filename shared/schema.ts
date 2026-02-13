import { pgTable, text, serial, integer, boolean, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We define the schema for type safety, even though we use LocalStorage
export const offers = pgTable("offers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status").notNull().default("testing"), // Criando, Testando, Validada, Pré-Escala, Escalando, Pausada, Não validada
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyLogs = pgTable("daily_logs", {
  id: serial("id").primaryKey(),
  offerId: integer("offer_id").notNull(),
  date: text("date").notNull(), // ISO date string
  investment: numeric("investment").notNull(),
  revenue: numeric("revenue").notNull(),
  cpa: numeric("cpa").notNull(),
  roi: numeric("roi").notNull(),
  ctr: numeric("ctr").notNull(),
  linksCreated: integer("links_created").default(0),
  decision: text("decision").notNull(), // Manual decision
  error: text("error"),
  learning: text("learning"),
  nextStep: text("next_step"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertOfferSchema = createInsertSchema(offers).omit({
  id: true,
  createdAt: true
});

export const insertDailyLogSchema = createInsertSchema(dailyLogs, {
  offerId: z.coerce.number(),
}).omit({ 
  id: true, 
  createdAt: true 
});

export type Offer = typeof offers.$inferSelect;
export type InsertOffer = z.infer<typeof insertOfferSchema>;
export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;

// LocalStorage Helper Types
export const ROI_THRESHOLDS = {
  PAUSE: 1,
  ADJUST: 1.8,
  VALIDATED: 2,
};
