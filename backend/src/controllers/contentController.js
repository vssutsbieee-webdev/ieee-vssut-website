import mongoose from "mongoose";
import { deleteCloudinaryAsset } from "../config/cloudinary.js";
import { isSocietyAllowed } from "../middleware/auth.js";

function collectPublicIds(doc, mediaFields = [], arrayMediaFields = []) {
  const ids = [];
  if (!doc) return ids;

  for (const field of mediaFields) {
    const idVal = doc[field.publicIdKey];
    const urlVal = doc[field.urlKey];
    if (idVal) {
      ids.push(idVal);
    } else if (urlVal && String(urlVal).includes("res.cloudinary.com")) {
      ids.push(urlVal);
    }
  }

  for (const arrField of arrayMediaFields) {
    const arr = doc[arrField.arrayKey];
    if (Array.isArray(arr)) {
      for (const entry of arr) {
        const idVal = entry?.[arrField.publicIdKey];
        const urlVal = entry?.[arrField.urlKey];
        if (idVal) {
          ids.push(idVal);
        } else if (urlVal && String(urlVal).includes("res.cloudinary.com")) {
          ids.push(urlVal);
        }
      }
    }
  }

  return Array.from(new Set(ids.filter(Boolean)));
}

/**
 * Generates CRUD controllers for singleton docs (`HomeContent`, `AboutContent`, `ContactInfo`)
 * with automatic Cloudinary cleanup for replaced or removed images.
 */
export function createSingletonController(Model, options = {}) {
  const { key = "main", mediaFields = [], arrayMediaFields = [] } = options;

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
        const existing = await Model.findOne({ key }).lean();
        const oldIds = collectPublicIds(existing, mediaFields, arrayMediaFields);

        const payload = { ...req.body, key };
        delete payload._id;
        delete payload.__v;
        const doc = await Model.findOneAndUpdate(
          { key },
          { $set: payload },
          { new: true, upsert: true, runValidators: true }
        );

        const newIds = new Set(
          collectPublicIds(doc, mediaFields, arrayMediaFields)
        );
        const removedIds = oldIds.filter((id) => !newIds.has(id));
        if (removedIds.length > 0) {
          await Promise.allSettled(
            removedIds.map((id) => deleteCloudinaryAsset(id))
          );
        }

        return res.json({ data: doc });
      } catch (err) {
        console.error(`${Model.modelName}.upsert error:`, err);
        return res.status(400).json({ error: err.message || "Update failed" });
      }
    },
  };
}

/**
 * Generates CRUD controllers for collection models with automatic dual-delete
 * (MongoDB + Cloudinary) on delete and replaced-image cleanup on update.
 */
export function createCollectionController(Model, options = {}) {
  const {
    sortBy = { order: 1, createdAt: -1 },
    societyField = null,
    mediaFields = [],
    arrayMediaFields = [],
    transformDoc = null,
  } = options;

  return {
    list: async (req, res) => {
      try {
        const filter = {};
        if (req.query.category) filter.category = req.query.category;
        if (req.query.section) filter.section = req.query.section;
        if (req.query.groupKey) filter.groupKey = req.query.groupKey;
        let items = await Model.find(filter).sort(sortBy).lean();
        if (transformDoc) {
          items = items.map((doc) => transformDoc(doc));
        }
        if (req.query.status) {
          items = items.filter((doc) => doc.status === req.query.status);
        }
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
        if (transformDoc) {
          item = transformDoc(item);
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

        const oldIds = collectPublicIds(existing, mediaFields, arrayMediaFields);
        const payload = { ...req.body };
        delete payload._id;
        delete payload.__v;
        Object.assign(existing, payload);
        await existing.save();

        const newIds = new Set(
          collectPublicIds(existing, mediaFields, arrayMediaFields)
        );
        const removedIds = oldIds.filter((id) => !newIds.has(id));
        if (removedIds.length > 0) {
          await Promise.allSettled(
            removedIds.map((id) => deleteCloudinaryAsset(id))
          );
        }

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

        const assetIds = collectPublicIds(existing, mediaFields, arrayMediaFields);
        const assetResults = await Promise.allSettled(
          assetIds.map((id) => deleteCloudinaryAsset(id))
        );
        const deletedAssets = assetResults.filter(
          (r) => r.status === "fulfilled" && r.value?.deleted
        ).length;

        await existing.deleteOne();
        return res.json({
          message: "Deleted from MongoDB and Cloudinary",
          id: req.params.id,
          deletedAssets,
        });
      } catch (err) {
        console.error(`${Model.modelName}.remove error:`, err);
        return res.status(500).json({ error: "Delete failed" });
      }
    },
  };
}
