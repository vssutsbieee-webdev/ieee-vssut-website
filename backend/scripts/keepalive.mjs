/**
 * Lightweight Render keep-alive script.
 * Sends a HEAD request to /api/ping (204 No Content, 0-byte body) every 14 minutes
 * so Render's free tier does not spin down after 15 minutes of inactivity.
 *
 * Usage:
 *   RENDER_URL=https://your-backend.onrender.com node backend/scripts/keepalive.mjs
 */

const BASE_URL = (process.env.RENDER_URL || "").replace(/\/+$/, "");
const INTERVAL_MS = Number(process.env.PING_INTERVAL_MS || 14 * 60 * 1000);
const TIMEOUT_MS = 10_000;

if (!BASE_URL) {
  console.error("Missing RENDER_URL environment variable.");
  process.exit(1);
}

const PING_URL = `${BASE_URL}/api/ping`;

async function ping() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(PING_URL, {
      method: "HEAD",
      signal: controller.signal,
    });
    console.log(`[${new Date().toISOString()}] HEAD ${PING_URL} -> ${res.status}`);
  } catch (err) {
    console.warn(`[${new Date().toISOString()}] Ping failed: ${err.message}`);
  } finally {
    clearTimeout(timer);
  }
}

ping();
setInterval(ping, INTERVAL_MS);
