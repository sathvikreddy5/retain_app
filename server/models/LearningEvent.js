const mongoose = require("mongoose");
const learningEventSchema = new mongoose.Schema(
  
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

    eventType: {
      type: String,
      enum: ["QUIZ_ATTEMPT", "REVISION", "VIDEO_COMPLETED", "DOUBT_ASKED"],
      required: true,
    },

    score: {
      type: Number,
      default: null,
    },

    timeTaken: {
      type: Number,
      default: null,
    },

    hintsUsed: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("LearningEvent", learningEventSchema);
