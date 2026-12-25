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
import BlogPost from "../models/BlogPost.js";
import ContactInfo from "../models/ContactInfo.js";
import ECMember from "../models/ECMember.js";
import Event from "../models/Event.js";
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
mountCollection("/societies", Society, "societies", {
  sortBy: { order: 1, name: 1 },
  societyField: "code",
  mediaFields: [{ urlKey: "logo", publicIdKey: "logoPublicId" }],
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

export default router;
