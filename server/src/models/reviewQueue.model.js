import mongoose from "mongoose";

const reviewQueueSchema = new mongoose.Schema(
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

    isReviewed: {
      type: Boolean,
      default: false
    },

    wrongAttempts: {
      type: Number,
      default: 1
    },

    lastAttemptAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

// One review record per user per exercise
reviewQueueSchema.index(
  { userId: 1, exerciseId: 1 },
  { unique: true }
);

const ReviewQueue = mongoose.model(
  "ReviewQueue",
  reviewQueueSchema
);

export default ReviewQueue;
