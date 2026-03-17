import { Router } from "express";
import { db } from "@workspace/db";
import { vaultsTable, walletsTable, transactionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { requireAuth } from "../lib/auth";

const router = Router();
const FEE_RATE = 0.02;
const EARLY_WITHDRAWAL_PENALTY = 0.02;
const INTEREST_RATE = 0.01;

function formatVault(v: typeof vaultsTable.$inferSelect) {
  return {
    id: v.id,
    userId: v.userId,
    name: v.name,
    type: v.type,
    balance: parseFloat(v.balance as unknown as string),
    targetAmount: parseFloat(v.targetAmount as unknown as string),
    isLocked: v.isLocked,
    lockUntil: v.lockUntil?.toISOString() ?? null,
    interestEarned: parseFloat(v.interestEarned as unknown as string),
    currency: v.currency,
    description: v.description ?? null,
    createdAt: v.createdAt.toISOString(),
    updatedAt: v.updatedAt.toISOString(),
  };
}

router.get("/vaults", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const vaults = await db.select().from(vaultsTable).where(eq(vaultsTable.userId, user.id));

  // Auto-unlock expired vaults
  const now = new Date();
  const updated = await Promise.all(
    vaults.map(async (v) => {
      if (v.isLocked && v.lockUntil && v.lockUntil <= now) {
        const interest = parseFloat(v.balance as unknown as string) * INTEREST_RATE;
        const [u] = await db.update(vaultsTable)
          .set({
            isLocked: false,
            interestEarned: (parseFloat(v.interestEarned as unknown as string) + interest).toString(),
          })
          .where(eq(vaultsTable.id, v.id))
          .returning();
        return u;
      }
      return v;
    })
  );

  res.json(updated.map(formatVault));
});

router.post("/vaults", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { name, type, targetAmount, lockUntil, currency, description } = req.body;

  if (!name || !type || !targetAmount) {
    res.status(400).json({ error: "name, type, and targetAmount are required" });
    return;
  }

  if (!["money", "file", "combined"].includes(type)) {
    res.status(400).json({ error: "type must be money, file, or combined" });
    return;
  }

  let parsedLockUntil: Date | undefined;
  let isLocked = false;

  if (lockUntil) {
    parsedLockUntil = new Date(lockUntil);
    if (parsedLockUntil <= new Date()) {
      res.status(400).json({ error: "lockUntil must be in the future" });
      return;
    }
    // Min lock period 3 months
    const threeMonths = new Date();
    threeMonths.setMonth(threeMonths.getMonth() + 3);
    if (parsedLockUntil < threeMonths) {
      res.status(400).json({ error: "Minimum lock period is 3 months" });
      return;
    }
    isLocked = true;
  }

  const [vault] = await db.insert(vaultsTable).values({
    userId: user.id,
    name,
    type,
    targetAmount: targetAmount.toString(),
    lockUntil: parsedLockUntil ?? null,
    isLocked,
    currency: currency || "NGN",
    description: description || null,
  }).returning();

  res.status(201).json(formatVault(vault));
});

router.get("/vaults/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [vault] = await db.select().from(vaultsTable)
    .where(and(eq(vaultsTable.id, id), eq(vaultsTable.userId, user.id)));

  if (!vault) {
    res.status(404).json({ error: "Vault not found" });
    return;
  }

  res.json(formatVault(vault));
});

router.patch("/vaults/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const { name, targetAmount, lockUntil, description } = req.body;

  const [existing] = await db.select().from(vaultsTable)
    .where(and(eq(vaultsTable.id, id), eq(vaultsTable.userId, user.id)));

  if (!existing) {
    res.status(404).json({ error: "Vault not found" });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (name) updates.name = name;
  if (targetAmount !== undefined) updates.targetAmount = targetAmount.toString();
  if (description !== undefined) updates.description = description;
  if (lockUntil !== undefined) {
    const parsed = lockUntil ? new Date(lockUntil) : null;
    updates.lockUntil = parsed;
    updates.isLocked = parsed ? parsed > new Date() : false;
  }

  const [updated] = await db.update(vaultsTable)
    .set(updates)
    .where(eq(vaultsTable.id, id))
    .returning();

  res.json(formatVault(updated));
});

router.delete("/vaults/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [vault] = await db.select().from(vaultsTable)
    .where(and(eq(vaultsTable.id, id), eq(vaultsTable.userId, user.id)));

  if (!vault) {
    res.status(404).json({ error: "Vault not found" });
    return;
  }

  if (vault.isLocked) {
    res.status(400).json({ error: "Cannot delete a locked vault" });
    return;
  }

  await db.delete(vaultsTable).where(eq(vaultsTable.id, id));
  res.sendStatus(204);
});

router.post("/vaults/:id/deposit", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    res.status(400).json({ error: "Amount must be positive" });
    return;
  }

  const [vault] = await db.select().from(vaultsTable)
    .where(and(eq(vaultsTable.id, id), eq(vaultsTable.userId, user.id)));

  if (!vault) {
    res.status(404).json({ error: "Vault not found" });
    return;
  }

  const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user.id));
  const nairaBalance = parseFloat(wallet.nairaBalance as unknown as string);

  if (amount > nairaBalance) {
    res.status(400).json({ error: "Insufficient wallet balance" });
    return;
  }

  // Deduct from wallet
  await db.update(walletsTable)
    .set({ nairaBalance: (nairaBalance - amount).toString() })
    .where(eq(walletsTable.userId, user.id));

  // Credit vault
  const newBalance = parseFloat(vault.balance as unknown as string) + amount;
  const [updated] = await db.update(vaultsTable)
    .set({ balance: newBalance.toString() })
    .where(eq(vaultsTable.id, id))
    .returning();

  // Log transaction
  await db.insert(transactionsTable).values({
    userId: user.id,
    type: "vault_deposit",
    amount: amount.toString(),
    fee: "0",
    netAmount: amount.toString(),
    status: "success",
    reference: `KS-VD-${uuidv4().substring(0, 8).toUpperCase()}`,
    currency: vault.currency,
    description: `Deposit to vault: ${vault.name}`,
  });

  res.json(formatVault(updated));
});

router.post("/vaults/:id/withdraw", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    res.status(400).json({ error: "Amount must be positive" });
    return;
  }

  const [vault] = await db.select().from(vaultsTable)
    .where(and(eq(vaultsTable.id, id), eq(vaultsTable.userId, user.id)));

  if (!vault) {
    res.status(404).json({ error: "Vault not found" });
    return;
  }

  if (vault.isLocked) {
    const now = new Date();
    const lockUntil = vault.lockUntil;
    if (lockUntil && lockUntil > now) {
      res.status(400).json({ error: `Vault is locked until ${lockUntil.toLocaleDateString()}. Early withdrawal incurs 2% penalty.` });
      return;
    }
  }

  if (user.kycStatus !== "approved") {
    res.status(400).json({ error: "KYC verification required before withdrawal" });
    return;
  }

  const vaultBalance = parseFloat(vault.balance as unknown as string);
  if (amount > vaultBalance) {
    res.status(400).json({ error: "Insufficient vault balance" });
    return;
  }

  const fee = amount * FEE_RATE;
  const netAmount = amount - fee;

  const newBalance = vaultBalance - amount;
  const [updated] = await db.update(vaultsTable)
    .set({ balance: newBalance.toString() })
    .where(eq(vaultsTable.id, id))
    .returning();

  // Credit wallet
  const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user.id));
  const nairaBalance = parseFloat(wallet.nairaBalance as unknown as string);
  await db.update(walletsTable)
    .set({ nairaBalance: (nairaBalance + netAmount).toString() })
    .where(eq(walletsTable.userId, user.id));

  await db.insert(transactionsTable).values({
    userId: user.id,
    type: "vault_withdrawal",
    amount: amount.toString(),
    fee: fee.toString(),
    netAmount: netAmount.toString(),
    status: "success",
    reference: `KS-VW-${uuidv4().substring(0, 8).toUpperCase()}`,
    currency: vault.currency,
    description: `Withdrawal from vault: ${vault.name}`,
  });

  res.json(formatVault(updated));
});

export default router;
