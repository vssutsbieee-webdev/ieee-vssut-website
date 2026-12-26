import { Router } from "express";
import {
  createCollectionController,
  createSingletonController,
} from "../controllers/contentController.js";
import {
  requirePermission,
  requireRole,
  verifyAuth,
} from "../middleware/auth.js";
import AboutContent from "../models/AboutContent.js";
import Achievement from "../models/Achievement.js";
import Alumni from "../models/Alumni.js";
import BlogPost from "../models/BlogPost.js";
import ContactInfo from "../models/ContactInfo.js";
import { DEFAULT_DEVELOPERS } from "../data/defaultDevelopers.js";
import Developer from "../models/Developer.js";
import ECMember from "../models/ECMember.js";
import Event from "../models/Event.js";
import Festival from "../models/Festival.js";
import GalleryItem from "../models/GalleryItem.js";
import HomeContent from "../models/HomeContent.js";
import Notice from "../models/Notice.js";
import Society from "../models/Society.js";
import Sponsor from "../models/Sponsor.js";
import { enrichEventWithTiming } from "../utils/eventTiming.js";

const router = Router();

// Singleton content routes with Cloudinary cleanup
const homeCtrl = createSingletonController(HomeContent, {
  mediaFields: [{ urlKey: "overviewImageUrl", publicIdKey: "overviewImagePublicId" }],
  arrayMediaFields: [
    { arrayKey: "slides", urlKey: "imageUrl", publicIdKey: "imagePublicId" },
  ],
});
router.get("/home", homeCtrl.get);
router.put("/home", verifyAuth, requirePermission("home"), homeCtrl.upsert);

const aboutCtrl = createSingletonController(AboutContent, {
  mediaFields: [{ urlKey: "imageUrl", publicIdKey: "imagePublicId" }],
  arrayMediaFields: [
    { arrayKey: "messages", urlKey: "photo", publicIdKey: "photoPublicId" },
  ],
});
router.get("/about", aboutCtrl.get);
router.put("/about", verifyAuth, requirePermission("about"), aboutCtrl.upsert);

const contactCtrl = createSingletonController(ContactInfo, {
  mediaFields: [{ urlKey: "campusImageUrl", publicIdKey: "campusImagePublicId" }],
});
router.get("/contact", contactCtrl.get);
router.put(
  "/contact",
  verifyAuth,
  requirePermission("contact"),
  contactCtrl.upsert
);

// Helper to mount CRUD collection endpoints cleanly
function mountCollection(path, Model, permissionKey, options = {}) {
  const ctrl = createCollectionController(Model, options);
  router.get(path, ctrl.list);
  router.get(`${path}/:id`, ctrl.getByIdOrSlug);
  router.post(path, verifyAuth, requirePermission(permissionKey), ctrl.create);
  router.put(
    `${path}/:id`,
    verifyAuth,
    requirePermission(permissionKey),
    ctrl.update
  );
  router.delete(
    `${path}/:id`,
    verifyAuth,
    requirePermission(permissionKey),
    ctrl.remove
  );
}

mountCollection("/ec-members", ECMember, "ec_members", {
  sortBy: { section: 1, groupKey: 1, order: 1, createdAt: 1 },
  mediaFields: [{ urlKey: "photo", publicIdKey: "photoPublicId" }],
});
mountCollection("/events", Event, "events", {
  sortBy: { order: 1, createdAt: -1 },
  societyField: "managedBy",
  mediaFields: [{ urlKey: "poster", publicIdKey: "posterPublicId" }],
  arrayMediaFields: [
    { arrayKey: "images", urlKey: "url", publicIdKey: "publicId" },
  ],
  transformDoc: enrichEventWithTiming,
});
mountCollection("/festivals", Festival, "events", {
  sortBy: { order: 1, startDate: -1, createdAt: -1 },
  mediaFields: [{ urlKey: "posterUrl", publicIdKey: "posterPublicId" }],
});
mountCollection("/societies", Society, "societies", {
  sortBy: { order: 1, name: 1 },
  societyField: "code",
  mediaFields: [
    { urlKey: "logo", publicIdKey: "logoPublicId" },
    { urlKey: "logoDark", publicIdKey: "logoDarkPublicId" },
  ],
});
mountCollection("/gallery", GalleryItem, "gallery", {
  sortBy: { order: 1, createdAt: -1 },
  mediaFields: [{ urlKey: "imageUrl", publicIdKey: "imagePublicId" }],
});
mountCollection("/achievements", Achievement, "achievements", {
  sortBy: { order: 1, year: -1, createdAt: -1 },
  mediaFields: [{ urlKey: "imageUrl", publicIdKey: "imagePublicId" }],
});
mountCollection("/notices", Notice, "notices", {
  sortBy: { order: 1, createdAt: -1 },
  mediaFields: [{ urlKey: "imageUrl", publicIdKey: "imagePublicId" }],
});
mountCollection("/blogs", BlogPost, "home", {
  sortBy: { order: 1, publishedAt: -1 },
  mediaFields: [{ urlKey: "coverImage", publicIdKey: "coverImagePublicId" }],
});

const sponsorCtrl = createCollectionController(Sponsor, {
  sortBy: { order: 1, createdAt: 1 },
  mediaFields: [{ urlKey: "logo", publicIdKey: "logoPublicId" }],
});
router.get("/sponsors", sponsorCtrl.list);
router.get("/sponsors/:id", sponsorCtrl.getByIdOrSlug);
router.post(
  "/sponsors",
  verifyAuth,
  requireRole("superadmin", "admin"),
  sponsorCtrl.create
);
router.put(
  "/sponsors/:id",
  verifyAuth,
  requireRole("superadmin", "admin"),
  sponsorCtrl.update
);
router.delete(
  "/sponsors/:id",
  verifyAuth,
  requireRole("superadmin", "admin"),
  sponsorCtrl.remove
);

const developerCtrl = createCollectionController(Developer, {
  sortBy: { category: 1, order: 1, createdAt: 1 },
  mediaFields: [{ urlKey: "photo", publicIdKey: "photoPublicId" }],
});
router.get("/developers", developerCtrl.list);
router.get("/developers/:id", developerCtrl.getByIdOrSlug);
router.post(
  "/developers/seed",
  verifyAuth,
  requireRole("superadmin", "admin"),
  async (_req, res, next) => {
    try {
      let inserted = 0;
      for (const dev of DEFAULT_DEVELOPERS) {
        const exists = await Developer.findOne({
          name: dev.name,
          category: dev.category,
        });
        if (!exists) {
          await Developer.create(dev);
          inserted += 1;
        }
      }
      const items = await Developer.find().sort({
        category: 1,
        order: 1,
        createdAt: 1,
      });
      res.json({ inserted, items });
    } catch (err) {
      next(err);
    }
  }
);
router.post(
  "/developers",
  verifyAuth,
  requireRole("superadmin", "admin"),
  developerCtrl.create
);
router.put(
  "/developers/:id",
  verifyAuth,
  requireRole("superadmin", "admin"),
  developerCtrl.update
);
router.delete(
  "/developers/:id",
  verifyAuth,
  requireRole("superadmin", "admin"),
  developerCtrl.remove
);

const alumniCtrl = createCollectionController(Alumni, {
  sortBy: { order: 1, batch: -1, createdAt: -1 },
  mediaFields: [{ urlKey: "photo", publicIdKey: "photoPublicId" }],
});

// Public list returns only approved & visible alumni
router.get("/alumni", async (_req, res, next) => {
  try {
    const items = await Alumni.find({
      visible: { $ne: false },
      $or: [{ status: "approved" }, { status: { $exists: false } }],
    })
      .sort({ order: 1, batch: -1, createdAt: -1 })
      .lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// Admin list returns all alumni (pending, approved, rejected)
router.get(
  "/alumni/admin/all",
  verifyAuth,
  requireRole("superadmin", "admin"),
  alumniCtrl.list
);

// Logged-in alumnus fetches their own profile by email or userId
router.get("/alumni/me", verifyAuth, async (req, res, next) => {
  try {
    const email = String(req.user?.email || "").trim().toLowerCase();
    const item = await Alumni.findOne({
      $or: [{ userId: req.user._id }, ...(email ? [{ email }] : [])],
    }).lean();
    res.json({ item: item || null });
  } catch (err) {
    next(err);
  }
});

// Logged-in alumnus submits or updates their own profile (new submissions start as pending)
router.put("/alumni/me", verifyAuth, async (req, res, next) => {
  try {
    const email = String(req.user?.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: "Account email is required." });
    }
    const {
      name,
      batch,
      role,
      currentPosition,
      company,
      linkedin,
      advice,
      photo,
      photoPublicId,
    } = req.body || {};

    if (!String(name || "").trim()) {
      return res.status(400).json({ error: "Full name is required." });
    }

    const existing = await Alumni.findOne({
      $or: [{ userId: req.user._id }, { email }],
    });

    const payload = {
      name: String(name).trim(),
      email,
      userId: req.user._id,
      batch: String(batch || "").trim(),
      role: String(role || "").trim(),
      currentPosition: String(currentPosition || "").trim(),
      company: String(company || "").trim(),
      linkedin: String(linkedin || "").trim(),
      advice: String(advice || "").trim(),
      photo: String(photo || "").trim(),
      photoPublicId: String(photoPublicId || "").trim(),
      visible: true,
    };

    if (existing) {
      Object.assign(existing, payload);
      if (existing.status === "rejected") {
        existing.status = "pending";
      }
      await existing.save();
      return res.json({
        item: existing,
        message:
          existing.status === "approved"
            ? "Your alumni profile has been updated."
            : "Your alumni profile has been updated and is pending admin verification.",
      });
    }

    const created = await Alumni.create({
      ...payload,
      status: "pending",
    });
    return res.status(201).json({
      item: created,
      message: "Submitted! Your profile will appear on the website after admin verification.",
    });
  } catch (err) {
    next(err);
  }
});

// Admin approve / reject
router.patch(
  "/alumni/:id/status",
  verifyAuth,
  requireRole("superadmin", "admin"),
  async (req, res, next) => {
    try {
      const nextStatus = req.body?.status;
      if (!["approved", "rejected", "pending"].includes(nextStatus)) {
        return res.status(400).json({ error: "Invalid status." });
      }
      const item = await Alumni.findByIdAndUpdate(
        req.params.id,
        {
          status: nextStatus,
          verifiedAt: nextStatus === "approved" ? new Date() : null,
        },
        { new: true }
      );
      if (!item) return res.status(404).json({ error: "Alumni profile not found." });
      res.json({ item });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/alumni/:id", alumniCtrl.getByIdOrSlug);
router.post(
  "/alumni",
  verifyAuth,
  requireRole("superadmin", "admin"),
  alumniCtrl.create
);
router.put(
  "/alumni/:id",
  verifyAuth,
  requireRole("superadmin", "admin"),
  alumniCtrl.update
);
router.delete(
  "/alumni/:id",
  verifyAuth,
  requireRole("superadmin", "admin"),
  alumniCtrl.remove
);

export default router;
