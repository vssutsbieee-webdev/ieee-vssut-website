import bcrypt from "bcryptjs";
import { buildFullPermissions } from "../constants/permissions.js";
import User from "../models/User.js";

/**
 * Ensures env-configured Super Admins exist in MongoDB with full permissions.
 * Reads SUPER_ADMIN_EMAILS (comma-separated) and SUPER_ADMIN_PASSWORD_1, _2, ...
 * Never hardcodes credentials in source files.
 */
export async function bootstrapSuperAdmins() {
  const rawEmails = process.env.SUPER_ADMIN_EMAILS || "";
  const emails = rawEmails
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (emails.length === 0) {
    console.log("No SUPER_ADMIN_EMAILS configured — skipping superadmin bootstrap");
    return;
  }

  for (let i = 0; i < emails.length; i++) {
    const email = emails[i];
    const password = process.env[`SUPER_ADMIN_PASSWORD_${i + 1}`];
    const existing = await User.findOne({ email });
    const fullPerms = buildFullPermissions();

    if (existing) {
      let changed = false;
      if (existing.role !== "superadmin") {
        existing.role = "superadmin";
        changed = true;
      }
      if (
        !existing.permissions ||
        Object.keys(fullPerms).some((k) => existing.permissions[k] !== true)
      ) {
        existing.permissions = fullPerms;
        changed = true;
      }
      if (password && !existing.passwordHash) {
        existing.passwordHash = await bcrypt.hash(password, 12);
        changed = true;
      }
      if (changed) {
        await existing.save();
        console.log(`Updated superadmin privileges for ${email}`);
      }
      continue;
    }

    if (!password) {
      console.warn(
        `Skipping creation of superadmin ${email}: SUPER_ADMIN_PASSWORD_${i + 1} is not set`
      );
      continue;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name: "IEEE VSSUT Super Admin",
      email,
      passwordHash,
      authProvider: "local",
      role: "superadmin",
      permissions: fullPerms,
      allowedSocieties: [],
    });
    console.log(`Bootstrapped superadmin account: ${email}`);
  }
}
