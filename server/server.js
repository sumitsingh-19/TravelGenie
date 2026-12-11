import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";
import itineraryRoutes from "./routes/itineraryRoutes.js";
import poiRoutes from "./routes/poiRoutes.js";
import preferenceRoutes from "./routes/preferenceRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import savedRoutes from "./routes/savedRoutes.js";
import assistantRoutes from "./routes/assistantRoutes.js";
import groupRoutes from "./routes/groupRoutes.js";

import { seedPOIsIfNeeded } from "./utils/seedData.js";

dotenv.config();

const app = express();

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((o) => o.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(express.json());

// Base health check
app.get("/", (req, res) => {
  res.json({
    message: "TravelGenie API Server is running",
    version: "1.0.0",
    status: "healthy",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/itinerary", itineraryRoutes);
app.use("/api/pois", poiRoutes);
app.use("/api/preferences", preferenceRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/assistant", assistantRoutes);
app.use("/api/group", groupRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    message: err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/travelgenie";

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected successfully to:", MONGO_URI);

    // Auto-seed sample POIs if empty
    await seedPOIsIfNeeded();

    app.listen(PORT, () => {
      console.log(`TravelGenie server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error);
  });