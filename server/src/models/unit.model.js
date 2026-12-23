import mongoose from "mongoose";

const unitSchema = new mongoose.Schema(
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

        order: {
            type: Number,
            required: true,
            unique: true
        },

        level: {
            type: String,
            enum: ["Beginner", "Intermediate", "Advanced"],
            default: "Beginner"
        }
    },
    {
        timestamps: true
    }
);

const Unit = mongoose.model("Unit", unitSchema);

export default Unit;