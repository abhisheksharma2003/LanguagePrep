
import User from "../models/user.model.js";
import UserProgress from "../models/userProgress.model.js";
import { getLocalDate, getYesterdayDate } from "./date.utils.js";

export const updateDailyProgress = async (userId, xpEarned) => {
  const user = await User.findById(userId).select("timezone");

  if (!user) {
    throw new Error("User not found.");
  }

  const timezone = user.timezone || "Asia/Kolkata";
  const today = getLocalDate(timezone);
  const yesterday = getYesterdayDate(today);

  const progress = await UserProgress.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true
    }
  );

  let newStreak = progress.currentStreak;

  if (progress.lastActiveDate !== today) {
    if (progress.lastActiveDate === yesterday) {
      newStreak += 1;
    } else {
      newStreak = 1;
    }
  }

  const newDailyXp =
    progress.dailyXpDate === today
      ? progress.dailyXpEarned + xpEarned
      : xpEarned;

  const updatedProgress = await UserProgress.findOneAndUpdate(
    { userId },
    {
      $inc: { totalXp: xpEarned },
      $set: {
        currentStreak: newStreak,
        lastActiveDate: today,
        dailyXpEarned: newDailyXp,
        dailyXpDate: today
      }
    },
    { returnDocument: "after" }
  );

  return updatedProgress;
};
