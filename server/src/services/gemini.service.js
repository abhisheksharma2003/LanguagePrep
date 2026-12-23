import { GoogleGenAI } from "@google/genai";

export const generateWrongAnswerExplanation = async ({
  question,
  userAnswer,
  correctAnswer
}) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Gemini API key is missing.");
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: `
        You are a friendly German language tutor.

        Explain the following incorrect answer to a beginner.

        Question: ${question}
        User's answer: ${userAnswer}
        Correct answer: ${correctAnswer}

        Instructions:
        1. Explain why the user's answer is incorrect.
        2. Explain the correct answer in simple English.
        3. Give one short example if useful.
        4. Keep the explanation under 100 words.
        5. Be encouraging and beginner-friendly.
      `
    });

    return response.text;

  } catch (error) {
  console.error("Gemini API Error Details:", {
    message: error.message,
    status: error.status,
    code: error.code,
    details: error.errorDetails
  });

  throw error;
}
};