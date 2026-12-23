
import "dotenv/config";
import mongoose from "mongoose";

import Unit from "../models/unit.model.js";
import Lesson from "../models/lesson.model.js";
import Exercise from "../models/exercise.model.js";

const seedData = async () => {
  try {
    // 1. Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected!");

    // 2. Create or update Unit
    const unit = await Unit.findOneAndUpdate(
      { order: 1 },
      {
        $set: {
          title: "German Basics",
          description: "Learn basic German words and sentences.",
          order: 1,
          level: "Beginner"
        }
      },
      { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
    );

    console.log("Unit created:", unit.title);

    // 3. Create or update Lessons
    const lessonsData = [
      {
        title: "Greetings",
        description: "Learn basic German greetings.",
        order: 1,
        xpReward: 20,
        isActive: true
      },
      {
        title: "Basic Words and Numbers",
        description: "Learn common German words and numbers.",
        order: 2,
        xpReward: 20,
        isActive: true
      },
      {
        title: "Introduce Yourself",
        description: "Learn how to introduce yourself in German.",
        order: 3,
        xpReward: 20,
        isActive: true
      }
    ];

    const lessons = [];

    for (const lessonData of lessonsData) {
      const lesson = await Lesson.findOneAndUpdate(
        { unitId: unit._id, order: lessonData.order },
        {
          $set: {
            ...lessonData,
            unitId: unit._id
          }
        },
        { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
      );

      lessons.push(lesson);
    }

    console.log("Lessons created:", lessons.length);

    // 4. Create Exercises
    const exercisesData = [
      // LESSON 1: Greetings
      {
        lessonOrder: 1,
        order: 1,
        type: "multiple_choice",
        question: "What does 'Hallo' mean?",
        options: ["Hello", "Goodbye", "Thank you"],
        correctAnswer: "Hello",
        points: 1
      },
      {
        lessonOrder: 1,
        order: 2,
        type: "match_pairs",
        question: "Match the German words with their meanings.",
        leftItems: ["Hallo", "Tschüss"],
        rightItems: ["Goodbye", "Hello"],
        correctPairs: [
          { left: "Hallo", right: "Hello" },
          { left: "Tschüss", right: "Goodbye" }
        ],
        points: 1
      },
      {
        lessonOrder: 1,
        order: 3,
        type: "fill_blank",
        question: "Complete the German greeting.",
        sentence: "Guten ____",
        acceptedAnswers: ["Morgen"],
        points: 1
      },

      // LESSON 2: Basic Words and Numbers
      {
        lessonOrder: 2,
        order: 1,
        type: "multiple_choice",
        question: "What does 'Danke' mean?",
        options: ["Please", "Thank you", "One"],
        correctAnswer: "Thank you",
        points: 1
      },
      {
        lessonOrder: 2,
        order: 2,
        type: "match_pairs",
        question: "Match the German numbers with their meanings.",
        leftItems: ["Eins", "Zwei", "Drei"],
        rightItems: ["Three", "One", "Two"],
        correctPairs: [
          { left: "Eins", right: "One" },
          { left: "Zwei", right: "Two" },
          { left: "Drei", right: "Three" }
        ],
        points: 1
      },
      {
        lessonOrder: 2,
        order: 3,
        type: "fill_blank",
        question: "Complete the German word for 'Please'.",
        sentence: "Bitte means ____",
        acceptedAnswers: ["Please"],
        points: 1
      },

      // LESSON 3: Introduce Yourself
      {
        lessonOrder: 3,
        order: 1,
        type: "multiple_choice",
        question: "What does 'Ich heiße Anna' mean?",
        options: [
          "My name is Anna",
          "I come from Anna",
          "Good morning Anna"
        ],
        correctAnswer: "My name is Anna",
        points: 1
      },
      {
        lessonOrder: 3,
        order: 2,
        type: "match_pairs",
        question: "Match the German phrases with their meanings.",
        leftItems: ["Ich heiße", "Ich komme aus"],
        rightItems: ["I come from", "My name is"],
        correctPairs: [
          { left: "Ich heiße", right: "My name is" },
          { left: "Ich komme aus", right: "I come from" }
        ],
        points: 1
      },
      {
        lessonOrder: 3,
        order: 3,
        type: "fill_blank",
        question: "Complete the German sentence.",
        sentence: "Ich ____ Anna.",
        acceptedAnswers: ["heiße", "heisse"],
        points: 1
      }
    ];

    for (const exerciseData of exercisesData) {
      const lesson = lessons.find(
        (item) => item.order === exerciseData.lessonOrder
      );

      const { lessonOrder, ...exercise } = exerciseData;

      await Exercise.findOneAndUpdate(
        {
          lessonId: lesson._id,
          order: exercise.order
        },
        {
          $set: {
            ...exercise,
            lessonId: lesson._id
          }
        },
        { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
      );
    }

    console.log("Exercises created:", exercisesData.length);
    console.log("Seed data completed successfully!");

  } catch (error) {
    console.error("Seed error:", error);
    process.exitCode = 1;
  } finally {
    // 5. Close MongoDB connection
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
};

seedData();
