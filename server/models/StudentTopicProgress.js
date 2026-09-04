const mongoose = require("mongoose");

const studentTopicProgressSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    topicId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    topicName: {
      type: String,
      required: true,
    },

    retention: {
      type: Number,
      default: 50,
    },

    difficulty: {
      type: Number,
      default: 3,
    },

    lastReviewed: {
      type: Date,
      default: null,
    },

    nextRevision: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// One progress record per student per topic
studentTopicProgressSchema.index(
  {
    studentId: 1,
    topicId: 1,
  },
  {
    unique: true,
  },
);

module.exports = mongoose.model(
  "StudentTopicProgress",
  studentTopicProgressSchema,
);
