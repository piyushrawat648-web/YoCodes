import { Router } from "express";
import {
  getProblem,
  listProblems,
  runProblem,
  submitProblem,
} from "../controllers/problems.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/", auth, listProblems);
router.get("/:slug", auth, getProblem);
router.post("/:id/run", auth, runProblem);
router.post("/:id/submit", auth, submitProblem);

export default router;
