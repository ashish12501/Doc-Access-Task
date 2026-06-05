const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const documentRoutes = require("./routes/documents");
const workspaceRoutes = require("./routes/workspaces");
const activityRoutes = require("./routes/activities");

const app = express();

app.use(
  cors({
    origin: [
      "https://doc-access-task.vercel.app",
      "http://localhost:5173", // Vite local
      "http://localhost:3000", // CRA local (optional)
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  }),
);
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/documents", documentRoutes);
app.use("/workspaces", workspaceRoutes);
app.use("/activities", activityRoutes);

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Document Access API is running" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res
    .status(err.status || 500)
    .json({ error: err.message || "Internal server error" });
});

const PORT = process.env.PORT || 3000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/doc-access";

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () =>
      console.log(`🚀 Server running on http://localhost:${PORT}`),
    );
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });
