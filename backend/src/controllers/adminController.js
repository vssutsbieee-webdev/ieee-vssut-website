import {
  buildFullPermissions,
  PERMISSION_KEYS,
  ROLES,
} from "../constants/permissions.js";
import Achievement from "../models/Achievement.js";
import ECMember from "../models/ECMember.js";
import Event from "../models/Event.js";
import GalleryItem from "../models/GalleryItem.js";
import Society from "../models/Society.js";
import User from "../models/User.js";

export async function listUsers(req, res) {
  try {
    const search = String(req.query.search || "").trim();
    const roleFilter = String(req.query.role || "").trim();
    const filter = {};

    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
      ];
    }
    if (roleFilter && ROLES.includes(roleFilter)) {
      filter.role = roleFilter;
    }

    const users = await User.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({
      users: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        avatar: u.avatar || "",
        role: u.role,
        permissions: u.permissions,
        allowedSocieties: u.allowedSocieties || [],
        authProvider: u.authProvider,
        createdAt: u.createdAt,
      })),
    });
  } catch (err) {
    console.error("listUsers error:", err);
    return res.status(500).json({ error: "Failed to load users" });
  }
}

export async function updateUserAccess(req, res) {
  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ error: "User not found" });
    }

    // Protect superadmin accounts from being demoted by non-superadmins
    if (target.role === "superadmin" && req.user.role !== "superadmin") {
      return res
        .status(403)
        .json({ error: "Only a superadmin can modify another superadmin" });
    }

    const { role, permissions, allowedSocieties } = req.body;

    if (role !== undefined) {
      if (!["member", "editor", "admin", "superadmin"].includes(role)) {
        return res.status(400).json({ error: "Invalid role value" });
      }
      if (role === "superadmin" && req.user.role !== "superadmin") {
        return res
          .status(403)
          .json({ error: "Only a superadmin can assign the superadmin role" });
      }
      if (
        target._id.equals(req.user._id) &&
        target.role === "superadmin" &&
        role !== "superadmin"
      ) {
        return res
          .status(400)
          .json({ error: "You cannot demote your own superadmin account" });
      }
      target.role = role;
    }

    if (target.role === "superadmin") {
      target.permissions = buildFullPermissions();
    } else if (permissions && typeof permissions === "object") {
      const nextPerms = { ...(target.permissions?.toObject?.() || target.permissions || {}) };
      for (const key of PERMISSION_KEYS) {
        if (permissions[key] !== undefined) {
          nextPerms[key] = Boolean(permissions[key]);
        }
      }
      target.permissions = nextPerms;
    }

    if (Array.isArray(allowedSocieties)) {
      target.allowedSocieties = allowedSocieties
        .map((s) => String(s).trim())
        .filter(Boolean);
    }

    await target.save();
    return res.json({ user: target.toSafeJSON() });
  } catch (err) {
    console.error("updateUserAccess error:", err);
    return res.status(500).json({ error: "Failed to update user access" });
  }
}

export async function getAdminStats(_req, res) {
  try {
    const [users, events, ecMembers, societies, gallery, achievements] =
      await Promise.all([
        User.countDocuments(),
        Event.countDocuments(),
        ECMember.countDocuments(),
        Society.countDocuments(),
        GalleryItem.countDocuments(),
        Achievement.countDocuments(),
      ]);

    const roleCounts = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);

    return res.json({
      stats: {
        users,
        events,
        ecMembers,
        societies,
        gallery,
        achievements,
        roles: Object.fromEntries(roleCounts.map((r) => [r._id, r.count])),
      },
    });
  } catch (err) {
    console.error("getAdminStats error:", err);
    return res.status(500).json({ error: "Failed to load dashboard stats" });
  }
}
