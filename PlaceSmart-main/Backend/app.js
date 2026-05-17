import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

// Error handling middleware
import { notFoundHandler, errorHandler } from "./src/middlewares/errorHandler.js";

// Request logging middleware
import { requestLogger, consoleLogger } from "./src/middlewares/requestLogger.js";

// Student Routes
import authRoutes from "./src/routes/auth.js";
import companyRoutes from "./src/routes/companies.js";
import applicationRoutes from "./src/routes/applications.js";
import profileRoutes from "./src/routes/profile.js";
import eligibilityRoutes from "./src/routes/eligibility.js";

// Admin Routes
import adminLoginRoute from "./src/routes/admin/login.js";
import adminStudentRoute from "./src/routes/admin/studentRoute.js";
import adminCompanyRoute from "./src/routes/admin/companyRoute.js";
import evaluateResultsRoute from "./src/routes/admin/evaluateResultsRoute.js";

// Coordinator Routes
import coordinatorRoute from "./src/routes/admin/coordinatorRoute.js";

// ML & AI Routes
// import mlRoutes from "./src/routes/ml.js"; // OLD: Requires TensorFlow - disabled in favor of Python ML service
import mlAnalysisRoutes from "./src/routes/mlAnalysis.js";

dotenv.config();
const app = express();
const port = process.env.PORT || 8080;

app.use(
  cors({
    origin: "*", // frontend URL
    credentials: true,
  })
);

// ✅ Request logging middleware
app.use(consoleLogger); // Console logging for development
app.use(requestLogger); // File logging for all requests

app.use(express.json()); // for JSON request body
app.use(express.urlencoded({ extended: true }));

const MONGO_URL = process.env.MONGODB_URL;

// Connect to MongoDB only if a connection URL is provided. In demo mode
// we intentionally skip DB connection so the server can run without Mongo.
(async function main() {
  try {
    if (MONGO_URL) {
      await mongoose.connect(MONGO_URL);
      console.log("connected to DB");
    } else {
      console.log("No MONGODB_URL provided — running in demo mode without DB");
    }
  } catch (err) {
    console.error("Database connection failed, running in demo mode:", err.message || err);
  }
})();

app.get("/", (req, res) => {
  res.send("working");
});

// Student Page routes
app.use("/api/auth", authRoutes);
app.use("/api", companyRoutes);
app.use("/api", applicationRoutes);
app.use("/api", profileRoutes);
app.use("/api", eligibilityRoutes);

// Admin routes
app.use("/api/admin", adminLoginRoute);
app.use("/api/admin", evaluateResultsRoute);
app.use("/api/admin/student", adminStudentRoute);
app.use("/api/admin/company", adminCompanyRoute);

// Coordinator routes
app.use("/api/coordinator", coordinatorRoute);

// ML & AI routes
// app.use("/api/ml", mlRoutes); // OLD: Disabled - using /api/ml-analysis instead (Python service)
app.use("/api/ml-analysis", mlAnalysisRoutes);

// Error handling (must be after all routes)
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, () => {
  console.log("port listening");
});
