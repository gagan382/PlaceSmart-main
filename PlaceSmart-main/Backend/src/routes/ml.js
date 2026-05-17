import express from "express";
import verifyToken from "../../middlewares/verifyToken.js";
import VerifyAdminToken from "../../middlewares/VerifyAdminToken.js";
import {
  extractSkillsController,
  predictPlacementController,
  getStudentMLProfileController,
  getModelStatsController,
  trainModelController,
  bulkPredictPlacementController,
  getImprovementSuggestionsController,
} from "../controllers/ml.controller.js";

const router = express.Router();

/**
 * 🎯 ML & AI Endpoints
 */

/**
 * POST /api/ml/extract-skills
 * Extract and score skills from resume text
 * Required: resumeText, optional: studentId
 * Auth: Any authenticated user
 */
router.post("/extract-skills", verifyToken, extractSkillsController);

/**
 * POST /api/ml/predict-placement
 * Predict placement probability based on student features
 * Required: cgpa, optional: skillCount, resumeSkillScore, internships, projects, studentId
 * Auth: Any authenticated user
 */
router.post("/predict-placement", verifyToken, predictPlacementController);

/**
 * GET /api/ml/student-profile/:studentId
 * Get comprehensive ML profile for a student
 * Auth: Authenticated user (can view own profile or admin can view any)
 */
router.get("/student-profile/:studentId", verifyToken, getStudentMLProfileController);

/**
 * GET /api/ml/improvement-suggestions/:studentId
 * Get personalized improvement suggestions
 * Auth: Authenticated user (can view own suggestions or admin can view any)
 */
router.get("/improvement-suggestions/:studentId", verifyToken, getImprovementSuggestionsController);

/**
 * GET /api/ml/model-stats
 * Get ML model statistics and architecture
 * Auth: Any authenticated user
 */
router.get("/model-stats", verifyToken, getModelStatsController);

/**
 * 🔐 ADMIN ONLY ENDPOINTS
 */

/**
 * POST /api/ml/train-model
 * Train/retrain the placement prediction model
 * Auth: Admin only
 * Body: { dataSize: number (100-10000) }
 */
router.post("/train-model", VerifyAdminToken, trainModelController);

/**
 * POST /api/ml/bulk-predict
 * Generate placement predictions for all students
 * Auth: Admin only
 * Returns: List of predictions sorted by placement probability
 */
router.post("/bulk-predict", VerifyAdminToken, bulkPredictPlacementController);

export default router;
