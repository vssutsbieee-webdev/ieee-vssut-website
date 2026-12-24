import { pathToFileURL } from "node:url";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import { bootstrapSuperAdmins } from "./config/bootstrapSuperAdmins.js";
import { connectDB } from "./config/db.js";
import adminRoutes from "./routes/adminRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import contactMessageRoutes from "./routes/contactMessageRoutes.js";
import contentRoutes from "./routes/contentRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import { isEmailConfigured } from "./services/emailService.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");

// Basic HTTP security headers (compatible with Google Identity Services popups)
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  next();
});

const defaultOrigins = [
  "https://ieeevssutsb.pages.dev",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];
const envOrigins = (process.env.FRONTEND_URL || process.env.CORS_ORIGINS || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

app.set("trust proxy", 1);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

// Zero-body keep-alive endpoint to minimize Render egress
app.head("/api/ping", (_req, res) => {
  res.status(204).end();
});

app.get("/api/ping", (_req, res) => {
  res.status(204).end();
});

app.get("/api/health", (_req, res) => {
  const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    status: "ok",
    service: "ieee-vssut-backend",
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    db: dbStates[mongoose.connection.readyState] || "unknown",
    emailConfigured: isEmailConfigured(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api", contactMessageRoutes);
app.use("/api", registrationRoutes);
app.use("/api", teamRoutes);
app.use("/api", certificateRoutes);
app.use("/api", announcementRoutes);
app.use("/api", newsletterRoutes);
app.use("/api", communityRoutes);
app.use("/api", contentRoutes);

// Global error fallback
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

async function start() {
  const connected = await connectDB();
  if (connected) {
    await bootstrapSuperAdmins();
  }

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
    console.log(`Allowed CORS origins: ${allowedOrigins.join(", ")}`);
  });
}

export { app };

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}
