import { pgTable, text, serial, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  location: text("location").notNull(),
  area: text("area").notNull(),
  city: text("city").notNull(),
  imageUrl: text("image_url"),
  images: text("images").array(),
  landlordName: text("landlord_name").notNull(),
  landlordPhone: text("landlord_phone"),
  landlordVerified: boolean("landlord_verified").default(false),
  isStudentFriendly: boolean("is_student_friendly").default(false),
  isFeatured: boolean("is_featured").default(false),
  nearbySchools: text("nearby_schools").array(),
  nearbyHospitals: text("nearby_hospitals").array(),
  nearbyMalls: text("nearby_malls").array(),
  distanceToUniversity: text("distance_to_university"),
  amenities: text("amenities").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({ id: true, createdAt: true });
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
