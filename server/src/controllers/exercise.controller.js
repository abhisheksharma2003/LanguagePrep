import Exercise from "../models/exercise.model.js";
import ExerciseAttempt from "../models/exerciseAttempt.model.js";
import ReviewQueue from "../models/reviewQueue.model.js";
import UserProgress from "../models/userProgress.model.js";
import Lesson from "../models/lesson.model.js";
import Unit from "../models/unit.model.js";
import mongoose from "mongoose";
import { updateDailyProgress } from "../utils/progress.utils.js";

const normalize = (value) =>
  String(value).trim().toLowerCase();

export const submitExerciseAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const { answer } = req.body;

    // 1. Validate exercise ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid exercise ID."
      });
    }

    if (answer === undefined || answer === null) {
      return res.status(400).json({
        success: false,
        message: "Answer is required."
      });
    }

    // 2. Find exercise
    const exercise = await Exercise.findById(id);

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found."
      });
    }

    // 3. Check lesson access
    const lesson = await Lesson.findById(exercise.lessonId);

    if (!lesson || !lesson.isActive) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found."
      });
    }

    const units = await Unit.find().sort({ order: 1 });
    const orderedLessons = [];

    for (const unit of units) {
      const unitLessons = await Lesson.find({
        unitId: unit._id,
        isActive: true
      }).sort({ order: 1 });

      orderedLessons.push(...unitLessons);
    }

    const currentIndex = orderedLessons.findIndex(
      item => item._id.toString() === lesson._id.toString()
    );

    if (currentIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found in learning path."
      });
    }

    const progress = await UserProgress.findOneAndUpdate(
      { userId: req.userId },
      {
        $setOnInsert: {
          userId: req.userId
        }
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true
      }
    );

    const completedSet = new Set(
      progress.completedLessons.map(item => item.toString())
    );

    if (
      currentIndex > 0 &&
      !completedSet.has(
        orderedLessons[currentIndex - 1]._id.toString()
      )
    ) {
      return res.status(403).json({
        success: false,
        message: "Complete the previous lesson first."
      });
    }

    // 4. Check previous successful attempt
    const existingAttempt = await ExerciseAttempt.findOne({
      userId: req.userId,
      exerciseId: id
    });

    if (existingAttempt?.isCorrect) {
      return res.status(409).json({
        success: false,
        message: "This exercise is already completed."
      });
    }

    if (progress.hearts <= 0) {
      return res.status(403).json({
        success: false,
        message: "No hearts remaining."
      });
    }

    // 5. Check answer according to exercise type
    let isCorrect = false;

    if (exercise.type === "multiple_choice") {
      if (typeof answer !== "string") {
        return res.status(400).json({
          success: false,
          message: "Answer must be a string."
        });
      }

      isCorrect =
        normalize(answer) === normalize(exercise.correctAnswer);
    }

    else if (exercise.type === "fill_blank") {
      if (typeof answer !== "string") {
        return res.status(400).json({
          success: false,
          message: "Answer must be a string."
        });
      }

      isCorrect = exercise.acceptedAnswers.some(
        item => normalize(item) === normalize(answer)
      );
    }

    else if (exercise.type === "match_pairs") {
      if (
        !Array.isArray(answer) ||
        !answer.every(
          pair =>
            pair &&
            typeof pair.left === "string" &&
            typeof pair.right === "string"
        )
      ) {
        return res.status(400).json({
          success: false,
          message: "Answer must contain valid pairs."
        });
      }

      const submittedPairs = answer
        .map(pair =>
          `${normalize(pair.left)}:${normalize(pair.right)}`
        )
        .sort();

      const correctPairs = exercise.correctPairs
        .map(pair =>
          `${normalize(pair.left)}:${normalize(pair.right)}`
        )
        .sort();

      isCorrect =
        submittedPairs.length === correctPairs.length &&
        submittedPairs.every(
          (pair, index) => pair === correctPairs[index]
        );
    }

    else {
      return res.status(400).json({
        success: false,
        message: "Unsupported exercise type."
      });
    }

    // 6. Calculate XP
    const xpAwarded = isCorrect ? exercise.points : 0;

    // 7. Save exercise attempt
    await ExerciseAttempt.findOneAndUpdate(
      {
        userId: req.userId,
        exerciseId: id
      },
      {
        $set: {
          answer,
          isCorrect,
          xpAwarded
        },
        $inc: {
          attempts: 1
        }
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
        runValidators: true
      }
    );

    // 8. Update XP or hearts
    if (isCorrect) {
     await updateDailyProgress(req.userId, exercise.points);
    } else {
      await UserProgress.updateOne(
        {
          userId: req.userId,
          hearts: { $gt: 0 }
        },
        {
          $inc: {
            hearts: -1
          }
        }
      );

      // 9. Add wrong answer to review queue
      await ReviewQueue.findOneAndUpdate(
        {
          userId: req.userId,
          exerciseId: id
        },
        {
          $set: {
            isReviewed: false,
            lastAttemptAt: new Date()
          },
          $setOnInsert: {
            userId: req.userId,
            exerciseId: id
          },
          $inc: {
            wrongAttempts: 1
          }
        },
        {
          upsert: true,
          returnDocument: "after",
          setDefaultsOnInsert: true
        }
      );
    }

    // 10. Send feedback
    return res.status(200).json({
      success: true,
      isCorrect,
      message: isCorrect
        ? "Correct answer!"
        : "Incorrect answer. Try again!",
      xpAwarded,
      correctAnswer:
        exercise.type === "multiple_choice"
          ? exercise.correctAnswer
          : undefined,
      acceptedAnswers:
        exercise.type === "fill_blank"
          ? exercise.acceptedAnswers
          : undefined,
      correctPairs:
        exercise.type === "match_pairs"
          ? exercise.correctPairs
          : undefined
    });

  } catch (error) {
    console.error("Submit exercise error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit answer."
    });
  }
};
