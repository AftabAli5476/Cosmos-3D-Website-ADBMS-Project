
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { connectDB, getDB } = require("./config/db");

// Import Routes

const celestialRoutes = require("./routes/celestialRoutes");
const authRoutes = require("./routes/authRoutes");
const missionRoutes = require("./routes/missionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const quizRoutes = require("./routes/quizRoutes");
const assistantRoutes = require("./routes/assistantRoutes");
const nasaRoutes = require("./routes/nasaRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:4173"
  ]
}));

app.use(express.json({ limit: "100kb" }));

// API Routes

app.use("/api/celestial", celestialRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/missions", missionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/nasa", nasaRoutes);

// Home API

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "COSMOS 3D Backend is Running"
  });
});

// Health API

app.get("/api/health", async (req, res) => {
  try {

    const db = getDB();

    await db.command({ ping: 1 });

    res.json({
      status: "online",
      application: "COSMOS 3D",
      database: "Connected",
      databaseName: db.databaseName,
      timestamp: new Date().toISOString()
    });

  } catch (error) {

    res.status(503).json({
      status: "offline",
      database: "Disconnected"
    });

  }
});

// Start Server

async function startServer() {
  try {

    if (
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32
    ) {
      throw new Error("JWT_SECRET is missing or too short");
    }

    await connectDB();

    app.listen(PORT, () => {

      console.log("================================");
      console.log("COSMOS 3D Backend Started");
      console.log(`Server: http://localhost:${PORT}`);

      console.log("Development: http://localhost:5173");
      console.log("Production Preview: http://localhost:4173");

      console.log(
        `AI Assistant: ${
          process.env.GROQ_API_KEY && process.env.GROQ_MODEL
            ? "Configured"
            : "Not Configured"
        }`
      );

      console.log(
        `NASA API: ${
          process.env.NASA_API_KEY &&
          process.env.NASA_API_KEY !== "DEMO_KEY"
            ? "Custom API Key Configured"
            : "Demo Mode"
        }`
      );

      console.log(
        `NASA APOD: http://localhost:${PORT}/api/nasa/apod`
      );

      console.log("================================");

    });

  } catch (error) {

    console.error("Unable to start backend:", error.name);
    process.exit(1);

  }
}

startServer();
