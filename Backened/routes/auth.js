const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { auth, JWT_SECRET } = require("../middleware/auth");
const store = require("../services/store");

const router = express.Router();

function buildToken(user) {
  return jwt.sign(
    {
      id: String(user._id),
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    funds: user.funds || {
      availableMargin: 100000,
      usedMargin: 0,
      openingBalance: 100000,
      payin: 100000,
    },
  };
}

// =================== SIGNUP ===================
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await store.findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await store.createUser({
      name,
      email,
      password: hashedPassword,
    });

    const token = buildToken(user);

    return res.status(201).json({
      success: true,
      message: "Signup successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// =================== LOGIN ===================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all fields",
      });
    }

    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid Email or Password",
      });
    }

    await store.ensurePortfolioSeeded(String(user._id));
    const token = buildToken(user);

    return res.status(200).json({
      success: true,
      message: "Login Successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// =================== DEMO LOGIN ===================
router.post("/demo-login", async (_req, res) => {
  try {
    const user = await store.ensureDemoUser();
    const token = buildToken(user);
    return res.status(200).json({
      success: true,
      message: "Demo login successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Demo login error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

// =================== CURRENT USER ===================
router.get("/me", auth, async (req, res) => {
  try {
    const user = await store.findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    console.error("Me error:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
});

module.exports = router;
