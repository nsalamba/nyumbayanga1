import { pgTable, text, serial, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reelsTable = pgTable("reels", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  videoUrl: text("video_url"),
  thumbnailUrl: text("thumbnail_url"),
  category: text("category").notNull(),
  propertyId: integer("property_id"),
  location: text("location"),
  price: numeric("price", { precision: 12, scale: 2 }),
  likes: integer("likes").default(0),
  views: integer("views").default(0),
  creatorName: text("creator_name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReelSchema = createInsertSchema(reelsTable).omit({ id: true, createdAt: true });
export type InsertReel = z.infer<typeof insertReelSchema>;
export type Reel = typeof reelsTable.$inferSelect;
