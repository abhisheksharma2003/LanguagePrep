import User from "../models/user.model.js";
import UserProgress from "../models/userProgress.model.js";
import { getLocalDate } from "../utils/date.utils.js";

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-passwordHash");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
};


export const updatePreferences = async (req, res) => {
  try {
    const { targetLanguage, dailyXpGoal } = req.body;

    // 1. Check whether at least one preference is provided
    if (targetLanguage === undefined && dailyXpGoal === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one preference."
      });
    }

    // 2. Validate target language
    if (
      targetLanguage !== undefined &&
      targetLanguage !== "German"
    ) {
      return res.status(400).json({
        success: false,
        message: "Currently, only German is supported."
      });
    }

    // 3. Validate daily XP goal
    if (
      dailyXpGoal !== undefined &&
      ![20, 50, 100].includes(dailyXpGoal)
    ) {
      return res.status(400).json({
        success: false,
        message: "Daily XP goal must be 20, 50, or 100."
      });
    }

    // 4. Update user preferences
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      {
        $set: {
          ...(targetLanguage !== undefined && { targetLanguage }),
          ...(dailyXpGoal !== undefined && { dailyXpGoal })
        }
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    ).select("-passwordHash");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    // 5. Send response
    return res.status(200).json({
      success: true,
      message: "Preferences updated successfully!",
      user: updatedUser
    });

  } catch (error) {
    console.error("Update preferences error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error."
    });
  }
};


export const getUserProgress = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "dailyXpGoal timezone"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const progress = await UserProgress.findOne({
      userId: req.userId
    });

    if (!progress) {
      return res.status(200).json({
        success: true,
        progress: {
          totalXp: 0,
          dailyXpEarned: 0,
          dailyXpGoal: user.dailyXpGoal,
          goalCompleted: false,
          goalPercentage: 0,
          currentStreak: 0,
          hearts: 5,
          completedLessons: 0
        }
      });
    }

    const today = getLocalDate(user.timezone);

    const dailyXpEarned =
      progress.dailyXpDate === today
        ? progress.dailyXpEarned
        : 0;

    const goalPercentage = Math.min(
      Math.round((dailyXpEarned / user.dailyXpGoal) * 100),
      100
    );

    return res.status(200).json({
      success: true,
      progress: {
        totalXp: progress.totalXp,
        dailyXpEarned,
        dailyXpGoal: user.dailyXpGoal,
        goalCompleted: dailyXpEarned >= user.dailyXpGoal,
        goalPercentage,
        currentStreak: progress.currentStreak,
        hearts: progress.hearts,
        completedLessons: progress.completedLessons.length
      }
    });

  } catch (error) {
    console.error("User progress error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user progress."
    });
  }
};


