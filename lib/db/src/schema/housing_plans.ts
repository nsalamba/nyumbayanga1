import { pgTable, text, serial, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const housingPlansTable = pgTable("housing_plans", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  style: text("style").notNull(),
  floorArea: numeric("floor_area", { precision: 8, scale: 2 }).notNull(),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  architectName: text("architect_name").notNull(),
  isPopular: boolean("is_popular").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertHousingPlanSchema = createInsertSchema(housingPlansTable).omit({ id: true, createdAt: true });
export type InsertHousingPlan = z.infer<typeof insertHousingPlanSchema>;
export type HousingPlan = typeof housingPlansTable.$inferSelect;
