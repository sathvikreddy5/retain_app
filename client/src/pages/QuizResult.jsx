import { useLocation, useNavigate } from "react-router-dom";

function QuizResult() {
  const location = useLocation();
  const navigate = useNavigate();

  const result = location.state;

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800">
            No quiz result found
          </h2>

          <button
            onClick={() => navigate("/")}
            className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-white"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const {
    score,
    total,
    percentage,
    topicName,
    previousRetention,
    newRetention,
    risk,
    revisionDays,
    nextRevision,
  } = result;

  const retentionIncrease =
    newRetention !== undefined && previousRetention !== undefined
      ? newRetention - previousRetention
      : 0;

  const getRiskStyle = () => {
    if (risk === "HIGH") {
      return "bg-red-100 text-red-700 border-red-200";
    }

    if (risk === "MEDIUM") {
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    }

    return "bg-green-100 text-green-700 border-green-200";
  };

  const getMessage = () => {
    if (percentage >= 80) {
      return "Excellent! Your understanding of this topic is strong.";
    }

    if (percentage >= 60) {
      return "Good attempt! A little revision will strengthen your retention.";
    }

    return "This topic needs more revision. RETAIN has scheduled it for you.";
  };

  const formattedRevisionDate = nextRevision
    ? new Date(nextRevision).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not scheduled";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
            ✓
          </div>

          <h1 className="text-3xl font-bold text-slate-900">Quiz Completed</h1>

          <p className="mt-2 text-slate-500">{topicName}</p>
        </div>

        {/* Score Card */}
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <div className="text-center">
            <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
              Your Score
            </p>

            <div className="mt-3 text-5xl font-bold text-indigo-600">
              {percentage}%
            </div>

            <p className="mt-2 text-slate-500">
              {score} out of {total} questions correct
            </p>

            <p className="mt-5 text-slate-700">{getMessage()}</p>
          </div>

          {/* Retention Section */}
          {newRetention !== undefined && (
            <div className="mt-8 border-t border-slate-200 pt-8">
              <h2 className="text-xl font-bold text-slate-900">
                Retention Intelligence
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                RETAIN updated your knowledge retention after this assessment.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {/* Previous Retention */}
                <div className="rounded-xl bg-slate-50 p-5">
                  <p className="text-sm text-slate-500">Previous Retention</p>

                  <p className="mt-2 text-3xl font-bold text-slate-800">
                    {previousRetention}%
                  </p>
                </div>

                {/* New Retention */}
                <div className="rounded-xl bg-indigo-50 p-5">
                  <p className="text-sm text-indigo-600">Current Retention</p>

                  <p className="mt-2 text-3xl font-bold text-indigo-700">
                    {newRetention}%
                  </p>
                </div>

                {/* Improvement */}
                <div className="rounded-xl bg-green-50 p-5">
                  <p className="text-sm text-green-600">Improvement</p>

                  <p className="mt-2 text-3xl font-bold text-green-700">
                    {retentionIncrease >= 0 ? "+" : ""}
                    {retentionIncrease}%
                  </p>
                </div>
              </div>

              {/* Retention Bar */}
              <div className="mt-6">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-500">Retention Level</span>

                  <span className="font-semibold text-slate-700">
                    {newRetention}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{
                      width: `${newRetention}%`,
                    }}
                  />
                </div>
              </div>

              {/* Risk + Revision */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {/* Risk */}
                <div className={`rounded-xl border p-5 ${getRiskStyle()}`}>
                  <p className="text-sm font-medium">Forgetting Risk</p>

                  <p className="mt-2 text-2xl font-bold">{risk}</p>
                </div>

                {/* Revision */}
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5">
                  <p className="text-sm font-medium text-indigo-600">
                    Next Revision
                  </p>

                  <p className="mt-2 text-lg font-bold text-indigo-700">
                    {formattedRevisionDate}
                  </p>

                  <p className="mt-1 text-sm text-indigo-600">
                    Scheduled in {revisionDays} day
                    {revisionDays !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => navigate("/")}
              className="flex-1 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
              Go to Dashboard
            </button>

            <button
              onClick={() => navigate(-1)}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuizResult;
