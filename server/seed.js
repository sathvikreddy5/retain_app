const dotenv = require("dotenv");
const connectDB = require("./config/db");
const Course = require("./models/Course");

dotenv.config();

const courses = [
  {
    name: "Data Structures",
    code: "CS301",
    topics: [
      {
        name: "Arrays",
        retention: 91,
        difficulty: 2,
      },
      {
        name: "Linked Lists",
        retention: 76,
        difficulty: 3,
      },
      {
        name: "Stacks",
        retention: 82,
        difficulty: 2,
      },
      {
        name: "Queues",
        retention: 78,
        difficulty: 2,
      },
      {
        name: "Trees",
        retention: 65,
        difficulty: 4,
      },
      {
        name: "Graph Traversal",
        retention: 43,
        difficulty: 5,
      },
    ],
  },

  {
    name: "Database Management",
    code: "CS302",
    topics: [
      {
        name: "SQL",
        retention: 90,
        difficulty: 2,
      },
      {
        name: "Normalization",
        retention: 52,
        difficulty: 4,
      },
      {
        name: "Transactions",
        retention: 74,
        difficulty: 3,
      },
      {
        name: "Indexing",
        retention: 81,
        difficulty: 3,
      },
    ],
  },

  {
    name: "Operating Systems",
    code: "CS303",
    topics: [
      {
        name: "Processes",
        retention: 84,
        difficulty: 3,
      },
      {
        name: "Threads",
        retention: 79,
        difficulty: 3,
      },
      {
        name: "Deadlocks",
        retention: 58,
        difficulty: 4,
      },
      {
        name: "Memory Management",
        retention: 71,
        difficulty: 4,
      },
    ],
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Course.deleteMany();

    await Course.insertMany(courses);

    console.log("Courses inserted successfully ✅");

    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedDatabase();
