import ActivityLog from "../models/ActivityLog.js";

/**
 * Best-effort audit logger that records administrative/user actions
 * without ever interrupting the primary request lifecycle.
 */
export async function logActivity({
  req = null,
  actor = null,
  action,
  resourceType = "",
  resourceId = "",
  details = {},
}) {
  if (!action) return;
  try {
    const user = actor || req?.user || null;
    await ActivityLog.create({
      actorId: user?._id || user?.id || null,
      actorEmail: user?.email || "",
      actorRole: user?.role || "",
      action,
      resourceType,
      resourceId: resourceId ? String(resourceId) : "",
      details,
      ip: req?.ip || "",
    });
  } catch (err) {
    console.warn("[auditService] Failed to write activity log:", err.message);
  }
}
