
import mongoose from "mongoose";

const pairSchema = new mongoose.Schema(
  {
    left: {
      type: String,
      required: true
    },
    right: {
      type: String,
      required: true
    }
  },
  { _id: false }
);

const exerciseSchema = new mongoose.Schema(
  {
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      required: true
    },

    type: {
      type: String,
      enum: ["multiple_choice", "match_pairs", "fill_blank"],
      required: true
    },

    question: {
      type: String,
      required: true
    },

    order: {
      type: Number,
      required: true
    },

    // Multiple Choice fields
    options: {
      type: [String],
      default: []
    },

    correctAnswer: {
      type: String
    },

    // Match Pairs fields
    leftItems: {
      type: [String],
      default: []
    },

    rightItems: {
      type: [String],
      default: []
    },

    correctPairs: {
      type: [pairSchema],
      default: []
    },

    // Fill in the Blank fields
    sentence: {
      type: String
    },

    acceptedAnswers: {
      type: [String],
      default: []
    },

    points: {
      type: Number,
      default: 1
    }
  },
  { timestamps: true }
);

exerciseSchema.index({ lessonId: 1, order: 1 }, { unique: true });

const Exercise = mongoose.model("Exercise", exerciseSchema);

export default Exercise;
