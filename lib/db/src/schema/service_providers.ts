import { pgTable, text, serial, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const serviceProvidersTable = pgTable("service_providers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  rating: numeric("rating", { precision: 3, scale: 1 }).default("0.0"),
  reviewCount: integer("review_count").default(0),
  priceFrom: numeric("price_from", { precision: 12, scale: 2 }),
  priceTo: numeric("price_to", { precision: 12, scale: 2 }),
  priceUnit: text("price_unit"),
  location: text("location").notNull(),
  phone: text("phone"),
  imageUrl: text("image_url"),
  isVerified: boolean("is_verified").default(false),
  completedJobs: integer("completed_jobs").default(0),
  specialties: text("specialties").array(),
  availability: text("availability"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceProviderSchema = createInsertSchema(serviceProvidersTable).omit({ id: true, createdAt: true });
export type InsertServiceProvider = z.infer<typeof insertServiceProviderSchema>;
export type ServiceProvider = typeof serviceProvidersTable.$inferSelect;
