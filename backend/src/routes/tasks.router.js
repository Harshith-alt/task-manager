// backend/src/routes/tasks.router.js
const express = require("express");
const router = express.Router();
const db = require("../db/database");

// --- Helper function for Insights ---
function generateInsightString(counts) {
  const { totalOpen, highPriority, mediumPriority, lowPriority, dueSoon } =
    counts;

  if (totalOpen === 0) {
    return "You're all clear! No open tasks.";
  }

  let insight = `You have **${totalOpen}** open tasks.`;

  if (dueSoon > 0) {
    insight += ` **${dueSoon}** of them are due in the next 3 days, so keep an eye on those.`;
  }

  const dominantPriority = Math.max(highPriority, mediumPriority, lowPriority);
  if (dominantPriority === highPriority && highPriority > totalOpen / 2) {
    insight +=
      " A majority of your tasks are **High** priority. It looks like a busy time!";
  } else if (dominantPriority === lowPriority && lowPriority > totalOpen / 2) {
    insight +=
      " Most of your tasks are **Low** priority, giving you some breathing room.";
  }

  return insight;
}

// --- API Endpoints ---

// GET /tasks - Fetch tasks with filtering and sorting
router.get("/", (req, res) => {
  const { status, priority, sort } = req.query;
  let query = "SELECT * FROM tasks";
  const params = [];
  const conditions = [];

  if (status) {
    conditions.push("status = ?");
    params.push(status);
  }
  if (priority) {
    conditions.push("priority = ?");
    params.push(priority);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  }

  query += ` ORDER BY due_date ${sort === "asc" ? "ASC" : "DESC"}`;

  try {
    const stmt = db.prepare(query);
    const tasks = stmt.all(params);
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /tasks - Create a new task
router.post("/", (req, res) => {
  const { title, description, priority, due_date } = req.body;

  if (!title || !priority || !due_date) {
    return res
      .status(400)
      .json({ error: "Title, priority, and due_date are required." });
  }

  const query =
    "INSERT INTO tasks (title, description, priority, due_date, status) VALUES (?, ?, ?, ?, ?)";
  try {
    const stmt = db.prepare(query);
    const info = stmt.run(title, description, priority, due_date, "Open");
    res
      .status(201)
      .json({ id: info.lastInsertRowid, ...req.body, status: "Open" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /tasks/:id - Update task status or priority
router.patch("/:id", (req, res) => {
  const { id } = req.params;
  const { status, priority } = req.body;

  if (!status && !priority) {
    return res
      .status(400)
      .json({ error: "Either status or priority must be provided." });
  }

  let query = "UPDATE tasks SET ";
  const params = [];
  const fields = [];

  if (status) {
    fields.push("status = ?");
    params.push(status);
  }
  if (priority) {
    fields.push("priority = ?");
    params.push(priority);
  }

  query += fields.join(", ") + " WHERE id = ?";
  params.push(id);

  try {
    const stmt = db.prepare(query);
    const info = stmt.run(...params);
    if (info.changes === 0) {
      return res.status(404).json({ error: "Task not found." });
    }
    res.status(200).json({ message: "Task updated successfully." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /insights - Get aggregated data and a summary
router.get("/insights", (req, res) => {
  try {
    // Aggregation queries
    const totalOpen = db
      .prepare("SELECT COUNT(*) as count FROM tasks WHERE status = 'Open'")
      .get().count;
    const priorityCounts = db
      .prepare(
        "SELECT priority, COUNT(*) as count FROM tasks WHERE status = 'Open' GROUP BY priority"
      )
      .all();
    const dueSoon = db
      .prepare(
        "SELECT COUNT(*) as count FROM tasks WHERE status = 'Open' AND due_date BETWEEN date('now') AND date('now', '+3 days')"
      )
      .get().count;

    const counts = {
      totalOpen,
      highPriority:
        priorityCounts.find((p) => p.priority === "High")?.count || 0,
      mediumPriority:
        priorityCounts.find((p) => p.priority === "Medium")?.count || 0,
      lowPriority: priorityCounts.find((p) => p.priority === "Low")?.count || 0,
      dueSoon,
    };

    const summary = generateInsightString(counts);

    res.status(200).json({ data: counts, summary });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
