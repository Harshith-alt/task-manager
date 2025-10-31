// backend/server.js
const express = require("express");
const cors = require("cors");
const tasksRouter = require("./src/routes/tasks.router");

const app = express();
const PORT = 3001; // Using 3001 to avoid conflicts with React's default 3000

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/tasks", tasksRouter);
app.use("/insights", tasksRouter); // Insights endpoint is on the same router

// Root endpoint
app.get("/", (req, res) => {
  res.send("Task Tracker API is running!");
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
