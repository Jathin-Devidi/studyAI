require("dotenv").config();
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/database");
const logger = require("./middleware/logger");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const statsRoutes = require("./routes/statsRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Configure CORS for React frontend
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json());
app.use(logger);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the StudyAI REST API (MongoDB + Analytics)",
    endpoints: {
      health: "/api/health",
      auth: "/api/auth",
      subjects: "/api/subjects",
      tasks: "/api/tasks",
      stats: "/api/stats/dashboard"
    }
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "StudyAI Backend API",
    database: "MongoDB (Mongoose)",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/stats", statsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`StudyAI REST API running on http://localhost:${PORT}`);
    console.log(`CORS allowed origin: ${CLIENT_URL}`);
  });
};

startServer();
