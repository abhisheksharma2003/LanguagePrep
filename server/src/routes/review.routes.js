
import express from "express";
import { getPendingReviews, submitReviewAnswer } from "../controllers/review.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", verifyToken, getPendingReviews);

router.post("/:id/submit", verifyToken, submitReviewAnswer);

export default router;
