const express = require("express");

const StudentTopicProgress = require("../models/StudentTopicProgress");
const Course = require("../models/Course");

const router = express.Router();

/*
  GET STUDENT PROGRESS
  GET /api/progress/:studentId
*/

router.get("/:studentId", async (req, res) => {
  try {
    const progress = await StudentTopicProgress.find({
      studentId: req.params.studentId,
    }).sort({ retention: 1 });

    res.json(progress);
  } catch (error) {
    console.error("Get progress error:", error);

    res.status(500).json({
      message: "Failed to fetch student progress",
      error: error.message,
    });
  }
});

/*
  GET STUDENT PROGRESS FOR A TOPIC
  GET /api/progress/:studentId/:topicId
*/

router.get("/:studentId/:topicId", async (req, res) => {
  try {
    const progress = await StudentTopicProgress.findOne({
      studentId: req.params.studentId,
      topicId: req.params.topicId,
    });

    if (!progress) {
      return res.status(404).json({
        message: "Progress not found",
      });
    }

    res.json(progress);
  } catch (error) {
    console.error("Get topic progress error:", error);

    res.status(500).json({
      message: "Failed to fetch topic progress",
      error: error.message,
    });
  }
});

module.exports = router;
