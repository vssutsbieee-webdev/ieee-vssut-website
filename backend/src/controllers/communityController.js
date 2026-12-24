import College from "../models/College.js";
import TeamApplication from "../models/TeamApplication.js";
import { logActivity } from "../services/auditService.js";

export async function listColleges(req, res) {
  try {
    const q = String(req.query.q || "").trim();
    const filter = q
      ? { name: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }
      : {};
    const items = await College.find(filter).sort({ name: 1 }).limit(50).lean();
    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load colleges" });
  }
}

export async function createCollege(req, res) {
  try {
    const { name, code = "", city = "", state = "", type = "Engineering" } =
      req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: "College name is required" });
    }
    const college = await College.create({
      name: String(name).trim(),
      code: String(code).trim(),
      city: String(city).trim(),
      state: String(state).trim(),
      type: String(type).trim(),
    });
    await logActivity({
      req,
      action: "college.create",
      resourceType: "College",
      resourceId: college._id,
      details: { name: college.name },
    });
    return res.status(201).json({ item: college });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "College already exists" });
    }
    return res.status(400).json({ error: err.message || "Failed to add college" });
  }
}

export async function submitTeamApplication(req, res) {
  try {
    const {
      name,
      email,
      rollNumber = "",
      branch = "",
      year = "",
      preferredTeam,
      skills = "",
      motivation = "",
      portfolioUrl = "",
    } = req.body || {};

    if (!name || !email || !preferredTeam) {
      return res
        .status(400)
        .json({ error: "name, email, and preferredTeam are required" });
    }

    const app = await TeamApplication.create({
      userId: req.user?._id || null,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      rollNumber: String(rollNumber).trim(),
      branch: String(branch).trim(),
      year: String(year).trim(),
      preferredTeam: String(preferredTeam).trim(),
      skills: String(skills).trim(),
      motivation: String(motivation).trim(),
      portfolioUrl: String(portfolioUrl).trim(),
    });

    return res.status(201).json({ item: app });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to submit application" });
  }
}

export async function listTeamApplications(_req, res) {
  try {
    const items = await TeamApplication.find().sort({ createdAt: -1 }).lean();
    return res.json({ items });
  } catch (err) {
    return res.status(500).json({ error: "Failed to load applications" });
  }
}

export async function updateTeamApplicationStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!["pending", "shortlisted", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid application status" });
    }

    const item = await TeamApplication.findByIdAndUpdate(
      id,
      { status, reviewedBy: req.user._id, reviewedAt: new Date() },
      { new: true }
    );
    if (!item) {
      return res.status(404).json({ error: "Application not found" });
    }

    await logActivity({
      req,
      action: "team_application.review",
      resourceType: "TeamApplication",
      resourceId: item._id,
      details: { status },
    });

    return res.json({ item });
  } catch (err) {
    return res
      .status(400)
      .json({ error: err.message || "Failed to update application" });
  }
}
