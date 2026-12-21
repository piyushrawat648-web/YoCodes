import { Router } from "express";
import {
  deleteMyProfile,
  getMyProfile,
} from "../controllers/profile.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/me", auth, getMyProfile);
router.delete("/me", auth, deleteMyProfile);

export default router;
