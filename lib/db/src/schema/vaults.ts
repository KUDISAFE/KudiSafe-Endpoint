import { pgTable, serial, timestamp, integer, text, boolean, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const vaultsTable = pgTable("vaults", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull(), // money, file, combined
  balance: numeric("balance", { precision: 18, scale: 8 }).notNull().default("0"),
  targetAmount: numeric("target_amount", { precision: 18, scale: 8 }).notNull().default("0"),
  isLocked: boolean("is_locked").notNull().default(false),
  lockUntil: timestamp("lock_until", { withTimezone: true }),
  interestEarned: numeric("interest_earned", { precision: 18, scale: 8 }).notNull().default("0"),
  currency: text("currency").notNull().default("NGN"),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertVaultSchema = createInsertSchema(vaultsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertVault = z.infer<typeof insertVaultSchema>;
export type Vault = typeof vaultsTable.$inferSelect;
