import { pgTable, serial, timestamp, integer, text, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const ajoCirclesTable = pgTable("ajo_circles", {
  id: serial("id").primaryKey(),
  hostId: integer("host_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  contributionAmount: numeric("contribution_amount", { precision: 18, scale: 2 }).notNull(),
  frequency: text("frequency").notNull(), // weekly, biweekly, monthly
  maxMembers: integer("max_members").notNull(),
  currentMembers: integer("current_members").notNull().default(1),
  status: text("status").notNull().default("open"), // open, active, completed, cancelled
  nextPayoutDate: timestamp("next_payout_date", { withTimezone: true }),
  currentPayoutUserId: integer("current_payout_user_id"),
  startDate: timestamp("start_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const ajoMembersTable = pgTable("ajo_members", {
  id: serial("id").primaryKey(),
  ajoCircleId: integer("ajo_circle_id").notNull().references(() => ajoCirclesTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  hasContributed: boolean("has_contributed").notNull().default(false),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ajoRatingsTable = pgTable("ajo_ratings", {
  id: serial("id").primaryKey(),
  ajoCircleId: integer("ajo_circle_id").notNull().references(() => ajoCirclesTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAjoCircleSchema = createInsertSchema(ajoCirclesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertAjoCircle = z.infer<typeof insertAjoCircleSchema>;
export type AjoCircle = typeof ajoCirclesTable.$inferSelect;
