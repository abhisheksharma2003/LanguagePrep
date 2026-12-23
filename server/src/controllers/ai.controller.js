
import mongoose from "mongoose";
import ReviewQueue from "../models/reviewQueue.model.js";
import ExerciseAttempt from "../models/exerciseAttempt.model.js";
import Exercise from "../models/exercise.model.js";
import { generateWrongAnswerExplanation } from "../services/gemini.service.js";

export const explainWrongAnswer = async (req, res) => {
  try {
    const { reviewId } = req.params;

    if (!mongoose.isValidObjectId(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID."
      });
    }

    // Find the pending review belonging to this user
    const review = await ReviewQueue.findOne({
      _id: reviewId,
      userId: req.userId,
      isReviewed: false
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Pending review not found."
      });
    }

    // Get exercise details
    const exercise = await Exercise.findById(review.exerciseId);

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found."
      });
    }

    // Get the user's previous incorrect answer
    const attempt = await ExerciseAttempt.findOne({
      userId: req.userId,
      exerciseId: exercise._id,
      isCorrect: false
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: "Incorrect answer not found."
      });
    }

    let correctAnswer;

    if (exercise.type === "multiple_choice") {
      correctAnswer = exercise.correctAnswer;
    } else if (exercise.type === "fill_blank") {
      correctAnswer = exercise.acceptedAnswers.join(" / ");
    } else if (exercise.type === "match_pairs") {
      correctAnswer = JSON.stringify(exercise.correctPairs);
    }

    const explanation = await generateWrongAnswerExplanation({
      question: exercise.question,
      userAnswer: JSON.stringify(attempt.answer),
      correctAnswer
    });

    return res.status(200).json({
      success: true,
      explanation
    });

  } catch (error) {
    console.error("AI explanation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI explanation."
    });
  }
};
