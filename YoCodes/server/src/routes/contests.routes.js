import { Router } from "express";
import {
  createContest,
  deleteContest,
  getContest,
  listContests,
} from "../controllers/contests.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/", listContests);
router.post("/", auth, createContest);
router.delete("/:id", auth, deleteContest);
router.get("/:id", getContest);

export default router;
