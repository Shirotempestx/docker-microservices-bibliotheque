const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const allowedRoles = new Set(["student", "admin"]);

const formatUser = (user) => ({
  id: user._id,
  username: user.username,
  role: user.role
});

const register = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");
    const role = req.body.role ? String(req.body.role).trim() : "student";

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }

    if (!allowedRoles.has(role)) {
      return res.status(400).json({ message: "Invalid role." });
    }

    const existingUser = await User.findOne({ username }).lean();
    if (existingUser) {
      return res.status(409).json({ message: "Username already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ username, password: passwordHash, role });

    return res.status(201).json(formatUser(user));
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "Username already exists." });
    }

    console.error(err);
    return res.status(500).json({ message: "Failed to register user." });
  }
};

const login = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");

    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required." });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { sub: user._id.toString(), role: user.role, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.status(200).json({ token, user: formatUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to login." });
  }
};

module.exports = {
  register,
  login
};
