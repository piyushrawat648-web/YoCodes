import { Router } from "express";
import { getRecentChatMessages } from "../controllers/chat.controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/messages", auth, getRecentChatMessages);

export default router;
