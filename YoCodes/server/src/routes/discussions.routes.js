import { Router } from "express";
import {
  addDiscussionComment,
  createDiscussion,
  deleteDiscussion,
  getDiscussion,
  listDiscussions,
  toggleDiscussionLike,
} from "../controllers/discussions.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/", listDiscussions);
router.post("/", auth, createDiscussion);
router.get("/:id", getDiscussion);
router.delete("/:id", auth, deleteDiscussion);
router.post("/:id/like", auth, toggleDiscussionLike);
router.post("/:id/comments", auth, addDiscussionComment);

export default router;
