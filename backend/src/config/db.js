import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn("MONGO_URI not set — database features are disabled");
    return false;
  }
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");
  return true;
}
