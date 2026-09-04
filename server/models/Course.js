const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },

  retention: {
    type: Number,
    default: 100,
  },

  lastReviewed: {
    type: Date,
    default: null,
  },

  nextRevision: {
    type: Date,
    default: null,
  },

  difficulty: {
    type: Number,
    default: 3,
  },
});

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    code: {
      type: String,
      required: true,
      unique: true,
    },

    topics: [topicSchema],
  },

  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Course", courseSchema);
