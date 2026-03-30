import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { logAction } from "../services/governanceAgent.js";

// REGISTER USER (Admin creates employee)
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "employee",
      isFirstLogin: true, // 👈 force password change
    });

    await logAction({
      action: "USER_REGISTERED",
      performedBy: req.user?.id || null,   // admin or system
      role: "SYSTEM",
      targetEmployee: newUser._id,
      details: `${newUser.role} account created for ${newUser.email}`
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isFirstLogin: newUser.isFirstLogin,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Registration failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // ✅ Check first login only for Employee
    const isFirstLogin =
      user.role === "Employee" && user.lastLogin === null;

    // ✅ Update lastLogin ONLY if not first login
    if (!isFirstLogin) {
      user.lastLogin = new Date();
      await user.save();
    }

    await logAction({
      action: "USER_LOGIN",
      performedBy: user._id,
      role: user.role,
      targetEmployee: user._id,
      details: `${user.email} logged into system`,
      metadata: {
        firstLogin: isFirstLogin
      }
    });

    return res.status(200).json({
      token,
      role: user.role,
      isFirstLogin
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { newPassword } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.lastLogin = new Date(); // ✅ Mark first login completed

    await user.save();

    await logAction({
      action: "PASSWORD_CHANGED",
      performedBy: user._id,
      role: user.role,
      targetEmployee: user._id,
      details: `${user.email} changed password`
    });

    res.status(200).json({ message: "Password updated successfully" });

  } catch (error) {
    res.status(500).json({ message: "Password update failed" });
  }
};