const dotenv = require("dotenv");
const connectDB = require("./config/db");

const Course = require("./models/Course");
const Quiz = require("./models/Quiz");

dotenv.config();

const seedQuiz = async () => {
  try {
    await connectDB();

    const course = await Course.findOne({
      code: "CS301",
    });

    if (!course) {
      console.log("Data Structures course not found.");
      process.exit(1);
    }

    const topic = course.topics.find(
      (topic) => topic.name === "Graph Traversal",
    );

    if (!topic) {
      console.log("Graph Traversal topic not found.");
      process.exit(1);
    }

    await Quiz.deleteMany({
      topicId: topic._id,
    });

    await Quiz.create({
      courseId: course._id,

      topicId: topic._id,

      topicName: topic.name,

      questions: [
        {
          question:
            "Which data structure is primarily used in Breadth First Search (BFS)?",

          options: ["Stack", "Queue", "Heap", "Linked List"],

          correctAnswer: 1,

          explanation: "BFS explores nodes level by level, so it uses a Queue.",
        },

        {
          question:
            "Which data structure is commonly used for Depth First Search (DFS)?",

          options: ["Queue", "Stack", "Priority Queue", "Hash Table"],

          correctAnswer: 1,

          explanation:
            "DFS explores as deeply as possible before backtracking, which can be implemented using a Stack.",
        },

        {
          question:
            "What is the time complexity of BFS using an adjacency list?",

          options: ["O(V + E)", "O(V²)", "O(E²)", "O(log V)"],

          correctAnswer: 0,

          explanation:
            "BFS visits every vertex and edge once, giving O(V + E).",
        },

        {
          question:
            "BFS can be used to find the shortest path in which type of graph?",

          options: [
            "Weighted graph with negative edges",
            "Unweighted graph",
            "Only directed weighted graphs",
            "Any graph with negative cycles",
          ],

          correctAnswer: 1,

          explanation:
            "BFS finds shortest paths in terms of number of edges in an unweighted graph.",
        },

        {
          question:
            "What happens when DFS reaches a node with no unvisited adjacent nodes?",

          options: [
            "It restarts from the first node",
            "It terminates immediately",
            "It backtracks",
            "It deletes the node",
          ],

          correctAnswer: 2,

          explanation:
            "DFS backtracks to the previous node when there are no unvisited adjacent nodes.",
        },
      ],
    });

    console.log("Graph Traversal quiz created successfully ✅");

    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedQuiz();
