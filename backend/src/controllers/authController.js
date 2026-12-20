import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { cookieOptions } from "../middleware/authMiddleware.js";

const createSession = (user, res) => {
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });
  res.cookie("token", token, cookieOptions());
};

export const signup = async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!name || name.length > 60) return res.status(400).json({ success: false, message: "Enter a name (maximum 60 characters)." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: "Enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    if (await User.exists({ email })) return res.status(409).json({ success: false, message: "An account with this email already exists." });

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword });
    createSession(user, res);
    res.status(201).json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
};

export const login = async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: "Incorrect email or password." });
    }
    createSession(user, res);
    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
};

export const me = (req, res) => {
  res.json({ success: true, user: { id: req.user._id, name: req.user.name, email: req.user.email } });
};

export const logout = (_req, res) => {
  res.clearCookie("token", cookieOptions());
  res.json({ success: true, message: "Logged out successfully." });
};
