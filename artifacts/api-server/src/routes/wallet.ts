import { Router } from "express";
import { db } from "@workspace/db";
import { walletsTable, transactionsTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { requireAuth } from "../lib/auth";

const router = Router();

const FEE_RATE = 0.02; // 2% withdrawal fee

function formatWallet(w: typeof walletsTable.$inferSelect) {
  return {
    id: w.id,
    userId: w.userId,
    nairaBalance: parseFloat(w.nairaBalance as unknown as string),
    btcBalance: parseFloat(w.btcBalance as unknown as string),
    usdtBalance: parseFloat(w.usdtBalance as unknown as string),
    isLocked: w.isLocked,
    createdAt: w.createdAt.toISOString(),
  };
}

function formatTx(tx: typeof transactionsTable.$inferSelect) {
  return {
    id: tx.id,
    userId: tx.userId,
    type: tx.type,
    amount: parseFloat(tx.amount as unknown as string),
    fee: parseFloat(tx.fee as unknown as string),
    netAmount: parseFloat(tx.netAmount as unknown as string),
    status: tx.status,
    reference: tx.reference,
    currency: tx.currency,
    description: tx.description ?? null,
    createdAt: tx.createdAt.toISOString(),
  };
}

router.get("/wallet", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user.id));
  if (!wallet) {
    res.status(404).json({ error: "Wallet not found" });
    return;
  }
  res.json(formatWallet(wallet));
});

router.post("/wallet/deposit/initiate", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { amount, currency, gateway } = req.body;

  if (!amount || !currency || !gateway) {
    res.status(400).json({ error: "amount, currency, and gateway are required" });
    return;
  }

  if (amount < 100) {
    res.status(400).json({ error: "Minimum deposit is ₦100" });
    return;
  }

  const reference = `KS-DEP-${uuidv4().substring(0, 8).toUpperCase()}`;

  // Create pending transaction
  await db.insert(transactionsTable).values({
    userId: user.id,
    type: "deposit",
    amount: amount.toString(),
    fee: "0",
    netAmount: amount.toString(),
    status: "pending",
    reference,
    currency,
    description: `Deposit via ${gateway}`,
    gateway,
  });

  // In production: call Paystack/Flutterwave API
  // For MVP: return a simulated payment URL
  const PAYSTACK_KEY = process.env.PAYSTACK_SECRET_KEY;
  const paymentUrl = PAYSTACK_KEY
    ? `https://paystack.com/pay/${reference}`
    : `https://kudisafe.com/pay/simulate?ref=${reference}&amount=${amount}&email=${user.email}`;

  res.json({ paymentUrl, reference });
});

router.post("/wallet/deposit/verify", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { reference } = req.body;

  if (!reference) {
    res.status(400).json({ error: "Reference required" });
    return;
  }

  const [tx] = await db.select().from(transactionsTable)
    .where(and(eq(transactionsTable.reference, reference), eq(transactionsTable.userId, user.id)));

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  if (tx.status === "success") {
    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user.id));
    res.json(formatWallet(wallet));
    return;
  }

  // In production: verify with Paystack/Flutterwave
  // For MVP: auto-approve
  const amount = parseFloat(tx.amount as unknown as string);
  const currency = tx.currency;

  await db.update(transactionsTable)
    .set({ status: "success" })
    .where(eq(transactionsTable.id, tx.id));

  // Credit wallet
  const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user.id));

  if (currency === "NGN") {
    const newBalance = parseFloat(wallet.nairaBalance as unknown as string) + amount;
    await db.update(walletsTable)
      .set({ nairaBalance: newBalance.toString() })
      .where(eq(walletsTable.userId, user.id));
  } else if (currency === "BTC") {
    const newBalance = parseFloat(wallet.btcBalance as unknown as string) + amount;
    await db.update(walletsTable)
      .set({ btcBalance: newBalance.toString() })
      .where(eq(walletsTable.userId, user.id));
  } else if (currency === "USDT") {
    const newBalance = parseFloat(wallet.usdtBalance as unknown as string) + amount;
    await db.update(walletsTable)
      .set({ usdtBalance: newBalance.toString() })
      .where(eq(walletsTable.userId, user.id));
  }

  const [updatedWallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user.id));
  res.json(formatWallet(updatedWallet));
});

router.post("/wallet/withdraw", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { amount, currency, bankCode, accountNumber, accountName } = req.body;

  if (!amount || !currency || !bankCode || !accountNumber || !accountName) {
    res.status(400).json({ error: "All fields are required" });
    return;
  }

  if (user.kycStatus !== "approved") {
    res.status(400).json({ error: "KYC verification required before withdrawal" });
    return;
  }

  const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, user.id));
  if (!wallet) {
    res.status(404).json({ error: "Wallet not found" });
    return;
  }

  if (wallet.isLocked) {
    res.status(400).json({ error: "Wallet is locked. Contact support." });
    return;
  }

  let currentBalance = parseFloat(wallet.nairaBalance as unknown as string);
  if (currency === "BTC") currentBalance = parseFloat(wallet.btcBalance as unknown as string);
  if (currency === "USDT") currentBalance = parseFloat(wallet.usdtBalance as unknown as string);

  if (amount > currentBalance) {
    res.status(400).json({ error: "Insufficient balance" });
    return;
  }

  const fee = amount * FEE_RATE;
  const netAmount = amount - fee;

  const reference = `KS-WTH-${uuidv4().substring(0, 8).toUpperCase()}`;

  // Deduct from wallet
  if (currency === "NGN" || currency === "naira") {
    const newBalance = currentBalance - amount;
    await db.update(walletsTable)
      .set({ nairaBalance: newBalance.toString() })
      .where(eq(walletsTable.userId, user.id));
  } else if (currency === "BTC") {
    const newBalance = currentBalance - amount;
    await db.update(walletsTable)
      .set({ btcBalance: newBalance.toString() })
      .where(eq(walletsTable.userId, user.id));
  } else if (currency === "USDT") {
    const newBalance = currentBalance - amount;
    await db.update(walletsTable)
      .set({ usdtBalance: newBalance.toString() })
      .where(eq(walletsTable.userId, user.id));
  }

  const [tx] = await db.insert(transactionsTable).values({
    userId: user.id,
    type: "withdrawal",
    amount: amount.toString(),
    fee: fee.toString(),
    netAmount: netAmount.toString(),
    status: "success",
    reference,
    currency: currency === "naira" ? "NGN" : currency,
    description: `Withdrawal to ${accountName} (${accountNumber})`,
  }).returning();

  res.json(formatTx(tx));
});

router.get("/wallet/transactions", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const type = req.query.type as string | undefined;
  const offset = (page - 1) * limit;

  let query = db.select().from(transactionsTable)
    .where(eq(transactionsTable.userId, user.id))
    .orderBy(desc(transactionsTable.createdAt))
    .limit(limit)
    .offset(offset);

  const transactions = await query;

  const countResult = await db.select({ count: sql<number>`count(*)` })
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, user.id));

  const total = Number(countResult[0]?.count ?? 0);

  res.json({
    transactions: transactions.map(formatTx),
    total,
    page,
    limit,
  });
});

router.post("/wallet/crypto/deposit-address", requireAuth, async (req, res): Promise<void> => {
  const { currency } = req.body;

  if (!currency || !["BTC", "USDT"].includes(currency)) {
    res.status(400).json({ error: "Currency must be BTC or USDT" });
    return;
  }

  // Simulated addresses - in production use Coinbase Commerce / Binance Pay
  const addresses: Record<string, { address: string; network: string }> = {
    BTC: {
      address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
      network: "Bitcoin (BTC)",
    },
    USDT: {
      address: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
      network: "TRON (TRC20)",
    },
  };

  const info = addresses[currency];
  res.json({ ...info, currency });
});

export { formatTx };
export default router;
