import { Router } from "express";
import {
  getCurrentUser,
  login,
  register,
  requestPasswordReset,
  resetPassword,
  verifyLoginOtp,
} from "../controllers/auth.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/verify-otp", verifyLoginOtp);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);
router.get("/me", auth, getCurrentUser);

export default router;
