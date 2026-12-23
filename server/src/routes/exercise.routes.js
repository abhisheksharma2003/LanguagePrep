import express from "express";
import { submitExerciseAnswer } from "../controllers/exercise.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/:id/submit", verifyToken, submitExerciseAnswer);

export default router;