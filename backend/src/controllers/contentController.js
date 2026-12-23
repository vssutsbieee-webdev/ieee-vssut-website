import mongoose from "mongoose";
import { isSocietyAllowed } from "../middleware/auth.js";

/**
 * Generates standard CRUD controllers for singleton docs (`HomeContent`, `AboutContent`, `ContactInfo`).
 */
export function createSingletonController(Model, key = "main") {
  return {
    get: async (_req, res) => {
      try {
        const doc = await Model.findOne({ key }).lean();
        return res.json({ data: doc || null });
      } catch (err) {
        console.error(`${Model.modelName}.get error:`, err);
        return res.status(500).json({ error: "Failed to load content" });
      }
    },
    upsert: async (req, res) => {
      try {
        const payload = { ...req.body, key };
        delete payload._id;
        delete payload.__v;
        const doc = await Model.findOneAndUpdate(
          { key },
          { $set: payload },
          { new: true, upsert: true, runValidators: true }
        );
        return res.json({ data: doc });
      } catch (err) {
        console.error(`${Model.modelName}.upsert error:`, err);
        return res.status(400).json({ error: err.message || "Update failed" });
      }
    },
  };
}

/**
 * Generates standard CRUD controllers for collection models.
 */
export function createCollectionController(Model, options = {}) {
  const { sortBy = { order: 1, createdAt: -1 }, societyField = null } = options;

  return {
    list: async (req, res) => {
      try {
        const filter = {};
        if (req.query.status) filter.status = req.query.status;
        if (req.query.category) filter.category = req.query.category;
        if (req.query.section) filter.section = req.query.section;
        if (req.query.groupKey) filter.groupKey = req.query.groupKey;
        const items = await Model.find(filter).sort(sortBy).lean();
        return res.json({ items });
      } catch (err) {
        console.error(`${Model.modelName}.list error:`, err);
        return res.status(500).json({ error: "Failed to load records" });
      }
    },

    getByIdOrSlug: async (req, res) => {
      try {
        const { id } = req.params;
        let item = null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          item = await Model.findById(id).lean();
        }
        if (!item && Model.schema.path("slug")) {
          item = await Model.findOne({ slug: id }).lean();
        }
        if (!item) {
          return res.status(404).json({ error: "Record not found" });
        }
        return res.json({ item });
      } catch (err) {
        console.error(`${Model.modelName}.getByIdOrSlug error:`, err);
        return res.status(500).json({ error: "Failed to load record" });
      }
    },

    create: async (req, res) => {
      try {
        if (societyField) {
          const val = req.body[societyField];
          const targets = Array.isArray(val) ? val : [val];
          if (!isSocietyAllowed(req.user, targets)) {
            return res
              .status(403)
              .json({ error: "Not permitted for this society/community" });
          }
        }
        const payload = { ...req.body };
        delete payload._id;
        delete payload.__v;
        const item = await Model.create(payload);
        return res.status(201).json({ item });
      } catch (err) {
        console.error(`${Model.modelName}.create error:`, err);
        return res.status(400).json({ error: err.message || "Create failed" });
      }
    },

    update: async (req, res) => {
      try {
        const existing = await Model.findById(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Record not found" });
        }
        if (societyField) {
          const val = existing[societyField];
          const targets = Array.isArray(val) ? val : [val];
          if (!isSocietyAllowed(req.user, targets)) {
            return res
              .status(403)
              .json({ error: "Not permitted for this society/community" });
          }
        }
        const payload = { ...req.body };
        delete payload._id;
        delete payload.__v;
        Object.assign(existing, payload);
        await existing.save();
        return res.json({ item: existing });
      } catch (err) {
        console.error(`${Model.modelName}.update error:`, err);
        return res.status(400).json({ error: err.message || "Update failed" });
      }
    },

    remove: async (req, res) => {
      try {
        const existing = await Model.findById(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Record not found" });
        }
        if (societyField) {
          const val = existing[societyField];
          const targets = Array.isArray(val) ? val : [val];
          if (!isSocietyAllowed(req.user, targets)) {
            return res
              .status(403)
              .json({ error: "Not permitted for this society/community" });
          }
        }
        await existing.deleteOne();
        return res.json({ message: "Deleted", id: req.params.id });
      } catch (err) {
        console.error(`${Model.modelName}.remove error:`, err);
        return res.status(500).json({ error: "Delete failed" });
      }
    },
  };
}
