import jwt from "jsonwebtoken";
import { User } from "../models/index.js";

export async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token)
      return res.status(401).json({ message: "Please sign in first." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(payload.id).select("-password");
    if (!req.user)
      return res.status(401).json({ message: "Account not found." });
    next();
  } catch {
    res.status(401).json({ message: "Session expired. Please sign in again." });
  }
}
