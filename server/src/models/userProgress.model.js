import mongoose from "mongoose";

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    completedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lesson"
      }
    ],

    totalXp: {
      type: Number,
      default: 0
    },

    hearts: {
      type: Number,
      default: 5,
      min: 0,
      max: 5
    },

    currentStreak: {
      type: Number,
      default: 0
    },

    lastActiveDate: {
      type: String,
      default: null
    },

    dailyXpEarned: {
      type: Number,
      default: 0
    },

    dailyXpDate: {
      type: String,
      default: null
    }
  },
  { timestamps: true }
);

const UserProgress = mongoose.model(
  "UserProgress",
  userProgressSchema
);

export default UserProgress;
