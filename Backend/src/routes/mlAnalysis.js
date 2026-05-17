import express from 'express';
import verifyToken from '../../middlewares/verifyToken.js';
import upload from '../../middlewares/multer.js';
import {
  analyzeResumeController,
  getCompaniesController,
  extractPdfTextController,
  adminRetrainModelController,
  adminGetModelStatsController,
} from '../controllers/mlAnalysis.controller.js';

const router = express.Router();

/**
 * Analyze resume text using Python ML Service
 * POST /api/ml-analysis/analyze-resume
 * Body: { resumeText: string, studentId?: string }
 */
router.post('/analyze-resume', verifyToken, analyzeResumeController);

/**
 * Get company recommendations based on skills
 * POST /api/ml-analysis/get-companies
 * Body: { extractedSkills: [], resumeScore: number }
 */
router.post('/get-companies', verifyToken, getCompaniesController);

/**
 * Extract text from uploaded PDF resume
 * POST /api/ml-analysis/extract-pdf
 * File: multipart form with 'file'
 */
router.post(
  '/extract-pdf',
  verifyToken,
  upload.single('file'),
  extractPdfTextController
);

/**
 * ========================================
 * ADMIN ONLY ENDPOINTS
 * ========================================
 */

/**
 * Admin: Retrain ML model with labeled data
 * POST /api/ml-analysis/admin/retrain
 * File: CSV with columns (resume_text, skills, got_placed, company_tier)
 * Requires: Admin authorization
 */
router.post(
  '/admin/retrain',
  verifyToken,
  upload.single('training_data'),
  adminRetrainModelController
);

/**
 * Admin: Get model statistics and performance
 * GET /api/ml-analysis/admin/model-stats
 * Requires: Admin authorization
 */
router.get('/admin/model-stats', verifyToken, adminGetModelStatsController);

export default router;
