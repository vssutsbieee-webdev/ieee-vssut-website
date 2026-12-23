import { Router } from "express";
import {
  createCollectionController,
  createSingletonController,
} from "../controllers/contentController.js";
import { requirePermission, verifyAuth } from "../middleware/auth.js";
import AboutContent from "../models/AboutContent.js";
import Achievement from "../models/Achievement.js";
import ContactInfo from "../models/ContactInfo.js";
import ECMember from "../models/ECMember.js";
import Event from "../models/Event.js";
import GalleryItem from "../models/GalleryItem.js";
import HomeContent from "../models/HomeContent.js";
import Society from "../models/Society.js";

const router = Router();

// Singleton content routes
const homeCtrl = createSingletonController(HomeContent);
router.get("/home", homeCtrl.get);
router.put("/home", verifyAuth, requirePermission("home"), homeCtrl.upsert);

const aboutCtrl = createSingletonController(AboutContent);
router.get("/about", aboutCtrl.get);
router.put("/about", verifyAuth, requirePermission("about"), aboutCtrl.upsert);

const contactCtrl = createSingletonController(ContactInfo);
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
});
mountCollection("/events", Event, "events", {
  sortBy: { order: 1, createdAt: -1 },
  societyField: "managedBy",
});
mountCollection("/societies", Society, "societies", {
  sortBy: { order: 1, name: 1 },
  societyField: "code",
});
mountCollection("/gallery", GalleryItem, "gallery", {
  sortBy: { order: 1, createdAt: -1 },
});
mountCollection("/achievements", Achievement, "achievements", {
  sortBy: { order: 1, year: -1, createdAt: -1 },
});

export default router;
