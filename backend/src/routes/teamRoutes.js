import { Router } from "express";
import {
  createTeam,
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

export default router;
