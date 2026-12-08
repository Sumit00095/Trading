const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "zerodha_local_dev_secret_2026";

const extractToken = (req) => {
  const header = req.header("Authorization");
  if (header && header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  if (req.body && req.body.token) {
    return req.body.token;
  }
  return null;
};

const auth = (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access Denied. No token provided.",
      });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

const optionalAuth = (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (token) {
      req.user = jwt.verify(token, JWT_SECRET);
    }
  } catch (_err) {
    // Ignore invalid optional token and treat as guest/default scope
  }
  next();
};

module.exports = { auth, optionalAuth, JWT_SECRET };
