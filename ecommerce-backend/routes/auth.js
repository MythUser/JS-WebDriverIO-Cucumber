const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const saltRounds = 10;

// REGISTER route
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }

  const checkEmailQuery = "SELECT * FROM users WHERE email = ?";
  req.db.query(checkEmailQuery, [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    if (results.length > 0) {
      return res.status(400).json({ error: "Email already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const insertQuery = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
    req.db.query(insertQuery, [name, email, hashedPassword], (err2, result) => {
      if (err2) return res.status(500).json({ error: err2.message });

      const newUser = { id: result.insertId, name, email };
      return res.json({ user: newUser });
    });
  });
});

// LOGIN route
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  console.log("Login body received:", req.body); // debug

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const findUserQuery = "SELECT * FROM users WHERE email = ?";
  req.db.query(findUserQuery, [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    const user = results[0];
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Invalid email or password." });
    }

    const userInfo = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ user: userInfo });
  });
});

module.exports = router;