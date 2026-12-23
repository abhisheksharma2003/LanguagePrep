import express from "express";
import { getLessonDetails, completeLesson } from "../controllers/lesson.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:id", verifyToken, getLessonDetails);

router.post("/:id/complete", verifyToken, completeLesson);

export default router;
