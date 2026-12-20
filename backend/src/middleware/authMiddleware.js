import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) return res.status(401).json({ success: false, message: "Please log in to continue." });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("_id name email");
    if (!user) return res.status(401).json({ success: false, message: "Account no longer exists." });

    req.user = user;
    next();
  } catch (_error) {
    res.clearCookie("token", cookieOptions());
    return res.status(401).json({ success: false, message: "Your session has expired. Please log in again." });
  }
};

export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/"
});
