import express from "express";
import { getCurrentUser, updatePreferences, getUserProgress } from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/me", verifyToken, getCurrentUser);

router.patch("/preferences", verifyToken, updatePreferences);

router.get("/progress", verifyToken, getUserProgress);

export default router;
