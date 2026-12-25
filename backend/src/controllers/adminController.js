import bcrypt from "bcryptjs";
import { deleteCloudinaryAsset } from "../config/cloudinary.js";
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
import { importDefaultData } from "../services/importDefaults.js";

const CLEANUP_TARGETS = {
  events: {
    Model: Event,
    urlKey: "poster",
    publicIdKey: "posterPublicId",
    filterKey: "status", // e.g. "past"
  },
  gallery: {
    Model: GalleryItem,
    urlKey: "imageUrl",
    publicIdKey: "imagePublicId",
    filterKey: "date",
  },
  ec_members: {
    Model: ECMember,
    urlKey: "photo",
    publicIdKey: "photoPublicId",
    filterKey: "session", // e.g. "2025-2026"
  },
  achievements: {
    Model: Achievement,
    urlKey: "imageUrl",
    publicIdKey: "imagePublicId",
    filterKey: "year", // e.g. "2025"
  },
};

export async function listUsers(req, res) {
  try {
    const search = String(req.query.search || "").trim();
    const roleFilter = String(req.query.role || "").trim();
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(5, Number.parseInt(req.query.limit, 10) || 15)
    );
    const filter = {};

    if (search) {
      filter.$or = [
        { email: { $regex: search, $options: "i" } },
        { name: { $regex: search, $options: "i" } },
      ];
    }
    if (roleFilter === "staff") {
      filter.role = { $in: ["superadmin", "admin", "editor"] };
    } else if (roleFilter && ROLES.includes(roleFilter)) {
      filter.role = roleFilter;
    }

    const [total, users, countsAgg] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    ]);

    const roleCounts = {
      all: 0,
      superadmin: 0,
      admin: 0,
      editor: 0,
      member: 0,
      staff: 0,
    };
    countsAgg.forEach((row) => {
      if (row._id && row._id in roleCounts) {
        roleCounts[row._id] = row.count;
      }
      roleCounts.all += row.count;
      if (["superadmin", "admin", "editor"].includes(row._id)) {
        roleCounts.staff += row.count;
      }
    });

    const totalPages = Math.max(1, Math.ceil(total / limit));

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
      total,
      page: Math.min(page, totalPages),
      limit,
      totalPages,
      roleCounts,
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
      const nextPerms = {
        ...(target.permissions?.toObject?.() || target.permissions || {}),
      };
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

/**
 * Superadmin-only yearly/archive dual cleanup (MongoDB + Cloudinary).
 * Supports `dryRun: true` preview. Live deletion requires password re-entry
 * and exact phrase confirmation: `DELETE <TARGET>`.
 */
export async function cleanupArchive(req, res) {
  try {
    const {
      target,
      filterValue = "",
      dryRun = true,
      confirmPassword = "",
      confirmPhrase = "",
    } = req.body || {};

    const config = CLEANUP_TARGETS[target];
    if (!config) {
      return res.status(400).json({
        error: "Invalid cleanup target. Choose events, gallery, ec_members, or achievements.",
      });
    }

    const filter = {};
    const trimmed = String(filterValue || "").trim();
    if (trimmed) {
      if (target === "events") {
        filter.status = trimmed;
      } else {
        filter[config.filterKey] = { $regex: trimmed, $options: "i" };
      }
    }

    const docs = await config.Model.find(filter).lean();
    const assetRefs = docs
      .map(
        (d) =>
          d[config.publicIdKey] ||
          (d[config.urlKey] && String(d[config.urlKey]).includes("res.cloudinary.com")
            ? d[config.urlKey]
            : "")
      )
      .filter(Boolean);

    if (dryRun) {
      return res.json({
        dryRun: true,
        target,
        filterValue: trimmed,
        matchingRecords: docs.length,
        matchingCloudinaryAssets: assetRefs.length,
      });
    }

    // Strict live-deletion verification
    const expectedPhrase = `DELETE ${target.toUpperCase()}`;
    if (String(confirmPhrase).trim() !== expectedPhrase) {
      return res.status(400).json({
        error: `Confirmation phrase mismatch. Type "${expectedPhrase}" exactly.`,
      });
    }

    const freshAdmin = await User.findById(req.user._id).select("+passwordHash");
    if (!freshAdmin?.passwordHash) {
      return res.status(400).json({
        error:
          "Password re-verification requires a local password set on your superadmin account.",
      });
    }
    const passwordOk = await bcrypt.compare(
      String(confirmPassword || ""),
      freshAdmin.passwordHash
    );
    if (!passwordOk) {
      return res.status(401).json({ error: "Incorrect superadmin password." });
    }

    // Delete Cloudinary assets first
    const cloudResults = await Promise.allSettled(
      assetRefs.map((ref) => deleteCloudinaryAsset(ref))
    );
    const deletedAssets = cloudResults.filter(
      (r) => r.status === "fulfilled" && r.value?.deleted
    ).length;
    const failedAssets = assetRefs.length - deletedAssets;

    // Delete matching MongoDB records
    const deleteResult = await config.Model.deleteMany(filter);

    return res.json({
      dryRun: false,
      target,
      deletedRecords: deleteResult.deletedCount,
      deletedAssets,
      failedAssets,
    });
  } catch (err) {
    console.error("cleanupArchive error:", err);
    return res.status(500).json({ error: "Cleanup failed" });
  }
}

/**
 * Superadmin-only one-click import of real branch data (safe / non-destructive).
 */
export async function importDefaults(_req, res) {
  try {
    const summary = await importDefaultData();
    return res.json({ ok: true, summary });
  } catch (err) {
    console.error("importDefaults error:", err);
    return res.status(500).json({ error: "Failed to import default data" });
  }
}


export async function listActivityLogs(req, res) {
  try {
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    const ActivityLog = (await import("../models/ActivityLog.js")).default;
    const items = await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load activity logs" });
  }
}
