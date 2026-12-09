import { Router } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendVerificationEmail } from "../utils/sendEmail.js";
import { protect } from "../middleware/auth.js";

const router = Router();

function createJwt(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2 || name.length > 60) {
      return res.status(400).json({ message: "Name must be between 2 and 60 characters." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address." });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Password must contain at least 8 characters." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        message: existingUser.isEmailVerified
          ? "An account with this email already exists. Please log in."
          : "This email is already registered but not verified. Check your inbox or use another email."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    const user = await User.create({
      name,
      email,
      password: passwordHash,
      emailVerificationToken: tokenHash,
      emailVerificationExpires: new Date(Date.now() + 30 * 60 * 1000)
    });

    const verificationUrl =
      `${process.env.CLIENT_URL}/verify-email?token=${rawToken}`;

    try {
      await sendVerificationEmail(email, name, verificationUrl);
    } catch (mailError) {
      await User.deleteOne({ _id: user._id });
      console.error("Email sending failed:", mailError.message);
      return res.status(502).json({ message: "Could not send verification email. Check SMTP settings and try again." });
    }

    return res.status(201).json({
      message: "Registration successful. Please check your email to verify your account."
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ message: "Server error while registering." });
  }
});

router.get("/verify-email", async (req, res) => {
  try {
    const rawToken = String(req.query.token || "");
    if (!rawToken) return res.status(400).json({ message: "Verification token is missing." });

    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const user = await User.findOne({
      emailVerificationToken: tokenHash,
      emailVerificationExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({ message: "This verification link is invalid or has expired. Register again or request a new link." });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;
    await user.save();

    return res.json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    console.error("Email verification error:", error);
    return res.status(500).json({ message: "Server error while verifying email." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password." });

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) return res.status(401).json({ message: "Invalid email or password." });

    if (!user.isEmailVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in." });
    }

    return res.json({
      message: "Login successful.",
      token: createJwt(user._id.toString()),
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error while logging in." });
  }
});

router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("name email isEmailVerified createdAt");
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch profile." });
  }
});

export default router;
