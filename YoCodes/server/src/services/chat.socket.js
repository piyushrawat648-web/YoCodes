import jwt from "jsonwebtoken";
import { ChatMessage, User } from "../models/index.js";

const MAX_MESSAGE_LENGTH = 500;
const MESSAGE_COOLDOWN_MS = 800;

function getOnlineUserCount(io) {
  return new Set(
    [...io.sockets.sockets.values()]
      .filter((socket) => socket.connected && socket.data.user?.id)
      .map((socket) => socket.data.user.id),
  ).size;
}

export function registerChatHandlers(io) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Sign in to join World Chat."));

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id).select("name");
      if (!user) return next(new Error("Account not found."));
      socket.data.user = { id: String(user._id), name: user.name };
      next();
    } catch (error) {
      console.error("World Chat authentication failed:", error.message);
      next(new Error("Could not authenticate chat connection."));
    }
  });

  io.on("connection", (socket) => {
    io.emit("chat:presence", { online: getOnlineUserCount(io) });
    let lastMessageAt = 0;

    socket.on("chat:send", async (payload, acknowledge) => {
      const respond =
        typeof acknowledge === "function" ? acknowledge : () => {};
      const text = typeof payload?.text === "string" ? payload.text.trim() : "";

      if (!text) {
        return respond({ ok: false, message: "Message cannot be empty." });
      }
      if (text.length > MAX_MESSAGE_LENGTH) {
        return respond({
          ok: false,
          message: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
        });
      }
      if (Date.now() - lastMessageAt < MESSAGE_COOLDOWN_MS) {
        return respond({
          ok: false,
          message: "Please wait a moment before sending another message.",
        });
      }

      lastMessageAt = Date.now();
      try {
        const message = await ChatMessage.create({
          user: socket.data.user.id,
          body: text,
        });
        const chatMessage = {
          id: String(message._id),
          userId: socket.data.user.id,
          username: socket.data.user.name,
          text: message.body,
          createdAt: message.createdAt,
        };
        io.emit("chat:message", chatMessage);
        respond({ ok: true, message: chatMessage });
      } catch (error) {
        console.error("World Chat message could not be saved:", error.message);
        respond({
          ok: false,
          message: "Message could not be sent. Try again.",
        });
      }
    });

    socket.on("disconnect", () => {
      io.emit("chat:presence", { online: getOnlineUserCount(io) });
    });
  });
}
