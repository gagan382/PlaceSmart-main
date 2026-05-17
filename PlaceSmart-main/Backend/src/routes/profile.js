import express from "express";
import verifyToken from "../../middlewares/verifyToken.js";
import upload from "../../middlewares/multer.js";
import { getProfile, register, updatePreferences } from "../controllers/profile.controller.js";
import { validateRequest, registerSchema, updatePreferencesSchema } from "../middlewares/inputValidation.js";

const router = express.Router();

// Get current user profile
router.get("/me", verifyToken, getProfile);

// Complete registration with resume upload and input validation
router.post("/register", verifyToken, upload.single("resume"), validateRequest(registerSchema), register);

// Update preferences with input validation
router.put("/update-preferences", verifyToken, upload.single("resume"), validateRequest(updatePreferencesSchema), updatePreferences);

export default router;