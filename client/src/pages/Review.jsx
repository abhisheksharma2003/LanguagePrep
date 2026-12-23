
import { useEffect, useState } from "react";
import API from "../services/api";

const Review = () => {
  const [reviews, setReviews] = useState([]);
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const [explanations, setExplanations] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState({});

  const fetchReviews = async () => {
    try {
      const response = await API.get("/review");
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleAnswerChange = (reviewId, value) => {
    setAnswers(prev => ({
      ...prev,
      [reviewId]: value
    }));
  };

  const handlePairChange = (reviewId, left, right) => {
    setAnswers(prev => ({
      ...prev,
      [reviewId]: {
        ...(prev[reviewId] || {}),
        [left]: right
      }
    }));
  };

  const handleSubmit = async (review) => {
    const exercise = review.exercise;
    const reviewId = review._id;
    const answer = answers[reviewId];

    if (
      answer === undefined ||
      answer === null ||
      answer === ""
    ) {
      setFeedback(prev => ({
        ...prev,
        [reviewId]: "Please select or enter an answer."
      }));
      return;
    }

    if (
      exercise.type === "match_pairs" &&
      (!answer || Object.keys(answer).length !== exercise.leftItems.length ||
       Object.values(answer).some(value => !value))
    ) {
      setFeedback(prev => ({
        ...prev,
        [reviewId]: "Please match all pairs."
      }));
      return;
    }

    let submittedAnswer = answer;

    if (exercise.type === "match_pairs") {
      submittedAnswer = exercise.leftItems.map(left => ({
        left,
        right: answer[left]
      }));
    }

    try {
      setSubmitting(prev => ({ ...prev, [reviewId]: true }));

      const response = await API.post(
        `/review/${reviewId}/submit`,
        { answer: submittedAnswer }
      );

      if (response.data.isCorrect) {
        setFeedback(prev => ({
          ...prev,
          [reviewId]: "Correct answer! Review completed. 🎉"
        }));

        setReviews(prev =>
          prev.filter(item => item._id !== reviewId)
        );
      } else {
        setFeedback(prev => ({
          ...prev,
          [reviewId]: "Incorrect answer. Try again."
        }));

        try {
          const aiResponse = await API.post(
            `/ai/explain/${reviewId}`
          );

          setExplanations(prev => ({
            ...prev,
            [reviewId]:
              aiResponse.data.explanation ||
              aiResponse.data.message ||
              "Explanation unavailable."
          }));
        } catch (aiError) {
          console.error("AI explanation error:", aiError);
        }
      }
    } catch (error) {
      setFeedback(prev => ({
        ...prev,
        [reviewId]:
          error.response?.data?.message ||
          "Failed to submit answer."
      }));
    } finally {
      setSubmitting(prev => ({
        ...prev,
        [reviewId]: false
      }));
    }
  };

  if (loading) {
    return <h2>Loading review questions...</h2>;
  }

  return (
    <div>
      <h1>Review Questions 🔄</h1>
      <p>Practice your incorrect answers and improve your German.</p>

      {reviews.length === 0 ? (
        <div className="card">
          <h2>All caught up! 🎉</h2>
          <p>You don't have any pending review questions.</p>
        </div>
      ) : (
        <>
          <h3>Pending Questions: {reviews.length}</h3>

          {reviews.map(review => {
            const exercise = review.exercise;

            return (
              <div className="card" key={review._id}>
                <p style={{ color: "#a78bfa" }}>
                  {exercise.type.replaceAll("_", " ").toUpperCase()}
                </p>

                <h3>{exercise.question}</h3>

                {/* Multiple Choice */}
                {exercise.type === "multiple_choice" && (
                  <div>
                    {exercise.options.map(option => (
                      <label
                        key={option}
                        style={{
                          display: "block",
                          padding: "10px",
                          margin: "8px 0",
                          background: "#0f172a",
                          borderRadius: "8px"
                        }}
                      >
                        <input
                          type="radio"
                          name={review._id}
                          value={option}
                          checked={answers[review._id] === option}
                          onChange={() =>
                            handleAnswerChange(review._id, option)
                          }
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                )}

                {/* Fill in the Blanks */}
                {exercise.type === "fill_blank" && (
                  <div>
                    <p>{exercise.sentence}</p>

                    <input
                      type="text"
                      placeholder="Enter your answer"
                      value={answers[review._id] || ""}
                      onChange={e =>
                        handleAnswerChange(review._id, e.target.value)
                      }
                    />
                  </div>
                )}

                {/* Match Pairs */}
                {exercise.type === "match_pairs" && (
                  <div>
                    {exercise.leftItems.map(left => (
                      <div
                        key={left}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          margin: "12px 0"
                        }}
                      >
                        <span style={{ flex: 1 }}>{left}</span>

                        <select
                          value={answers[review._id]?.[left] || ""}
                          onChange={e =>
                            handlePairChange(
                              review._id,
                              left,
                              e.target.value
                            )
                          }
                        >
                          <option value="">Select match</option>

                          {exercise.rightItems.map(right => (
                            <option key={right} value={right}>
                              {right}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => handleSubmit(review)}
                  disabled={submitting[review._id]}
                >
                  {submitting[review._id] ? "Checking..." : "Submit Answer"}
                </button>

                {feedback[review._id] && (
                  <p style={{ color: "#a78bfa" }}>
                    {feedback[review._id]}
                  </p>
                )}

                {explanations[review._id] && (
                  <div
                    style={{
                      padding: "14px",
                      background: "#0f172a",
                      borderRadius: "10px",
                      marginTop: "12px"
                    }}
                  >
                    <h4>🤖 AI Explanation</h4>
                    <p>{explanations[review._id]}</p>
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};

export default Review;
