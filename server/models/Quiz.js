const mongoose = require("mongoose");
const questionSchema = new mongoose.Schema({
  
  question: {
    type: String,
    required: true,
  },

  options: {
    type: [String],
    required: true,
  },

  correctAnswer: {
    type: Number,
    required: true,
  },

  explanation: {
    type: String,
    default: "",
  },
});

const quizSchema = new mongoose.Schema(
  {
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

    questions: [questionSchema],
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Quiz", quizSchema);
