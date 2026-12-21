import express from "express";
import cors from "cors";
import { corsOptions } from "./config/cors.js";
import authRoutes from "./routes/auth.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import problemRoutes from "./routes/problems.routes.js";
import contestRoutes from "./routes/contests.routes.js";
import discussionRoutes from "./routes/discussions.routes.js";
import profileRoutes from "./routes/profile.routes.js";
import submissionRoutes from "./routes/submissions.routes.js";

const app = express();

app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_, res) =>
  res.json({ ok: true, name: "CodeBlock API" }),
);
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/contests", contestRoutes);
app.use("/api/discussions", discussionRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/submissions", submissionRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Unexpected server error." });
});

export default app;
