const express = require("express");

const LearningEvent = require("../models/LearningEvent");

const router = express.Router();

/*
  GET STUDENT LEARNING EVENTS
  GET /api/learning-events/:studentId
*/
router.get("/:studentId", async (req, res) => {
  try {
    const events = await LearningEvent.find({
      studentId: req.params.studentId,
    })
      .populate("courseId", "name code")
      .sort({ createdAt: -1 });

    res.json(events);
  } catch (error) {
    console.error("Get learning events error:", error);

    res.status(500).json({
      message: "Failed to fetch learning events",
      error: error.message,
    });
  }
});

/*
  CREATE LEARNING EVENT
  POST /api/learning-events
*/
router.post("/", async (req, res) => {
  try {
    const {
      studentId,
      courseId,
      topicId,
      eventType,
      score,
      timeTaken,
      hintsUsed,
    } = req.body;

    if (!studentId || !courseId || !topicId || !eventType) {
      return res.status(400).json({
        message: "Required learning event data is missing",
      });
    }

    const event = await LearningEvent.create({
      studentId,
      courseId,
      topicId,
      eventType,
      score: score ?? null,
      timeTaken: timeTaken ?? null,
      hintsUsed: hintsUsed ?? 0,
    });

    res.status(201).json({
      message: "Learning event created successfully",
      event,
    });
  } catch (error) {
    console.error("Create learning event error:", error);

    res.status(500).json({
      message: "Failed to create learning event",
      error: error.message,
    });
  }
});

module.exports = router;
