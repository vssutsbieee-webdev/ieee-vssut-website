import { Router } from "express";
import {
  createTeam,
  joinTeamByInviteCode,
  joinTeamByToken,
  listEventTeams,
  sendTeamInvite,
} from "../controllers/teamController.js";
import { verifyAuth } from "../middleware/auth.js";

const router = Router();

router.get("/teams/event/:eventId", verifyAuth, listEventTeams);
router.post("/teams", verifyAuth, createTeam);
router.post("/teams/:teamId/invite", verifyAuth, sendTeamInvite);
router.post("/teams/join/:token", verifyAuth, joinTeamByToken);
router.post("/teams/join-code/:code", verifyAuth, joinTeamByInviteCode);

export default router;
