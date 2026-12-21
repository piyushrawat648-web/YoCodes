import mongoose from "mongoose";
import { Discussion } from "../models/index.js";

function getDiscussionRoom(discussionId) {
  return `discussion:${discussionId}`;
}

export function registerDiscussionHandlers(io) {
  io.on("connection", (socket) => {
    socket.on("discussion:join", async (payload, acknowledge) => {
      const respond =
        typeof acknowledge === "function" ? acknowledge : () => {};
      const discussionId = payload?.discussionId;

      if (!mongoose.isValidObjectId(discussionId)) {
        return respond({ ok: false, message: "Invalid discussion." });
      }

      try {
        const exists = await Discussion.exists({ _id: discussionId });
        if (!exists) {
          return respond({ ok: false, message: "Discussion not found." });
        }

        if (socket.data.discussionRoom) {
          await socket.leave(socket.data.discussionRoom);
        }
        socket.data.discussionRoom = getDiscussionRoom(discussionId);
        await socket.join(socket.data.discussionRoom);
        respond({ ok: true });
      } catch (error) {
        console.error("Could not join discussion updates:", error.message);
        respond({
          ok: false,
          message: "Live discussion updates are unavailable.",
        });
      }
    });

    socket.on("discussion:leave", () => {
      if (socket.data.discussionRoom) {
        socket.leave(socket.data.discussionRoom);
        delete socket.data.discussionRoom;
      }
    });
  });
}
