
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getDB } = require("../config/db");

// Register User

async function register(req, res) {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    // Name Validation

    const cleanName = name.trim();

    if (cleanName.length < 2 || cleanName.length > 60) {
      return res.status(400).json({
        message: "Name must be between 2 and 60 characters"
      });
    }

    if (!/^[A-Za-z]+(?: +[A-Za-z]+)*$/.test(cleanName)) {
      return res.status(400).json({
        message: "Name must contain letters and spaces only"
      });
    }

    // Email Validation

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Invalid email address"
      });
    }

    // Password Validation

    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message: "Password must be at least 8 characters and at most 72 bytes"
      });
    }

    const users = getDB().collection("users");

    const existingUser = await users.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await users.insertOne({
      name: cleanName,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
      createdAt: new Date()
    });

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      userId: result.insertedId
    });

  } catch (error) {

    // Duplicate Email Error

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    // MongoDB JSON Schema Validation Error

    if (error.code === 121) {
      return res.status(400).json({
        message: "Invalid user data. Database validation failed."
      });
    }

    res.status(500).json({
      message: "Registration failed"
    });
  }
}

// Login User

async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        message: "Valid email and password are required"
      });
    }

    const users = getDB().collection("users");

    const user = await users.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {

    res.status(500).json({
      message: "Login failed"
    });
  }
}

module.exports = { register, login };
