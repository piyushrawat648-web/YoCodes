import { Router } from "express";
import {
  getMySubmissions,
  getSolvedProblems,
} from "../controllers/problems.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/me/solved", auth, getSolvedProblems);
router.get("/me", auth, getMySubmissions);

export default router;
