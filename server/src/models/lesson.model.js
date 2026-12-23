import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        unitId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Unit",
            required: true
        },

        order: {
            type: Number,
            required: true
        },

        xpReward: {
            type: Number,
            default: 20
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

lessonSchema.index(
    { unitId: 1, order: 1 },
    { unique: true }
);

const Lesson = mongoose.model("Lesson", lessonSchema);

export default Lesson;