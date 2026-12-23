import mongoose from "mongoose";
import Unit from "../models/unit.model.js";
import Lesson from "../models/lesson.model.js";
import Exercise from "../models/exercise.model.js";
import UserProgress from "../models/userProgress.model.js";
import ExerciseAttempt from "../models/exerciseAttempt.model.js";
import { updateDailyProgress } from "../utils/progress.utils.js";

export const getLessonDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate Lesson ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson ID."
      });
    }

    // 2. Find the requested lesson
    const lesson = await Lesson.findOne({
      _id: id,
      isActive: true
    });

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found."
      });
    }

    // 3. Get user's progress
    const progress = await UserProgress.findOne({
      userId: req.userId
    });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "User progress not found."
      });
    }

    // 4. Get units and lessons in learning order
    const units = await Unit.find().sort({ order: 1 });

    let orderedLessons = [];

    for (const unit of units) {
      const unitLessons = await Lesson.find({
        unitId: unit._id,
        isActive: true
      }).sort({ order: 1 });

      orderedLessons.push(...unitLessons);
    }

    // 5. Check whether the previous lesson is completed
    const currentIndex = orderedLessons.findIndex(
      item => item._id.toString() === id
    );

    const completedSet = new Set(
      progress.completedLessons.map(
        item => item.toString()
      )
    );

    if (currentIndex > 0) {
      const previousLesson = orderedLessons[currentIndex - 1];

      if (!completedSet.has(previousLesson._id.toString())) {
        return res.status(403).json({
          success: false,
          message: "Complete the previous lesson first."
        });
      }
    }

    // 6. Fetch exercises without correct answers
    const exercises = await Exercise.find({
      lessonId: lesson._id
    })
      .sort({ order: 1 })
      .select(
        "-correctAnswer -correctPairs -acceptedAnswers"
      );

    // 7. Send lesson details
    return res.status(200).json({
      success: true,
      lesson: {
        _id: lesson._id,
        title: lesson.title,
        description: lesson.description,
        xpReward: lesson.xpReward
      },
      exercises
    });

  } catch (error) {
    console.error("Get lesson details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch lesson details."
    });
  }
};


export const completeLesson = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate lesson ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lesson ID."
      });
    }

    // 2. Find lesson
    const lesson = await Lesson.findOne({
      _id: id,
      isActive: true
    });

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found."
      });
    }

    // 3. Check previous lesson completion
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
      item => item._id.toString() === id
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
        $setOnInsert: { userId: req.userId }
      },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true
      }
    );

    if (currentIndex > 0) {
      const previousLesson = orderedLessons[currentIndex - 1];

      const previousCompleted = progress.completedLessons.some(
        item => item.toString() === previousLesson._id.toString()
      );

      if (!previousCompleted) {
        return res.status(403).json({
          success: false,
          message: "Complete the previous lesson first."
        });
      }
    }

    // 4. Check whether lesson is already completed
    const alreadyCompleted = progress.completedLessons.some(
      item => item.toString() === id
    );

    if (alreadyCompleted) {
      return res.status(409).json({
        success: false,
        message: "Lesson is already completed."
      });
    }

    // 5. Fetch all exercises of this lesson
    const exercises = await Exercise.find({
      lessonId: lesson._id
    }).select("_id");

    if (exercises.length === 0) {
      return res.status(400).json({
        success: false,
        message: "This lesson has no exercises."
      });
    }

    const exerciseIds = exercises.map(item => item._id);

    // 6. Check correctly completed exercises
    const correctAttempts = await ExerciseAttempt.countDocuments({
      userId: req.userId,
      exerciseId: { $in: exerciseIds },
      isCorrect: true
    });

    if (correctAttempts !== exercises.length) {
      return res.status(400).json({
        success: false,
        message: "Complete all exercises correctly first.",
        completedExercises: correctAttempts,
        totalExercises: exercises.length
      });
    }

    // 7. Add lesson to completed list and award bonus XP
    const updatedProgress = await UserProgress.findOneAndUpdate(
       {
    userId: req.userId,
    completedLessons: { $ne: lesson._id }
  },
  {
    $addToSet: {
      completedLessons: lesson._id
    }
  },
  {
    returnDocument: "after"
  }
   );

    if (!updatedProgress) {
      return res.status(409).json({
        success: false,
        message: "Lesson is already completed."
      });
    }

    const finalProgress = await updateDailyProgress(
  req.userId,
  lesson.xpReward
);

    return res.status(200).json({
      success: true,
      message: "Lesson completed successfully!",
      lesson: {
        id: lesson._id,
        title: lesson.title
      },
      xpAwarded: lesson.xpReward,
      totalXp: finalProgress.totalXp,
      completedLessons: updatedProgress.completedLessons.length
    });

  } catch (error) {
    console.error("Complete lesson error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to complete lesson."
    });
  }
};

