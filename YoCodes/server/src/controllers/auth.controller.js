import {
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { EmailOtp, User } from "../models/index.js";
import { sendOtpEmail } from "../services/email.js";

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const OTP_RESEND_DELAY_MS = 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

class OtpCooldownError extends Error {}

function createToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

function serializeUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function hashOtp(value) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be configured.");
  }
  return createHmac("sha256", process.env.JWT_SECRET).update(value).digest();
}

async function issueOtp(user, purpose) {
  const email = normalizeEmail(user.email);
  const existing = await EmailOtp.findOne({ email, purpose });
  if (
    existing &&
    Date.now() - existing.createdAt.getTime() < OTP_RESEND_DELAY_MS
  ) {
    throw new OtpCooldownError("Wait before requesting another code.");
  }
  await EmailOtp.deleteMany({ email, purpose });

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const challengeId =
    purpose === "login" ? randomBytes(32).toString("hex") : undefined;
  const challenge = await EmailOtp.create({
    email,
    user: user._id,
    purpose,
    challengeHash: challengeId ? hashOtp(challengeId).toString("hex") : undefined,
    codeHash: hashOtp(code).toString("hex"),
    expiresAt: new Date(Date.now() + OTP_LIFETIME_MS),
  });

  try {
    await sendOtpEmail(email, code, purpose);
  } catch (error) {
    await challenge.deleteOne();
    throw error;
  }

  return challengeId;
}

async function consumeOtp(query, submittedCode) {
  const challenge = await EmailOtp.findOne(query);
  if (!challenge) return null;

  const now = new Date();
  if (challenge.expiresAt <= now || challenge.attempts >= OTP_MAX_ATTEMPTS) {
    await challenge.deleteOne();
    return null;
  }

  const expectedHash = Buffer.from(challenge.codeHash, "hex");
  const submittedHash = hashOtp(String(submittedCode || ""));
  if (!timingSafeEqual(expectedHash, submittedHash)) {
    const updated = await EmailOtp.findOneAndUpdate(
      {
        _id: challenge._id,
        attempts: { $lt: OTP_MAX_ATTEMPTS },
        expiresAt: { $gt: now },
      },
      { $inc: { attempts: 1 } },
      { new: true },
    );
    if (updated?.attempts >= OTP_MAX_ATTEMPTS) {
      await updated.deleteOne();
    }
    return null;
  }

  return EmailOtp.findOneAndDelete({
    _id: challenge._id,
    codeHash: challenge.codeHash,
    attempts: { $lt: OTP_MAX_ATTEMPTS },
    expiresAt: { $gt: now },
  });
}

async function sendLoginCode(res, user, status = 202) {
  try {
    const challengeId = await issueOtp(user, "login");
    return res.status(status).json({
      requiresOtp: true,
      challengeId,
      message: "A verification code has been sent to your email.",
    });
  } catch (error) {
    if (error instanceof OtpCooldownError) {
      return res.status(429).json({ message: error.message });
    }
    console.error("Login OTP email delivery failed:", error.message);
    return res.status(503).json({
      message: "Could not send a verification code. Please try again later.",
    });
  }
}

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);
    if (
      typeof name !== "string" ||
      !name.trim() ||
      !normalizedEmail ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: "Name, email and password (8+ characters) are required.",
      });
    }
    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: "Email already registered." });
    }
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
    });
    return sendLoginCode(res, user, 202);
  } catch (error) {
    console.error("Account registration failed:", error.message);
    return res.status(500).json({ message: "Could not create account." });
  }
}

export async function login(req, res) {
  try {
    const user = await User.findOne({
      email: normalizeEmail(req.body.email),
    });
    if (
      !user ||
      !(await bcrypt.compare(
        typeof req.body.password === "string" ? req.body.password : "",
        user.password,
      ))
    ) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    return sendLoginCode(res, user);
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Could not sign in." });
  }
}

export async function verifyLoginOtp(req, res) {
  try {
    const { challengeId, code } = req.body;
    if (typeof challengeId !== "string" || !/^[a-f0-9]{64}$/i.test(challengeId)) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }
    const challenge = await consumeOtp(
      {
        purpose: "login",
        challengeHash: hashOtp(challengeId).toString("hex"),
      },
      code,
    );
    if (!challenge) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }

    const user = await User.findById(challenge.user);
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }
    return res.json({ token: createToken(user), user: serializeUser(user) });
  } catch (error) {
    console.error("Login OTP verification failed:", error.message);
    return res.status(500).json({ message: "Could not verify the code." });
  }
}

export async function requestPasswordReset(req, res) {
  const email = normalizeEmail(req.body.email);
  if (!email) {
    return res.status(400).json({ message: "A valid email is required." });
  }

  try {
    const user = await User.findOne({ email });
    if (user) {
      try {
        await issueOtp(user, "password-reset");
      } catch (error) {
        console.error("Password-reset OTP delivery failed:", error.message);
      }
    }
    return res.status(202).json({
      message: "If an account exists for that email, a reset code has been sent.",
    });
  } catch (error) {
    console.error("Password-reset request failed:", error.message);
    return res.status(500).json({ message: "Could not start password reset." });
  }
}

export async function resetPassword(req, res) {
  const email = normalizeEmail(req.body.email);
  const { code, password } = req.body;
  if (
    !email ||
    typeof code !== "string" ||
    !/^\d{6}$/.test(code) ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      message: "Email, a 6-digit code and a new password (8+ characters) are required.",
    });
  }

  try {
    const challenge = await consumeOtp({ email, purpose: "password-reset" }, code);
    if (!challenge) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }

    const user = await User.findById(challenge.user);
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }
    user.password = await bcrypt.hash(password, 12);
    await user.save();
    await EmailOtp.deleteMany({ user: user._id });
    return res.json({ message: "Password reset. You can now sign in." });
  } catch (error) {
    console.error("Password reset failed:", error.message);
    return res.status(500).json({ message: "Could not reset password." });
  }
}

export function getCurrentUser(req, res) {
  res.json({ user: req.user });
}
