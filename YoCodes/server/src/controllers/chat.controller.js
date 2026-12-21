import { ChatMessage } from "../models/index.js";

const HISTORY_LIMIT = 50;

export async function getRecentChatMessages(req, res) {
  const messages = await ChatMessage.find()
    .sort({ createdAt: -1, _id: -1 })
    .limit(HISTORY_LIMIT)
    .populate("user", "name")
    .lean();

  res.json(
    messages.reverse().map((message) => ({
      id: String(message._id),
      userId: message.user ? String(message.user._id) : null,
      username: message.user?.name || "Former member",
      text: message.body,
      createdAt: message.createdAt,
    })),
  );
}
