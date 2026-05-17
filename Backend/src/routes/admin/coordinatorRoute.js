import express from "express";
import verifyCoordinatorToken from "../../../middlewares/VerifyCoordinatorToken.js";
import { login, getCoordinatorDetails } from "../../controllers/admin/coordinatorAuth.controller.js";

const router = express.Router();

// Coordinator login
router.post("/login", login);

// Get current coordinator details
router.get("/me", verifyCoordinatorToken, getCoordinatorDetails);

export default router;
