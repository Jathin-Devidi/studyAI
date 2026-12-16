require("dotenv").config();
const express = require("express");
const cors = require("cors");

const logger = require("./middleware/logger");
const taskRoutes = require("./routes/taskRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Built-in & third-party middleware
app.use(cors());
app.use(express.json());

// Custom request logger
app.use(logger);

// Health check & root endpoints
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the StudyAI REST API",
    endpoints: {
      health: "/api/health",
      tasks: "/api/tasks"
    }
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "StudyAI Backend API",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString()
  });
});

// Task CRUD routes
app.use("/api/tasks", taskRoutes);

// 404 & global error handling middleware (must be registered last)
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`StudyAI REST API running on http://localhost:${PORT}`);
});
