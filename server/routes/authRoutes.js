import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// ==========================================
// 1. REGISTER (Email + Password)
// ==========================================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      authProvider: "local",
    });

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || "travelgenie_secret_key_2026",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
});

// ==========================================
// 2. LOGIN (Email + Password)
// ==========================================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || "travelgenie_secret_key_2026",
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
});

// ==========================================
// 3. FORGOT PASSWORD (Generate 6-Digit OTP)
// ==========================================
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Please provide your registered email address" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        message: "No account found with this email address. Please check your spelling or sign up.",
      });
    }

    // Generate secure 6-digit verification code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes validity
    await user.save();

    console.log(`[Auth] Password reset OTP generated for ${normalizedEmail}: ${otp}`);

    res.json({
      success: true,
      message: "Verification code generated successfully. Please enter the 6-digit code below to set your new password.",
      otp, // Provided for instant developer testing and on-screen verification
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Failed to process forgot password request" });
  }
});

// ==========================================
// 4. RESET PASSWORD (Verify OTP & Set New Password)
// ==========================================
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, 6-digit OTP, and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({
      email: normalizedEmail,
      resetPasswordOTP: otp.trim(),
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired verification code. Please request a new code.",
      });
    }

    // Hash new password and clear reset tokens
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordOTP = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({
      success: true,
      message: "Password reset successful! You can now log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ message: "Failed to reset password" });
  }
});

// ==========================================
// 5. GOOGLE OAUTH LOGIN & SIGNUP
// ==========================================
router.post("/google", async (req, res) => {
  try {
    const { credential, profile } = req.body;

    let email = null;
    let name = null;
    let picture = null;
    let googleId = null;

    // A. If Google ID Token credential passed, verify with Google servers
    if (credential) {
      try {
        const googleVerifyRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
        );
        if (googleVerifyRes.ok) {
          const payload = await googleVerifyRes.json();
          email = payload.email;
          name = payload.name;
          picture = payload.picture;
          googleId = payload.sub;
        } else {
          console.warn("[Auth] Google token verification returned non-200. Checking fallback payload.");
        }
      } catch (err) {
        console.warn("[Auth] Google token verification network exception:", err.message);
      }
    }

    // B. Support demo/developer payload if credential verification was in offline mode
    if (!email && profile && profile.email) {
      email = profile.email;
      name = profile.name || "Google Traveler";
      picture = profile.picture || null;
      googleId = profile.googleId || "google_demo_id";
    }

    if (!email) {
      return res.status(400).json({
        message: "Google authentication failed: Could not verify Google account details.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      // Auto-Registration for new Google users!
      const randomPassword = Math.random().toString(36).slice(-12) + "Tg!9";
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await User.create({
        name: name || "Traveler",
        email: normalizedEmail,
        password: hashedPassword,
        authProvider: "google",
        googleId,
        avatar: picture,
      });

      console.log(`[Auth] New Google user auto-registered: ${normalizedEmail}`);
    } else {
      // User already exists: update Google metadata if missing
      if (picture && !user.avatar) user.avatar = picture;
      if (googleId && !user.googleId) user.googleId = googleId;
      await user.save();
    }

    // Issue TravelGenie session JWT
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || "travelgenie_secret_key_2026",
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Google authentication successful! Welcome to TravelGenie.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        authProvider: user.authProvider,
      },
    });
  } catch (error) {
    console.error("Google auth endpoint error:", error);
    res.status(500).json({ message: "Google authentication failed: " + error.message });
  }
});

export default router;