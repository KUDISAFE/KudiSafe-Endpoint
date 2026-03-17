import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { db } from "@workspace/db";
import { filesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

const uploadsDir = "/home/runner/workspace/uploads/files";
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
const kycDir = "/home/runner/workspace/uploads/kyc";
if (!fs.existsSync(kycDir)) fs.mkdirSync(kycDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
});

function formatFile(f: typeof filesTable.$inferSelect) {
  return {
    id: f.id,
    userId: f.userId,
    vaultId: f.vaultId ?? null,
    filename: f.filename,
    originalName: f.originalName,
    mimeType: f.mimeType,
    size: f.size,
    selfDestructAt: f.selfDestructAt?.toISOString() ?? null,
    createdAt: f.createdAt.toISOString(),
  };
}

router.get("/files", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const files = await db.select().from(filesTable).where(eq(filesTable.userId, user.id));
  res.json(files.map(formatFile));
});

router.post("/files", requireAuth, upload.single("file"), async (req, res): Promise<void> => {
  const user = (req as any).user;
  const file = req.file;

  if (!file) {
    res.status(400).json({ error: "File is required" });
    return;
  }

  const vaultId = req.body.vaultId ? parseInt(req.body.vaultId, 10) : null;
  const selfDestructDays = req.body.selfDestructDays ? parseInt(req.body.selfDestructDays, 10) : null;

  let selfDestructAt: Date | null = null;
  if (selfDestructDays && selfDestructDays > 0) {
    selfDestructAt = new Date();
    selfDestructAt.setDate(selfDestructAt.getDate() + selfDestructDays);
  }

  const [saved] = await db.insert(filesTable).values({
    userId: user.id,
    vaultId: vaultId ?? undefined,
    filename: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    selfDestructAt: selfDestructAt ?? undefined,
  }).returning();

  res.status(201).json(formatFile(saved));
});

router.get("/files/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [file] = await db.select().from(filesTable)
    .where(and(eq(filesTable.id, id), eq(filesTable.userId, user.id)));

  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  res.json(formatFile(file));
});

router.delete("/files/:id", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [file] = await db.select().from(filesTable)
    .where(and(eq(filesTable.id, id), eq(filesTable.userId, user.id)));

  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }

  const filePath = path.join(uploadsDir, file.filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

  await db.delete(filesTable).where(eq(filesTable.id, id));
  res.sendStatus(204);
});

export default router;
