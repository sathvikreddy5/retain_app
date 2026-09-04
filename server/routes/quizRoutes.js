const express = require("express");

const Quiz = require("../models/Quiz");
const Course = require("../models/Course");
const LearningEvent = require("../models/LearningEvent");
const StudentTopicProgress = require("../models/StudentTopicProgress");

const {
  calculateRetention,
  getRiskLevel,
  getNextRevisionDays,
} = require("../services/retentionEngine");

const router = express.Router();

/*
  GET QUIZ BY TOPIC
  GET /api/quizzes/:topicId
*/

router.get("/:topicId", async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      topicId: req.params.topicId,
    });

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found for this topic",
      });
    }

    // Hide correct answers
    const safeQuestions = quiz.questions.map((q) => ({
      _id: q._id,
      question: q.question,
      options: q.options,
    }));

    res.json({
      _id: quiz._id,
      courseId: quiz.courseId,
      topicId: quiz.topicId,
      topicName: quiz.topicName,
      questions: safeQuestions,
    });
  } catch (error) {
    console.error("Get quiz error:", error);

    res.status(500).json({
      message: "Failed to fetch quiz",
      error: error.message,
    });
  }
});

/*
  SUBMIT QUIZ
  POST /api/quizzes/:quizId/submit
*/

router.post("/:quizId/submit", async (req, res) => {
  try {
    const { answers, studentId } = req.body;

    // Validate answers
    if (!Array.isArray(answers)) {
      return res.status(400).json({
        message: "Answers must be an array",
      });
    }

    // Student is required now
    if (!studentId) {
      return res.status(401).json({
        message: "Please login before submitting the quiz",
      });
    }

    // Find quiz
    const quiz = await Quiz.findById(req.params.quizId);

    if (!quiz) {
      return res.status(404).json({
        message: "Quiz not found",
      });
    }

    // Calculate score
    let correct = 0;

    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });

    const total = quiz.questions.length;

    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    // Find course
    const course = await Course.findById(quiz.courseId);

    if (!course) {
      return res.status(404).json({
        message: "Course not found",
      });
    }

    // Find topic
    const topic = course.topics.id(quiz.topicId);

    if (!topic) {
      return res.status(404).json({
        message: "Topic not found",
      });
    }

    /*
      FIND STUDENT-SPECIFIC PROGRESS
    */

    let progress = await StudentTopicProgress.findOne({
      studentId,
      topicId: quiz.topicId,
    });

    /*
      If first attempt,
      create initial progress from course topic.
    */

    if (!progress) {
      progress = await StudentTopicProgress.create({
        studentId,
        courseId: quiz.courseId,
        topicId: quiz.topicId,
        topicName: topic.name,
        retention: topic.retention || 50,
        difficulty: topic.difficulty || 3,
      });
    }

    // Previous student retention
    const previousRetention = progress.retention || 50;

    // Calculate days since last review
    let daysSinceRevision = 0;

    if (progress.lastReviewed) {
      const now = new Date();

      const lastReviewed = new Date(progress.lastReviewed);

      const difference = now.getTime() - lastReviewed.getTime();

      daysSinceRevision = Math.floor(difference / (1000 * 60 * 60 * 24));
    }

    /*
      Calculate NEW student retention
    */

    const newRetention = calculateRetention({
      previousRetention,
      quizScore: percentage,
      difficulty: progress.difficulty || 3,
      daysSinceRevision,
    });

    // Risk
    const risk = getRiskLevel(newRetention);

    // Revision schedule
    const revisionDays = getNextRevisionDays(newRetention);

    // Next revision date
    const nextRevision = new Date();

    nextRevision.setDate(nextRevision.getDate() + revisionDays);

    /*
      UPDATE STUDENT PROGRESS
    */

    progress.retention = newRetention;
    progress.lastReviewed = new Date();
    progress.nextRevision = nextRevision;

    await progress.save();

    /*
      SAVE LEARNING EVENT
    */

    await LearningEvent.create({
      studentId,
      courseId: quiz.courseId,
      topicId: quiz.topicId,
      eventType: "QUIZ_ATTEMPT",
      score: percentage,
      timeTaken: null,
      hintsUsed: 0,
    });

    /*
      RETURN RESULT
    */

    res.json({
      message: "Quiz submitted successfully",

      score: correct,

      total,

      percentage,

      topicName: quiz.topicName,

      previousRetention,

      newRetention,

      retentionIncrease: newRetention - previousRetention,

      risk,

      revisionDays,

      nextRevision,
    });
  } catch (error) {
    console.error("Submit quiz error:", error);

    res.status(500).json({
      message: "Failed to submit quiz",
      error: error.message,
    });
  }
});

module.exports = router;
