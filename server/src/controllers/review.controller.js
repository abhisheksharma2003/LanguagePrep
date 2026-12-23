
import mongoose from "mongoose";

import ReviewQueue from "../models/reviewQueue.model.js";
import Exercise from "../models/exercise.model.js";
import ExerciseAttempt from "../models/exerciseAttempt.model.js";
import { updateDailyProgress } from "../utils/progress.utils.js";

// GET PENDING REVIEWS
export const getPendingReviews = async (req, res) => {
  try {
    const reviews = await ReviewQueue.find({
      userId: req.userId,
      isReviewed: false
    })
      .populate({
        path: "exerciseId",
        select: "type question options leftItems rightItems sentence lessonId order"
      })
      .sort({ lastAttemptAt: -1 });

    const formattedReviews = reviews
      .filter(review => review.exerciseId)
      .map(review => ({
        _id: review._id,
        exercise: review.exerciseId,
        wrongAttempts: review.wrongAttempts,
        lastAttemptAt: review.lastAttemptAt
      }));

    return res.status(200).json({
      success: true,
      totalPendingReviews: formattedReviews.length,
      reviews: formattedReviews
    });

  } catch (error) {
    console.error("Pending reviews error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending reviews."
    });
  }
};


// SUBMIT REVIEW ANSWER
export const submitReviewAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const { answer } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID."
      });
    }

    if (
      answer === undefined ||
      answer === null ||
      answer === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Answer is required."
      });
    }

    const review = await ReviewQueue.findOne({
      _id: id,
      userId: req.userId,
      isReviewed: false
    });

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Pending review not found."
      });
    }

    const exercise = await Exercise.findById(review.exerciseId);

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found."
      });
    }

    let isCorrect = false;

    // MULTIPLE CHOICE AND FILL BLANK
    if (
      exercise.type === "multiple_choice" ||
      exercise.type === "fill_blank"
    ) {
      const normalizedAnswer = String(answer).trim().toLowerCase();

      const correctAnswers =
        exercise.type === "multiple_choice"
          ? [exercise.correctAnswer]
          : exercise.acceptedAnswers;

      isCorrect = correctAnswers.some(
        item =>
          String(item).trim().toLowerCase() === normalizedAnswer
      );
    }

    // MATCH PAIRS
    if (exercise.type === "match_pairs") {
      if (!Array.isArray(answer)) {
        return res.status(400).json({
          success: false,
          message: "Answer must be an array of pairs."
        });
      }

      const normalizePairs = pairs =>
        pairs.map(pair => ({
          left: String(pair.left).trim().toLowerCase(),
          right: String(pair.right).trim().toLowerCase()
        })).sort((a, b) => a.left.localeCompare(b.left));

      isCorrect =
        JSON.stringify(normalizePairs(answer)) ===
        JSON.stringify(normalizePairs(exercise.correctPairs));
    }

    let xpAwarded = 0;

    if (isCorrect) {
      xpAwarded = exercise.points;

      await ExerciseAttempt.findOneAndUpdate(
        {
          userId: req.userId,
          exerciseId: exercise._id
        },
        {
          $set: {
            answer,
            isCorrect: true,
            xpAwarded
          },
          $inc: {
            attempts: 1
          }
        },
        {
          upsert: true,
          returnDocument: "after",
          setDefaultsOnInsert: true
        }
      );

      await updateDailyProgress(req.userId, xpAwarded);

      review.isReviewed = true;
      await review.save();

    } else {
      await ExerciseAttempt.findOneAndUpdate(
        {
          userId: req.userId,
          exerciseId: exercise._id
        },
        {
          $set: {
            answer,
            isCorrect: false
          },
          $inc: {
            attempts: 1
          }
        }
      );

      review.wrongAttempts += 1;
      review.lastAttemptAt = new Date();

      await review.save();
    }

    return res.status(200).json({
      success: true,
      isCorrect,
      message: isCorrect
        ? "Correct answer! Review completed."
        : "Incorrect answer. Try again.",
      xpAwarded,
      ...(isCorrect && {
        correctAnswer:
          exercise.type === "multiple_choice"
            ? exercise.correctAnswer
            : exercise.type === "fill_blank"
              ? exercise.acceptedAnswers
              : exercise.correctPairs
      })
    });

  } catch (error) {
    console.error("Review submission error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit review answer."
    });
  }
};
