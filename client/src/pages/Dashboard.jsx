import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Dashboard() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [progress, setProgress] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedStudent = localStorage.getItem("student");
    const token = localStorage.getItem("token");

    if (!token || !storedStudent) {
      navigate("/login");
      return;
    }

    const currentStudent = JSON.parse(storedStudent);

    setStudent(currentStudent);

    fetchDashboardData(currentStudent.id);
  }, [navigate]);

  const fetchDashboardData = async (studentId) => {
    try {
      const [coursesResponse, progressResponse] = await Promise.all([
        axios.get("http://localhost:5000/api/courses"),

        axios.get(`http://localhost:5000/api/progress/${studentId}`),
      ]);

      setCourses(coursesResponse.data);
      setProgress(progressResponse.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("student");

    navigate("/login");
  };

  /*
    Create a quick lookup:

    topicId → student progress
  */

  const progressMap = {};

  progress.forEach((item) => {
    progressMap[item.topicId] = item;
  });

  /*
    Overall retention
  */

  const overallRetention =
    progress.length > 0
      ? Math.round(
          progress.reduce((sum, item) => sum + item.retention, 0) /
            progress.length,
        )
      : 0;

  /*
    Risky topics
  */

  const riskyTopics = progress
    .filter((item) => item.retention < 60)
    .sort((a, b) => a.retention - b.retention);

  /*
    Upcoming revisions
  */

  const upcomingRevisions = progress
    .filter((item) => item.nextRevision)
    .sort((a, b) => new Date(a.nextRevision) - new Date(b.nextRevision))
    .slice(0, 5);

  const getRetentionColor = (retention) => {
    if (retention < 50) {
      return "text-red-600";
    }

    if (retention < 70) {
      return "text-yellow-600";
    }

    return "text-green-600";
  };

  const getRiskStyle = (retention) => {
    if (retention < 50) {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  const formatDate = (date) => {
    if (!date) {
      return "Not scheduled";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* NAVBAR */}

      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-indigo-600">RETAIN</h1>

            <p className="text-xs text-slate-400">Retention Intelligence</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {student?.name}
              </p>

              <p className="text-xs text-slate-400">{student?.email}</p>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* MAIN */}

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* WELCOME */}

        <div className="mb-8">
          <p className="text-sm font-medium text-indigo-600">
            Your Learning Overview
          </p>

          <h2 className="mt-1 text-3xl font-bold text-slate-900">
            Welcome back, {student?.name?.split(" ")[0]} 👋
          </h2>

          <p className="mt-2 text-slate-500">
            Let's make sure what you learn actually stays.
          </p>
        </div>

        {/* STATS */}

        <div className="grid gap-5 md:grid-cols-3">
          {/* OVERALL RETENTION */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Overall Retention</p>

            <p
              className={`mt-2 text-4xl font-bold ${getRetentionColor(
                overallRetention,
              )}`}
            >
              {overallRetention}%
            </p>

            <div className="mt-4 h-2 rounded-full bg-slate-200">
              <div
                className="h-2 rounded-full bg-indigo-600"
                style={{
                  width: `${overallRetention}%`,
                }}
              />
            </div>
          </div>

          {/* HIGH RISK */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">High-Risk Topics</p>

            <p className="mt-2 text-4xl font-bold text-red-600">
              {riskyTopics.length}
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Topics requiring revision
            </p>
          </div>

          {/* COURSES */}

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Active Courses</p>

            <p className="mt-2 text-4xl font-bold text-indigo-600">
              {courses.length}
            </p>

            <p className="mt-2 text-sm text-slate-400">Courses being tracked</p>
          </div>
        </div>

        {/* ATTENTION TOPICS */}

        <section className="mt-8">
          <h3 className="text-xl font-bold text-slate-900">
            Topics That Need Attention
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            RETAIN identified these topics as higher forgetting risk.
          </p>

          {riskyTopics.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-white p-6 text-slate-500 shadow-sm">
              🎉 No high-risk topics right now.
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {riskyTopics.slice(0, 4).map((topic) => {
                return (
                  <div
                    key={topic._id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs font-medium text-indigo-600">
                          {topic.courseId}
                        </p>

                        <h4 className="mt-1 font-bold text-slate-900">
                          {topic.topicName}
                        </h4>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getRiskStyle(
                          topic.retention,
                        )}`}
                      >
                        {topic.retention < 50 ? "HIGH" : "MEDIUM"}
                      </span>
                    </div>

                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-slate-500">Retention</span>

                        <span className="font-bold">{topic.retention}%</span>
                      </div>

                      <div className="h-2 rounded-full bg-slate-200">
                        <div
                          className="h-2 rounded-full bg-red-500"
                          style={{
                            width: `${topic.retention}%`,
                          }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/quiz/${topic.topicId}`)}
                      className="mt-5 w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Revise This Topic
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* COURSES */}

        <section className="mt-10">
          <h3 className="text-xl font-bold text-slate-900">Your Courses</h3>

          <p className="mt-1 text-sm text-slate-500">
            Track your retention across the curriculum.
          </p>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {courses.map((course) => {
              const courseProgress = progress.filter(
                (item) => String(item.courseId) === String(course._id),
              );

              const courseRetention =
                courseProgress.length > 0
                  ? Math.round(
                      courseProgress.reduce(
                        (sum, item) => sum + item.retention,
                        0,
                      ) / courseProgress.length,
                    )
                  : 0;

              return (
                <div
                  key={course._id}
                  className="rounded-2xl bg-white p-6 shadow-sm"
                >
                  <p className="text-xs font-bold text-indigo-600">
                    {course.code}
                  </p>

                  <h4 className="mt-2 text-lg font-bold text-slate-900">
                    {course.name}
                  </h4>

                  <div className="mt-5">
                    <div className="mb-2 flex justify-between">
                      <span className="text-sm text-slate-500">
                        Your Retention
                      </span>

                      <span
                        className={`font-bold ${getRetentionColor(
                          courseRetention,
                        )}`}
                      >
                        {courseRetention}%
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-200">
                      <div
                        className="h-2 rounded-full bg-indigo-600"
                        style={{
                          width: `${courseRetention}%`,
                        }}
                      />
                    </div>
                  </div>

                  {courseProgress.length > 0 && (
                    <button
                      onClick={() => {
                        const riskyTopic = courseProgress
                          .filter((topic) => topic.retention < 60)
                          .sort((a, b) => a.retention - b.retention)[0];

                        if (riskyTopic) {
                          navigate(`/quiz/${riskyTopic.topicId}`);
                        }
                      }}
                      className="mt-5 w-full rounded-xl border border-indigo-200 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      Continue Learning →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* UPCOMING REVISIONS */}

        <section className="mt-10">
          <h3 className="text-xl font-bold text-slate-900">
            Upcoming Revisions
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Keep your knowledge fresh with scheduled revision.
          </p>

          <div className="mt-5 overflow-hidden rounded-2xl bg-white shadow-sm">
            {upcomingRevisions.length === 0 ? (
              <div className="p-6 text-slate-500">
                No revisions scheduled yet.
              </div>
            ) : (
              upcomingRevisions.map((topic) => (
                <div
                  key={topic._id}
                  className="flex items-center justify-between border-b border-slate-100 p-5 last:border-0"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {topic.topicName}
                    </p>

                    <p className="text-sm text-slate-400">Revision scheduled</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-indigo-600">
                      {formatDate(topic.nextRevision)}
                    </p>

                    <p className="text-xs text-slate-400">
                      Retention: {topic.retention}%
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
