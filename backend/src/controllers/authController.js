import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import { deleteCloudinaryAsset } from "../config/cloudinary.js";
import { buildEmptyPermissions } from "../constants/permissions.js";
import User from "../models/User.js";
import { sendEmail } from "../services/emailService.js";

const googleClient = new OAuth2Client();

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set");
  }
  return jwt.sign({ sub: user._id.toString(), role: user.role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function setAuthCookie(res, token) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

export async function register(req, res) {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: "Name, email, and password are required" });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "Password must be at least 8 characters long" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      authProvider: "local",
      role: "member",
      permissions: buildEmptyPermissions(),
      allowedSocieties: [],
    });

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.status(201).json({ token, user: user.toSafeJSON() });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Registration failed" });
  }
}

export async function login(req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !user.passwordHash) {
      return res.status(401).json({
        error:
          "Invalid email or password (if you signed up with Google, use Google Sign-In)",
      });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ token, user: user.toSafeJSON() });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Login failed" });
  }
}

export async function googleAuth(req, res) {
  try {
    const { credential } = req.body;
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
      return res
        .status(503)
        .json({ error: "Google OAuth is not configured on the server" });
    }
    if (!credential) {
      return res.status(400).json({ error: "Missing Google credential token" });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    if (!payload?.email) {
      return res.status(401).json({ error: "Unable to verify Google account" });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        googleId: payload.sub,
        authProvider: "google",
        avatar: payload.picture || "",
        role: "member",
        permissions: buildEmptyPermissions(),
        allowedSocieties: [],
      });
    } else {
      let changed = false;
      if (!user.googleId) {
        user.googleId = payload.sub;
        user.authProvider = user.authProvider === "local" ? "both" : "google";
        changed = true;
      }
      if (!user.avatar && payload.picture) {
        user.avatar = payload.picture;
        changed = true;
      }
      if (changed) await user.save();
    }

    const token = signToken(user);
    setAuthCookie(res, token);
    return res.json({ token, user: user.toSafeJSON() });
  } catch (err) {
    console.error("Google auth error:", err);
    return res.status(401).json({ error: "Google authentication failed" });
  }
}

export function logout(_req, res) {
  const isProd = process.env.NODE_ENV === "production";
  res.clearCookie("token", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  });
  return res.json({ message: "Logged out" });
}

export function me(req, res) {
  return res.json({ user: req.user.toSafeJSON() });
}

export async function updateProfile(req, res) {
  try {
    const oldAvatarPublicId = req.user.avatarPublicId || "";
    const oldAvatarUrl = req.user.avatar || "";

    const allowedUpdates = [
      "name",
      "avatar",
      "avatarPublicId",
      "ieeeMemberId",
      "bio",
    ];
    for (const field of allowedUpdates) {
      if (req.body[field] !== undefined) {
        req.user[field] = String(req.body[field]).trim();
      }
    }
    if (!req.user.name) {
      return res.status(400).json({ error: "Name cannot be empty" });
    }
    await req.user.save();

    // Clean up replaced or cleared avatar in Cloudinary
    const changed =
      req.user.avatarPublicId !== oldAvatarPublicId ||
      req.user.avatar !== oldAvatarUrl;
    if (changed && (oldAvatarPublicId || oldAvatarUrl)) {
      await deleteCloudinaryAsset(oldAvatarPublicId || oldAvatarUrl);
    }

    return res.json({ user: req.user.toSafeJSON() });
  } catch (err) {
    console.error("Profile update error:", err);
    return res.status(500).json({ error: "Failed to update profile" });
  }
}


export async function requestSecondaryEmailVerification(req, res) {
  try {
    const cleanEmail = String(req.body?.secondaryEmail || "")
      .trim()
      .toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "Valid secondary email is required" });
    }
    if (cleanEmail === req.user.email) {
      return res
        .status(400)
        .json({ error: "Secondary email must differ from primary email" });
    }

    const token = crypto.randomBytes(24).toString("hex");
    await User.findByIdAndUpdate(req.user._id, {
      secondaryEmail: cleanEmail,
      secondaryEmailVerified: false,
      secondaryEmailToken: token,
      secondaryEmailTokenExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    await sendEmail({
      to: cleanEmail,
      subject: "Verify your secondary email — IEEE VSSUT SB",
      html: `<p>Use this verification token to confirm your secondary email:</p><p><code>${token}</code></p>`,
    });

    return res.json({
      message: "Verification email sent to secondary address",
      secondaryEmail: cleanEmail,
    });
  } catch (err) {
    return res
      .status(500)
      .json({ error: "Failed to initiate secondary email verification" });
  }
}

export async function verifySecondaryEmail(req, res) {
  try {
    const token = String(req.query.token || req.body?.token || "").trim();
    if (!token) {
      return res.status(400).json({ error: "Verification token is required" });
    }

    const user = await User.findOne({ secondaryEmailToken: token }).select(
      "+secondaryEmailToken +secondaryEmailTokenExpires"
    );
    if (!user) {
      return res.status(404).json({ error: "Invalid verification token" });
    }
    if (
      user.secondaryEmailTokenExpires &&
      user.secondaryEmailTokenExpires < new Date()
    ) {
      return res.status(400).json({ error: "Verification token expired" });
    }

    user.secondaryEmailVerified = true;
    user.secondaryEmailToken = "";
    user.secondaryEmailTokenExpires = null;
    await user.save();

    return res.json({
      message: "Secondary email verified",
      user: user.toSafeJSON(),
    });
  } catch (err) {
    return res.status(500).json({ error: "Verification failed" });
  }
}
