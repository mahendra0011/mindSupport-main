import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { getMongoOptions, MONGODB_DATABASE, MONGODB_URI } from "../src/config/env.js";
import { seedDatabase } from "../src/database/seed.js";
import { User } from "../src/models/index.js";

const DEMO_ADMIN_EMAIL = "admin@demo.mindsupport.com";
const DEMO_ADMIN_PASSWORD = "Admin@123";
const DEMO_ADMIN_NAME = "Demo Admin";
const DEMO_USER_EMAIL = "user@demo.mindsupport.com";
const DEMO_USER_PASSWORD = "User@123";
const DEMO_USER_NAME = "Demo User";
// Demo counsellor (uses a seeded approved counsellor email from seed.js)
const DEMO_COUNSELLOR_EMAIL = "aisha.mehra@mindsupport.seed";
const DEMO_COUNSELLOR_PASSWORD = "Counsellor@123";

async function main() {
  process.env.ADMIN_EMAIL = DEMO_ADMIN_EMAIL;
  process.env.ADMIN_PASSWORD = DEMO_ADMIN_PASSWORD;
  process.env.ADMIN_NAME = DEMO_ADMIN_NAME;

  await mongoose.connect(MONGODB_URI, getMongoOptions({ serverSelectionTimeoutMS: 15000 }));

  const summary = await seedDatabase();

  const userHash = await bcrypt.hash(DEMO_USER_PASSWORD, 12);
  await User.updateOne(
    { email: DEMO_USER_EMAIL },
    {
      $set: {
        name: DEMO_USER_NAME,
        email: DEMO_USER_EMAIL,
        username: "demouser",
        passwordHash: userHash,
        role: "user",
        status: "active",
        otpVerified: true,
        otpVerifiedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  // Set a known password for the demo counsellor
  const counsellorHash = await bcrypt.hash(DEMO_COUNSELLOR_PASSWORD, 12);
  await User.updateOne(
    { email: DEMO_COUNSELLOR_EMAIL },
    { $set: { passwordHash: counsellorHash } }
  );

  const userCount = await User.countDocuments();
  const totalCollections = Object.entries(summary.collections).sort(([a], [b]) => a.localeCompare(b));

  console.log("");
  console.log("=".repeat(54));
  console.log("  MindSupport Demo Data Seeded Successfully!");
  console.log("=".repeat(54));
  console.log(`  Database : ${MONGODB_DATABASE}`);
  console.log(`  Admin    : ${DEMO_ADMIN_EMAIL} / ${DEMO_ADMIN_PASSWORD}`);
  console.log(`  User     : ${DEMO_USER_EMAIL} / ${DEMO_USER_PASSWORD}`);
  console.log(`  Counsellor : ${DEMO_COUNSELLOR_EMAIL} / ${DEMO_COUNSELLOR_PASSWORD}`);
  console.log(`  Users    : ${userCount} total (admin, users, counsellors)`);
  console.log("  Collections:");
  for (const [name, count] of totalCollections) {
    console.log(`    - ${name}: ${count}`);
  }
  console.log("=".repeat(54));

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Error:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
