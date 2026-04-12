const jwt = require("jsonwebtoken");

module.exports = function(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
  const express = require("express");
const router = express.Router();

// REGISTER ROUTE
router.post("/register", (req, res) => {
  res.json({ message: "Register route working" });
});

module.exports = router;
};