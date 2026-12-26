import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/controllers/db.js";
import authRoutes from "./src/routes/auth.routes.js";
import userRoutes from "./src/routes/user.routes.js";
import learningPathRoutes from "./src/routes/learningPath.routes.js";
import lessonRoutes from "./src/routes/lesson.routes.js";
import exerciseRoutes from "./src/routes/exercise.routes.js";
import reviewRoutes from "./src/routes/review.routes.js";
import aiRoutes from "./src/routes/ai.routes.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: ["http://localhost:5173",
            "https://language-prep-chi.vercel.app"
    ]
}));

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use("/api/learning-path", learningPathRoutes);

app.use("/api/lessons", lessonRoutes);

app.use("/api/exercises", exerciseRoutes);

app.use("/api/review", reviewRoutes);

app.use("/api/ai", aiRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to LanguagePrep API!"
    });
});

const PORT = process.env.PORT || 10000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();