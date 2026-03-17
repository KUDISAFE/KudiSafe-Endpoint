import { db } from "@workspace/db";
import { usersTable, walletsTable, kycTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function seedAdmin() {
  const adminEmail = "admin@kudisafe.com";
  const adminPassword = "Admin@KudiSafe2024";

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, adminEmail));
  if (existing) {
    console.log("Admin already exists:", adminEmail);
    process.exit(0);
  }

  const hashed = await bcrypt.hash(adminPassword, 12);

  const [admin] = await db.insert(usersTable).values({
    email: adminEmail,
    password: hashed,
    firstName: "KudiSafe",
    lastName: "Admin",
    phone: "+2348000000000",
    role: "admin",
    kycStatus: "approved",
    referralCode: "ADMIN01",
  }).returning();

  await db.insert(walletsTable).values({ userId: admin.id });
  await db.insert(kycTable).values({ userId: admin.id, status: "approved" });

  console.log("Admin seeded successfully!");
  console.log("Email:", adminEmail);
  console.log("Password:", adminPassword);
  process.exit(0);
}

seedAdmin().catch(console.error);
