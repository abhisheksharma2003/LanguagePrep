import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        passwordHash: {
            type: String,
            required: true
        },

        targetLanguage: {
            type: String,
            enum: ["German"],
            default: "German"
        },

        dailyXpGoal: {
            type: Number,
            enum: [20, 50, 100],
            default: 50
        },

        timezone: {
            type: String,
            default: "Asia/Kolkata"
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;