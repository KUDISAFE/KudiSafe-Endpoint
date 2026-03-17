import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth";
import { formatUser } from "./auth";

const router = Router();

router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  res.json(formatUser(user));
});

router.patch("/users/me", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { firstName, lastName, phone } = req.body;

  const updates: Record<string, string> = {};
  if (firstName) updates.firstName = firstName;
  if (lastName) updates.lastName = lastName;
  if (phone) updates.phone = phone;

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No fields to update" });
    return;
  }

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, user.id))
    .returning();

  res.json(formatUser(updated));
});

router.get("/users/me/referral", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;

  const referrals = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .where(eq(usersTable.referredBy, user.referralCode));

  const referralReward = referrals.length * 500; // ₦500 per referral (simulated)

  res.json({
    referralCode: user.referralCode,
    referralCount: referrals.length,
    referralReward,
    referrals: referrals.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  });
});

export default router;
