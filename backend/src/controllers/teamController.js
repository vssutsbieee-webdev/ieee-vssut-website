import crypto from "node:crypto";
import Event from "../models/Event.js";
import EventTeam from "../models/EventTeam.js";
import TeamInvite from "../models/TeamInvite.js";
import { logActivity } from "../services/auditService.js";
import { sendEmail } from "../services/emailService.js";

function makeToken(bytes = 16) {
  return crypto.randomBytes(bytes).toString("hex");
}

export async function createTeam(req, res) {
  try {
    const { eventId, name, maxSize } = req.body || {};
    if (!eventId || !name || !String(name).trim()) {
      return res.status(400).json({ error: "eventId and team name are required" });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const existingMembership = await EventTeam.findOne({
      eventId: event._id,
      "members.userId": req.user._id,
    });
    if (existingMembership) {
      return res
        .status(409)
        .json({ error: "You are already part of a team for this event" });
    }

    const team = await EventTeam.create({
      eventId: event._id,
      name: String(name).trim(),
      leaderId: req.user._id,
      members: [
        {
          userId: req.user._id,
          name: req.user.name,
          email: req.user.email,
        },
      ],
      maxSize: Math.min(20, Math.max(1, Number(maxSize) || 4)),
      inviteCode: makeToken(6).toUpperCase(),
    });

    await logActivity({
      req,
      action: "team.create",
      resourceType: "EventTeam",
      resourceId: team._id,
      details: { eventId: event._id, name: team.name },
    });

    return res.status(201).json({ team });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: "A team with that name already exists for this event" });
    }
    return res.status(400).json({ error: err.message || "Failed to create team" });
  }
}

export async function listEventTeams(req, res) {
  try {
    const { eventId } = req.params;
    const teams = await EventTeam.find({ eventId }).sort({ createdAt: -1 }).lean();
    return res.json({ items: teams });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to list teams" });
  }
}

export async function sendTeamInvite(req, res) {
  try {
    const { teamId } = req.params;
    const { email } = req.body || {};
    const invitedEmail = String(email || "").trim().toLowerCase();
    if (!invitedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invitedEmail)) {
      return res.status(400).json({ error: "Valid invited email is required" });
    }

    const team = await EventTeam.findById(teamId);
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }
    if (String(team.leaderId) !== String(req.user._id)) {
      return res
        .status(403)
        .json({ error: "Only the team leader can send invites" });
    }
    if (team.members.length >= team.maxSize) {
      return res.status(400).json({ error: "Team has reached maximum size" });
    }
    if (team.members.some((m) => m.email === invitedEmail)) {
      return res.status(409).json({ error: "User is already in the team" });
    }

    const token = makeToken(20);
    const invite = await TeamInvite.create({
      teamId: team._id,
      eventId: team.eventId,
      invitedEmail,
      invitedBy: req.user._id,
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const frontendUrl = (process.env.FRONTEND_URL || "").split(",")[0].trim();
    const joinLink = frontendUrl
      ? `${frontendUrl.replace(/\/+$/, "")}/events?teamInvite=${token}`
      : token;

    await sendEmail({
      to: invitedEmail,
      subject: `Team Invitation: ${team.name} — IEEE VSSUT SB`,
      html: `<p>You have been invited by <strong>${req.user.name}</strong> to join team <strong>${team.name}</strong>.</p><p>Invite token / link: <code>${joinLink}</code></p>`,
    });

    await logActivity({
      req,
      action: "team.invite",
      resourceType: "TeamInvite",
      resourceId: invite._id,
      details: { teamId: team._id, invitedEmail },
    });

    return res.status(201).json({ invite });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to send invite" });
  }
}

export async function joinTeamByToken(req, res) {
  try {
    const { token } = req.params;
    const invite = await TeamInvite.findOne({ token });
    if (!invite) {
      return res.status(404).json({ error: "Invite not found" });
    }
    if (invite.status !== "pending") {
      return res.status(400).json({ error: `Invite already ${invite.status}` });
    }
    if (invite.expiresAt < new Date()) {
      invite.status = "expired";
      await invite.save();
      return res.status(400).json({ error: "Invite has expired" });
    }

    const team = await EventTeam.findById(invite.teamId);
    if (!team) {
      return res.status(404).json({ error: "Team no longer exists" });
    }
    if (team.members.length >= team.maxSize) {
      return res.status(400).json({ error: "Team is already full" });
    }

    const alreadyInOtherTeam = await EventTeam.findOne({
      eventId: team.eventId,
      "members.userId": req.user._id,
    });
    if (alreadyInOtherTeam) {
      return res
        .status(409)
        .json({ error: "You are already a member of a team for this event" });
    }

    team.members.push({
      userId: req.user._id,
      name: req.user.name,
      email: req.user.email,
    });
    await team.save();

    invite.status = "accepted";
    await invite.save();

    await logActivity({
      req,
      action: "team.join",
      resourceType: "EventTeam",
      resourceId: team._id,
      details: { userId: req.user._id },
    });

    return res.json({ team });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to join team" });
  }
}

export async function joinTeamByInviteCode(req, res) {
  try {
    const code = String(req.params.code || "").trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ error: "Invite code is required" });
    }
    const team = await EventTeam.findOne({ inviteCode: code });
    if (!team) {
      return res.status(404).json({ error: "Team not found for this invite link" });
    }
    if (team.members.some((m) => String(m.userId) === String(req.user._id))) {
      return res.json({ team, alreadyMember: true });
    }
    if (team.members.length >= team.maxSize) {
      return res.status(400).json({ error: "Team is already full" });
    }

    const alreadyInOtherTeam = await EventTeam.findOne({
      eventId: team.eventId,
      "members.userId": req.user._id,
    });
    if (alreadyInOtherTeam) {
      return res
        .status(409)
        .json({ error: "You are already a member of a team for this event" });
    }

    team.members.push({
      userId: req.user._id,
      name: req.user.name,
      email: req.user.email,
    });
    await team.save();

    await logActivity({
      req,
      action: "team.join_by_code",
      resourceType: "EventTeam",
      resourceId: team._id,
      details: { userId: req.user._id, code },
    });

    return res.json({ team });
  } catch (err) {
    return res.status(400).json({ error: err.message || "Failed to join team" });
  }
}
