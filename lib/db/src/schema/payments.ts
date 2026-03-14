import { pgTable, serial, text, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id"),
  serviceId: integer("service_id"),
  type: text("type").notNull(),
  method: text("method").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("ZMW"),
  status: text("status").notNull().default("pending"),
  reference: text("reference").notNull(),
  recipientName: text("recipient_name").notNull(),
  description: text("description"),
  phoneOrAccount: text("phone_or_account"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true, createdAt: true, updatedAt: true });

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
