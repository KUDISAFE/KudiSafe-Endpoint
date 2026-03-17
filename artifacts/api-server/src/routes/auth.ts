import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, refreshTokensTable, walletsTable, kycTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  requireAuth,
} from "../lib/auth";

const router = Router();

function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone,
    role: user.role,
    kycStatus: user.kycStatus,
    isActive: user.isActive,
    referralCode: user.referralCode,
    avatarUrl: user.avatarUrl ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/auth/register", async (req, res): Promise<void> => {
  const { email, password, firstName, lastName, phone, referralCode } = req.body;

  if (!email || !password || !firstName || !lastName || !phone) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters" });
    return;
  }

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  if (existing) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const hashed = await hashPassword(password);
  const code = generateReferralCode();

  let referredBy: string | null = null;
  if (referralCode) {
    const [referrer] = await db.select().from(usersTable).where(eq(usersTable.referralCode, referralCode.toUpperCase()));
    if (referrer) referredBy = referralCode.toUpperCase();
  }

  const [user] = await db.insert(usersTable).values({
    email: email.toLowerCase(),
    password: hashed,
    firstName,
    lastName,
    phone,
    referralCode: code,
    referredBy: referredBy ?? undefined,
  }).returning();

  // Create wallet
  await db.insert(walletsTable).values({ userId: user.id });

  // Create KYC record
  await db.insert(kycTable).values({ userId: user.id });

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  await db.insert(refreshTokensTable).values({
    userId: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  res.status(201).json({ accessToken, refreshToken, user: formatUser(user) });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  if (!user) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (!user.isActive) {
    res.status(401).json({ error: "Account is frozen. Contact support." });
    return;
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  await db.insert(refreshTokensTable).values({
    userId: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  res.json({ accessToken, refreshToken, user: formatUser(user) });
});

router.post("/auth/logout", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  await db.delete(refreshTokensTable).where(eq(refreshTokensTable.userId, user.id));
  res.json({ message: "Logged out successfully" });
});

router.post("/auth/refresh", async (req, res): Promise<void> => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(400).json({ error: "Refresh token required" });
    return;
  }

  const payload = verifyRefreshToken(refreshToken);
  if (!payload) {
    res.status(401).json({ error: "Invalid refresh token" });
    return;
  }

  const [tokenRecord] = await db.select().from(refreshTokensTable).where(
    and(
      eq(refreshTokensTable.token, refreshToken),
      gt(refreshTokensTable.expiresAt, new Date())
    )
  );
  if (!tokenRecord) {
    res.status(401).json({ error: "Refresh token not found or expired" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, payload.userId));
  if (!user || !user.isActive) {
    res.status(401).json({ error: "User not found" });
    return;
  }

  const newAccessToken = generateAccessToken(user.id, user.role);
  const newRefreshToken = generateRefreshToken(user.id);

  await db.delete(refreshTokensTable).where(eq(refreshTokensTable.token, refreshToken));
  await db.insert(refreshTokensTable).values({
    userId: user.id,
    token: newRefreshToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken, user: formatUser(user) });
});

export { formatUser };
export default router;
