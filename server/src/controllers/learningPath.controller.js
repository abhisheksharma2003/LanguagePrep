import Unit from "../models/unit.model.js";
import Lesson from "../models/lesson.model.js";
import UserProgress from "../models/userProgress.model.js";

export const getLearningPath = async (req, res) => {
  try {
    // 1. User ka progress document find karo.
    // Agar nahi hai, toh automatically create ho jayega.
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

    // 2. Saare units order ke according fetch karo.
    const units = await Unit.find().sort({ order: 1 });

    // 3. Saare active lessons fetch karo.
    const lessons = await Lesson.find({
      isActive: true
    }).sort({ order: 1 });

    // 4. Completed lesson IDs ko Set mein convert karo.
    const completedSet = new Set(
      progress.completedLessons.map(id => id.toString())
    );

    let previousLessonCompleted = true;

    // 5. Har unit ke lessons ke saath unlock status calculate karo.
    const learningPath = units.map(unit => {
      const unitLessons = lessons
        .filter(lesson => lesson.unitId.toString() === unit._id.toString())
        .sort((a, b) => a.order - b.order);

      const formattedLessons = unitLessons.map(lesson => {
        const lessonId = lesson._id.toString();

        const isCompleted = completedSet.has(lessonId);
        const isUnlocked = previousLessonCompleted;

        // Current lesson complete hai ya nahi,
        // ye next lesson ke unlock status ko affect karega.
        previousLessonCompleted = isCompleted;

        return {
          _id: lesson._id,
          title: lesson.title,
          description: lesson.description,
          order: lesson.order,
          xpReward: lesson.xpReward,
          isCompleted,
          isUnlocked
        };
      });

      return {
        _id: unit._id,
        title: unit.title,
        description: unit.description,
        level: unit.level,
        order: unit.order,
        lessons: formattedLessons
      };
    });

    return res.status(200).json({
      success: true,
      progress: {
        totalXp: progress.totalXp,
        hearts: progress.hearts,
        currentStreak: progress.currentStreak,
        completedLessons: progress.completedLessons.length
      },
      learningPath
    });

  } catch (error) {
    console.error("Learning path error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch learning path."
    });
  }
};