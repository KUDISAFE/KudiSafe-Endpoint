import { Router } from "express";
import { db } from "@workspace/db";
import {
  usersTable,
  walletsTable,
  transactionsTable,
  vaultsTable,
  kycTable,
  ajoCirclesTable,
} from "@workspace/db";
import { eq, like, or, sql, desc, ilike } from "drizzle-orm";
import { requireAdmin } from "../lib/auth";
import { formatTx } from "./wallet";
import { formatKyc } from "./kyc";

const router = Router();

router.post("/admin/login", async (req, res): Promise<void> => {
  // Delegate to regular login but admin will be redirected based on role
  // This is handled by the auth/login route already — admin uses same endpoint
  res.json({ message: "Use /api/auth/login" });
});

router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const search = req.query.search as string | undefined;
  const offset = (page - 1) * limit;

  let baseQuery = db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      phone: usersTable.phone,
      role: usersTable.role,
      kycStatus: usersTable.kycStatus,
      isActive: usersTable.isActive,
      referralCode: usersTable.referralCode,
      nairaBalance: walletsTable.nairaBalance,
      btcBalance: walletsTable.btcBalance,
      usdtBalance: walletsTable.usdtBalance,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .leftJoin(walletsTable, eq(walletsTable.userId, usersTable.id))
    .orderBy(desc(usersTable.createdAt))
    .limit(limit)
    .offset(offset);

  const users = await baseQuery;

  const countResult = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
  const total = Number(countResult[0]?.count ?? 0);

  res.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
      role: u.role,
      kycStatus: u.kycStatus,
      isActive: u.isActive,
      referralCode: u.referralCode,
      nairaBalance: parseFloat((u.nairaBalance as unknown as string) ?? "0"),
      btcBalance: parseFloat((u.btcBalance as unknown as string) ?? "0"),
      usdtBalance: parseFloat((u.usdtBalance as unknown as string) ?? "0"),
      createdAt: u.createdAt.toISOString(),
    })),
    total,
    page,
    limit,
  });
});

router.get("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [result] = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      phone: usersTable.phone,
      role: usersTable.role,
      kycStatus: usersTable.kycStatus,
      isActive: usersTable.isActive,
      referralCode: usersTable.referralCode,
      nairaBalance: walletsTable.nairaBalance,
      btcBalance: walletsTable.btcBalance,
      usdtBalance: walletsTable.usdtBalance,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .leftJoin(walletsTable, eq(walletsTable.userId, usersTable.id))
    .where(eq(usersTable.id, id));

  if (!result) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: result.id,
    email: result.email,
    firstName: result.firstName,
    lastName: result.lastName,
    phone: result.phone,
    role: result.role,
    kycStatus: result.kycStatus,
    isActive: result.isActive,
    referralCode: result.referralCode,
    nairaBalance: parseFloat((result.nairaBalance as unknown as string) ?? "0"),
    btcBalance: parseFloat((result.btcBalance as unknown as string) ?? "0"),
    usdtBalance: parseFloat((result.usdtBalance as unknown as string) ?? "0"),
    createdAt: result.createdAt.toISOString(),
  });
});

router.post("/admin/users/:id/freeze", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    res.status(400).json({ error: "isActive must be boolean" });
    return;
  }

  await db.update(usersTable).set({ isActive }).where(eq(usersTable.id, id));

  const [result] = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      phone: usersTable.phone,
      role: usersTable.role,
      kycStatus: usersTable.kycStatus,
      isActive: usersTable.isActive,
      referralCode: usersTable.referralCode,
      nairaBalance: walletsTable.nairaBalance,
      btcBalance: walletsTable.btcBalance,
      usdtBalance: walletsTable.usdtBalance,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .leftJoin(walletsTable, eq(walletsTable.userId, usersTable.id))
    .where(eq(usersTable.id, id));

  if (!result) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: result.id,
    email: result.email,
    firstName: result.firstName,
    lastName: result.lastName,
    phone: result.phone,
    role: result.role,
    kycStatus: result.kycStatus,
    isActive: result.isActive,
    referralCode: result.referralCode,
    nairaBalance: parseFloat((result.nairaBalance as unknown as string) ?? "0"),
    btcBalance: parseFloat((result.btcBalance as unknown as string) ?? "0"),
    usdtBalance: parseFloat((result.usdtBalance as unknown as string) ?? "0"),
    createdAt: result.createdAt.toISOString(),
  });
});

router.get("/admin/kyc", requireAdmin, async (req, res): Promise<void> => {
  const status = req.query.status as string | undefined;

  let query = db
    .select({
      id: kycTable.id,
      userId: kycTable.userId,
      userEmail: usersTable.email,
      userFirstName: usersTable.firstName,
      userLastName: usersTable.lastName,
      fullName: kycTable.fullName,
      dateOfBirth: kycTable.dateOfBirth,
      idType: kycTable.idType,
      idDocumentUrl: kycTable.idDocumentUrl,
      selfieUrl: kycTable.selfieUrl,
      status: kycTable.status,
      rejectionReason: kycTable.rejectionReason,
      createdAt: kycTable.createdAt,
    })
    .from(kycTable)
    .innerJoin(usersTable, eq(kycTable.userId, usersTable.id))
    .orderBy(desc(kycTable.createdAt));

  const records = await query;

  const filtered = status ? records.filter((r) => r.status === status) : records;

  res.json(filtered.map((r) => ({
    id: r.id,
    userId: r.userId,
    userEmail: r.userEmail,
    userFirstName: r.userFirstName,
    userLastName: r.userLastName,
    fullName: r.fullName ?? null,
    dateOfBirth: r.dateOfBirth ?? null,
    idType: r.idType ?? null,
    idDocumentUrl: r.idDocumentUrl ?? null,
    selfieUrl: r.selfieUrl ?? null,
    status: r.status,
    rejectionReason: r.rejectionReason ?? null,
    createdAt: r.createdAt.toISOString(),
  })));
});

router.post("/admin/kyc/:id/review", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { status, rejectionReason } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    res.status(400).json({ error: "status must be approved or rejected" });
    return;
  }

  const [kyc] = await db.select().from(kycTable).where(eq(kycTable.id, id));
  if (!kyc) {
    res.status(404).json({ error: "KYC record not found" });
    return;
  }

  await db.update(kycTable)
    .set({ status, rejectionReason: rejectionReason || null })
    .where(eq(kycTable.id, id));

  // Update user kycStatus
  await db.update(usersTable)
    .set({ kycStatus: status })
    .where(eq(usersTable.id, kyc.userId));

  const [result] = await db
    .select({
      id: kycTable.id,
      userId: kycTable.userId,
      userEmail: usersTable.email,
      userFirstName: usersTable.firstName,
      userLastName: usersTable.lastName,
      fullName: kycTable.fullName,
      dateOfBirth: kycTable.dateOfBirth,
      idType: kycTable.idType,
      idDocumentUrl: kycTable.idDocumentUrl,
      selfieUrl: kycTable.selfieUrl,
      status: kycTable.status,
      rejectionReason: kycTable.rejectionReason,
      createdAt: kycTable.createdAt,
    })
    .from(kycTable)
    .innerJoin(usersTable, eq(kycTable.userId, usersTable.id))
    .where(eq(kycTable.id, id));

  res.json({
    id: result.id,
    userId: result.userId,
    userEmail: result.userEmail,
    userFirstName: result.userFirstName,
    userLastName: result.userLastName,
    fullName: result.fullName ?? null,
    dateOfBirth: result.dateOfBirth ?? null,
    idType: result.idType ?? null,
    idDocumentUrl: result.idDocumentUrl ?? null,
    selfieUrl: result.selfieUrl ?? null,
    status: result.status,
    rejectionReason: result.rejectionReason ?? null,
    createdAt: result.createdAt.toISOString(),
  });
});

router.get("/admin/transactions", requireAdmin, async (req, res): Promise<void> => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = (page - 1) * limit;

  const transactions = await db.select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .limit(limit)
    .offset(offset);

  const countResult = await db.select({ count: sql<number>`count(*)` }).from(transactionsTable);
  const total = Number(countResult[0]?.count ?? 0);

  res.json({
    transactions: transactions.map(formatTx),
    total,
    page,
    limit,
  });
});

router.get("/admin/analytics", requireAdmin, async (req, res): Promise<void> => {
  const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
  const [txCount] = await db.select({ count: sql<number>`count(*)` }).from(transactionsTable);
  const [vaultCount] = await db.select({ count: sql<number>`count(*)` }).from(vaultsTable);
  const [activeAjoCount] = await db.select({ count: sql<number>`count(*)` })
    .from(ajoCirclesTable)
    .where(eq(ajoCirclesTable.status, "active"));
  const [pendingKycCount] = await db.select({ count: sql<number>`count(*)` })
    .from(kycTable)
    .where(eq(kycTable.status, "pending"));

  const revenueResult = await db
    .select({ total: sql<number>`COALESCE(SUM(fee::numeric), 0)` })
    .from(transactionsTable)
    .where(eq(transactionsTable.status, "success"));

  const recentTx = await db.select().from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .limit(10);

  // User growth (last 7 days)
  const growth = await db.execute(sql`
    SELECT DATE(created_at) as date, COUNT(*)::int as count
    FROM users
    WHERE created_at >= NOW() - INTERVAL '7 days'
    GROUP BY DATE(created_at)
    ORDER BY date
  `);

  res.json({
    totalUsers: Number(userCount.count),
    totalTransactions: Number(txCount.count),
    totalRevenue: parseFloat(revenueResult[0]?.total as unknown as string ?? "0"),
    totalVaults: Number(vaultCount.count),
    activeAjoCircles: Number(activeAjoCount.count),
    pendingKyc: Number(pendingKycCount.count),
    recentTransactions: recentTx.map(formatTx),
    userGrowth: (growth.rows as any[]).map((r: any) => ({
      date: r.date,
      count: Number(r.count),
    })),
  });
});

export default router;
