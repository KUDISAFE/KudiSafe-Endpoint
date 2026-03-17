import { Router } from "express";
import multer from "multer";
import path from "path";
import { db } from "@workspace/db";
import { kycTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../lib/auth";

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "/home/runner/workspace/uploads/kyc");
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/jpg", "application/pdf"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and PDF files are allowed"));
    }
  },
});

function formatKyc(k: typeof kycTable.$inferSelect) {
  return {
    id: k.id,
    userId: k.userId,
    fullName: k.fullName ?? null,
    dateOfBirth: k.dateOfBirth ?? null,
    idType: k.idType ?? null,
    idDocumentUrl: k.idDocumentUrl ?? null,
    selfieUrl: k.selfieUrl ?? null,
    status: k.status,
    rejectionReason: k.rejectionReason ?? null,
    createdAt: k.createdAt.toISOString(),
    updatedAt: k.updatedAt?.toISOString() ?? null,
  };
}

router.get("/kyc", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const [kyc] = await db.select().from(kycTable).where(eq(kycTable.userId, user.id));

  if (!kyc) {
    // Create empty record
    const [created] = await db.insert(kycTable).values({ userId: user.id }).returning();
    res.json(formatKyc(created));
    return;
  }

  res.json(formatKyc(kyc));
});

router.post(
  "/kyc",
  requireAuth,
  upload.fields([{ name: "idDocument", maxCount: 1 }, { name: "selfie", maxCount: 1 }]),
  async (req, res): Promise<void> => {
    const user = (req as any).user;
    const { fullName, dateOfBirth, idType } = req.body;
    const files = req.files as Record<string, Express.Multer.File[]>;

    if (!fullName || !dateOfBirth || !idType) {
      res.status(400).json({ error: "fullName, dateOfBirth, and idType are required" });
      return;
    }

    const idDocumentUrl = files?.idDocument?.[0]
      ? `/api/files/kyc/${files.idDocument[0].filename}`
      : null;
    const selfieUrl = files?.selfie?.[0]
      ? `/api/files/kyc/${files.selfie[0].filename}`
      : null;

    const [existing] = await db.select().from(kycTable).where(eq(kycTable.userId, user.id));

    let kyc;
    if (existing && existing.status !== "rejected") {
      res.status(400).json({ error: "KYC already submitted or approved" });
      return;
    }

    if (existing) {
      const [updated] = await db.update(kycTable)
        .set({ fullName, dateOfBirth, idType, idDocumentUrl, selfieUrl, status: "pending", rejectionReason: null })
        .where(eq(kycTable.userId, user.id))
        .returning();
      kyc = updated;
    } else {
      const [created] = await db.insert(kycTable).values({
        userId: user.id,
        fullName,
        dateOfBirth,
        idType,
        idDocumentUrl,
        selfieUrl,
        status: "pending",
      }).returning();
      kyc = created;
    }

    res.status(201).json(formatKyc(kyc));
  }
);

export { formatKyc };
export default router;
