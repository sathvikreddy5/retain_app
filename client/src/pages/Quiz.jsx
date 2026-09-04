import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

function Quiz() {
  const { topicId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch quiz
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/quizzes/${topicId}`,
        );

        setQuiz(response.data);
        setAnswers(new Array(response.data.questions.length).fill(null));
      } catch (err) {
        console.error(err);
        setError("Failed to load quiz.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [topicId]);

  // Select answer
  const handleAnswer = (answerIndex) => {
    const updatedAnswers = [...answers];

    updatedAnswers[currentQuestion] = answerIndex;

    setAnswers(updatedAnswers);
  };

  // Submit quiz
  const handleSubmit = async () => {
    // Make sure all questions are answered
    if (answers.some((answer) => answer === null)) {
      setError("Please answer all questions before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      // Get logged-in student
      const student = JSON.parse(localStorage.getItem("student"));

      const response = await axios.post(
        `http://localhost:5000/api/quizzes/${quiz._id}/submit`,
        {
          answers,
          studentId: student?.id,
        },
      );

      // Send result to result page
      navigate("/quiz-result", {
        state: response.data,
      });
    } catch (err) {
      console.error(err);

      setError(err.response?.data?.message || "Failed to submit quiz.");
    } finally {
      setSubmitting(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-slate-500">Loading quiz...</p>
      </div>
    );
  }

  // Error
  if (error && !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <p className="text-red-500">{error}</p>

          <button
            onClick={() => navigate("/")}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-white"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return null;
  }

  const question = quiz.questions[currentQuestion];

  const isLastQuestion = currentQuestion === quiz.questions.length - 1;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/")}
            className="mb-5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            ← Back to Dashboard
          </button>

          <p className="text-sm font-medium text-indigo-600">
            RETAIN Assessment
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            {quiz.topicName}
          </h1>

          <p className="mt-2 text-slate-500">
            Test your understanding and improve your retention.
          </p>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-slate-600">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </span>

            <span className="text-slate-400">
              {Math.round(
                ((currentQuestion + 1) / quiz.questions.length) * 100,
              )}
              %
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{
                width: `${
                  ((currentQuestion + 1) / quiz.questions.length) * 100
                }%`,
              }}
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Question Card */}
        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xl font-semibold leading-relaxed text-slate-900">
            {question.question}
          </p>

          {/* Options */}
          <div className="mt-7 space-y-3">
            {question.options.map((option, index) => {
              const selected = answers[currentQuestion] === index;

              return (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  className={`flex w-full items-center rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`mr-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
                      selected
                        ? "border-indigo-500 bg-indigo-600 text-white"
                        : "border-slate-300 text-slate-500"
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span className="font-medium">{option}</span>
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div className="mt-8 flex justify-between gap-4">
            <button
              disabled={currentQuestion === 0}
              onClick={() => setCurrentQuestion(currentQuestion - 1)}
              className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            {!isLastQuestion ? (
              <button
                disabled={answers[currentQuestion] === null}
                onClick={() => setCurrentQuestion(currentQuestion + 1)}
                className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            ) : (
              <button
                disabled={submitting || answers[currentQuestion] === null}
                onClick={handleSubmit}
                className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Quiz"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Quiz;
