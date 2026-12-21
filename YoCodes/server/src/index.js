import "dotenv/config";
import { createServer } from "node:http";
import { Server as SocketServer } from "socket.io";
import app from "./app.js";
import { corsOptions } from "./config/cors.js";
import { connectDatabase } from "./config/database.js";
import { registerChatHandlers } from "./services/chat.socket.js";
import { registerDiscussionHandlers } from "./services/discussion.socket.js";

const port = process.env.PORT || 5000;

try {
  await connectDatabase();
  const server = createServer(app);
  const io = new SocketServer(server, { cors: corsOptions });
  app.set("io", io);
  registerChatHandlers(io);
  registerDiscussionHandlers(io);
  server.listen(port, () => console.log(`CodeBlock API running on ${port}`));
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}
