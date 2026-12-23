import express from "express";
import { explainWrongAnswer } from "../controllers/ai.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/explain/:reviewId", verifyToken, explainWrongAnswer);

export default router;
