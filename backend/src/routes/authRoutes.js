import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  googleAuth,
  login,
  logout,
  me,
  register,
  updateProfile,
} from "../controllers/authController.js";
import { verifyAuth } from "../middleware/auth.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many auth attempts. Please try again later." },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/google", authLimiter, googleAuth);
router.post("/logout", logout);
router.get("/me", verifyAuth, me);
router.put("/profile", verifyAuth, updateProfile);

export default router;
