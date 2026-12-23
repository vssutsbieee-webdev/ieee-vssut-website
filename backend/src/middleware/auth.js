import jwt from "jsonwebtoken";
import User from "../models/User.js";

function extractToken(req) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  return null;
}

/**
 * Verifies JWT from Authorization header or HTTP-only cookie
 * and loads fresh user permissions from MongoDB.
 */
export async function verifyAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: "Server JWT_SECRET not configured" });
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ error: "User account no longer exists" });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired session token" });
  }
}

/**
 * Restricts route access to specified roles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient role permissions" });
    }
    return next();
  };
}

/**
 * Restricts content write operations to users with explicit permission
 * for `sectionKey` (or `superadmin`).
 */
export function requirePermission(sectionKey) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (req.user.role === "superadmin") {
      return next();
    }
    const allowed =
      req.user.permissions && Boolean(req.user.permissions[sectionKey]);
    if (!allowed) {
      return res.status(403).json({
        error: `You do not have permission to edit "${sectionKey}"`,
      });
    }
    return next();
  };
}

/**
 * Helper to verify optional society-level scoping for editors.
 */
export function isSocietyAllowed(user, targets = []) {
  if (!user || user.role === "superadmin") return true;
  if (!user.allowedSocieties || user.allowedSocieties.length === 0) return true;
  const normalizedAllowed = user.allowedSocieties.map((s) =>
    s.trim().toLowerCase()
  );
  return targets.some((t) =>
    normalizedAllowed.includes(String(t || "").trim().toLowerCase())
  );
}
