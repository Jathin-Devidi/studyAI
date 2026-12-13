require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health Check Endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "StudyAI Backend API",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the StudyAI API",
    healthCheck: "/api/health"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`StudyAI server running on http://localhost:${PORT}`);
});
