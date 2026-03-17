import { pgTable, serial, timestamp, integer, text, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(), // deposit, withdrawal, vault_deposit, vault_withdrawal, ajo_contribution, ajo_payout, referral_reward
  amount: numeric("amount", { precision: 18, scale: 8 }).notNull(),
  fee: numeric("fee", { precision: 18, scale: 8 }).notNull().default("0"),
  netAmount: numeric("net_amount", { precision: 18, scale: 8 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, success, failed
  reference: text("reference").notNull().unique(),
  currency: text("currency").notNull().default("NGN"),
  description: text("description"),
  gateway: text("gateway"), // paystack, flutterwave, coinbase
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
