import { Router } from "express";
import { db } from "@workspace/db";
import { ajoCirclesTable, ajoMembersTable, ajoRatingsTable, usersTable, walletsTable, transactionsTable } from "@workspace/db";
import { eq, and, avg, sql } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { requireAuth } from "../lib/auth";

const router = Router();

async function getCircleWithMembers(circleId: number, userId?: number) {
  const [circle] = await db.select().from(ajoCirclesTable).where(eq(ajoCirclesTable.id, circleId));
  if (!circle) return null;

  const [host] = await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName })
    .from(usersTable).where(eq(usersTable.id, circle.hostId));

  const members = await db
    .select({
      id: ajoMembersTable.id,
      userId: ajoMembersTable.userId,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      position: ajoMembersTable.position,
      hasContributed: ajoMembersTable.hasContributed,
      joinedAt: ajoMembersTable.joinedAt,
    })
    .from(ajoMembersTable)
    .innerJoin(usersTable, eq(ajoMembersTable.userId, usersTable.id))
    .where(eq(ajoMembersTable.ajoCircleId, circleId));

  const ratingResult = await db
    .select({ avg: avg(ajoRatingsTable.rating) })
    .from(ajoRatingsTable)
    .where(eq(ajoRatingsTable.ajoCircleId, circleId));

  return {
    id: circle.id,
    hostId: circle.hostId,
    hostName: host ? `${host.firstName} ${host.lastName}` : "Unknown",
    name: circle.name,
    description: circle.description ?? null,
    contributionAmount: parseFloat(circle.contributionAmount as unknown as string),
    frequency: circle.frequency,
    maxMembers: circle.maxMembers,
    currentMembers: circle.currentMembers,
    status: circle.status,
    nextPayoutDate: circle.nextPayoutDate?.toISOString() ?? null,
    currentPayoutUserId: circle.currentPayoutUserId ?? null,
    members: members.map((m) => ({
      id: m.id,
      userId: m.userId,
      firstName: m.firstName,
      lastName: m.lastName,
      position: m.position,
      hasContributed: m.hasContributed,
      joinedAt: m.joinedAt.toISOString(),
    })),
    averageRating: parseFloat((ratingResult[0]?.avg as unknown as string) ?? "0") || 0,
    createdAt: circle.createdAt.toISOString(),
  };
}

router.get("/ajo", requireAuth, async (req, res): Promise<void> => {
  const circles = await db.select().from(ajoCirclesTable).orderBy(ajoCirclesTable.createdAt);

  const result = await Promise.all(
    circles.map((c) => getCircleWithMembers(c.id))
  );

  res.json(result.filter(Boolean));
});

router.post("/ajo", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { name, description, contributionAmount, frequency, maxMembers, startDate } = req.body;

  if (!name || !contributionAmount || !frequency || !maxMembers) {
    res.status(400).json({ error: "name, contributionAmount, frequency, and maxMembers are required" });
    return;
  }

  if (!["weekly", "biweekly", "monthly"].includes(frequency)) {
    res.status(400).json({ error: "frequency must be weekly, biweekly, or monthly" });
    return;
  }

  const [circle] = await db.insert(ajoCirclesTable).values({
    hostId: user.id,
    name,
    description: description || null,
    contributionAmount: contributionAmount.toString(),
    frequency,
    maxMembers,
    currentMembers: 1,
    startDate: startDate ? new Date(startDate) : null,
  }).returning();

  // Host auto-joins as member #1
  await db.insert(ajoMembersTable).values({
    ajoCircleId: circle.id,
    userId: user.id,
    position: 1,
  });

  const full = await getCircleWithMembers(circle.id);
  res.status(201).json(full);
});

router.get("/ajo/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const circle = await getCircleWithMembers(id);
  if (!circle) {
    res.status(404).json({ error: "Ajo circle not found" });
    return;
  }

  res.json(circle);
});

router.post("/ajo/:id/join", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [circle] = await db.select().from(ajoCirclesTable).where(eq(ajoCirclesTable.id, id));
  if (!circle) {
    res.status(404).json({ error: "Ajo circle not found" });
    return;
  }

  if (circle.status !== "open") {
    res.status(400).json({ error: "This circle is no longer accepting members" });
    return;
  }

  if (circle.currentMembers >= circle.maxMembers) {
    res.status(400).json({ error: "Circle is full" });
    return;
  }

  // Check already joined
  const [existing] = await db.select().from(ajoMembersTable)
    .where(and(eq(ajoMembersTable.ajoCircleId, id), eq(ajoMembersTable.userId, user.id)));

  if (existing) {
    res.status(400).json({ error: "Already a member of this circle" });
    return;
  }

  const position = circle.currentMembers + 1;
  await db.insert(ajoMembersTable).values({
    ajoCircleId: id,
    userId: user.id,
    position,
  });

  const newCount = circle.currentMembers + 1;
  let newStatus = circle.status;
  if (newCount >= circle.maxMembers) newStatus = "active";

  await db.update(ajoCirclesTable)
    .set({ currentMembers: newCount, status: newStatus })
    .where(eq(ajoCirclesTable.id, id));

  const full = await getCircleWithMembers(id);
  res.json(full);
});

router.post("/ajo/:id/leave", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [circle] = await db.select().from(ajoCirclesTable).where(eq(ajoCirclesTable.id, id));
  if (!circle) {
    res.status(404).json({ error: "Circle not found" });
    return;
  }

  if (circle.hostId === user.id) {
    res.status(400).json({ error: "Host cannot leave their own circle" });
    return;
  }

  if (circle.status === "active") {
    res.status(400).json({ error: "Cannot leave an active circle" });
    return;
  }

  await db.delete(ajoMembersTable)
    .where(and(eq(ajoMembersTable.ajoCircleId, id), eq(ajoMembersTable.userId, user.id)));

  await db.update(ajoCirclesTable)
    .set({ currentMembers: circle.currentMembers - 1 })
    .where(eq(ajoCirclesTable.id, id));

  res.json({ message: "Left the circle successfully" });
});

router.get("/ajo/:id/ratings", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const ratings = await db
    .select({
      id: ajoRatingsTable.id,
      ajoCircleId: ajoRatingsTable.ajoCircleId,
      userId: ajoRatingsTable.userId,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
      rating: ajoRatingsTable.rating,
      comment: ajoRatingsTable.comment,
      createdAt: ajoRatingsTable.createdAt,
    })
    .from(ajoRatingsTable)
    .innerJoin(usersTable, eq(ajoRatingsTable.userId, usersTable.id))
    .where(eq(ajoRatingsTable.ajoCircleId, id));

  res.json(ratings.map((r) => ({
    id: r.id,
    ajoCircleId: r.ajoCircleId,
    userId: r.userId,
    raterName: `${r.firstName} ${r.lastName}`,
    rating: r.rating,
    comment: r.comment ?? null,
    createdAt: r.createdAt.toISOString(),
  })));
});

router.post("/ajo/:id/ratings", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    res.status(400).json({ error: "Rating must be between 1 and 5" });
    return;
  }

  const [circle] = await db.select().from(ajoCirclesTable).where(eq(ajoCirclesTable.id, id));
  if (!circle) {
    res.status(404).json({ error: "Circle not found" });
    return;
  }

  const [existing] = await db.select().from(ajoRatingsTable)
    .where(and(eq(ajoRatingsTable.ajoCircleId, id), eq(ajoRatingsTable.userId, user.id)));

  let r;
  if (existing) {
    const [updated] = await db.update(ajoRatingsTable)
      .set({ rating, comment: comment || null })
      .where(eq(ajoRatingsTable.id, existing.id))
      .returning();
    r = updated;
  } else {
    const [created] = await db.insert(ajoRatingsTable).values({
      ajoCircleId: id,
      userId: user.id,
      rating,
      comment: comment || null,
    }).returning();
    r = created;
  }

  const [usr] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));

  res.status(201).json({
    id: r.id,
    ajoCircleId: r.ajoCircleId,
    userId: r.userId,
    raterName: `${usr.firstName} ${usr.lastName}`,
    rating: r.rating,
    comment: r.comment ?? null,
    createdAt: r.createdAt.toISOString(),
  });
});

export default router;
