
import mongoose from "mongoose";

const exerciseAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    exerciseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exercise",
      required: true
    },

    answer: {
      type: mongoose.Schema.Types.Mixed
    },

    isCorrect: {
      type: Boolean,
      default: false
    },

    attempts: {
      type: Number,
      default: 0
    },

    xpAwarded: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// One attempt document per user per exercise
exerciseAttemptSchema.index(
  { userId: 1, exerciseId: 1 },
  { unique: true }
);

const ExerciseAttempt = mongoose.model(
  "ExerciseAttempt",
  exerciseAttemptSchema
);

export default ExerciseAttempt;
