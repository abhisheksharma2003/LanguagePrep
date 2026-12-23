import express from "express";
import { getLearningPath } from "../controllers/learningPath.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", verifyToken, getLearningPath);

export default router;