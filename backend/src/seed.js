import dotenv from "dotenv";
import mongoose from "mongoose";
import { bootstrapSuperAdmins } from "./config/bootstrapSuperAdmins.js";
import { connectDB } from "./config/db.js";
import { importDefaultData } from "./services/importDefaults.js";

dotenv.config();

async function runSeed() {
  if (!process.env.MONGO_URI) {
    console.error("Error: MONGO_URI is not set in backend/.env");
    process.exit(1);
  }

  await connectDB();
  await bootstrapSuperAdmins();

  const summary = await importDefaultData();
  console.log("Import summary:", summary);
  console.log("Seed complete!");
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
