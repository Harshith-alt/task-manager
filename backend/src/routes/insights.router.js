const express = require("express");
const router = express.Router();
const db = () => global.__TASK_DB;

// GET /insights
router.get("/", (req, res) => {
  try {
    const d = db();

    const totalOpen = d
      .prepare(`SELECT COUNT(*) as c FROM tasks WHERE status = 'Open'`)
      .get().c;

    const byPriority = d
      .prepare(
        `
      SELECT priority, COUNT(*) as c FROM tasks GROUP BY priority
    `
      )
      .all();

    const dueSoon = d
      .prepare(
        `
      SELECT COUNT(*) as c FROM tasks WHERE date(due_date) BETWEEN date('now') AND date('now', '+3 days')
    `
      )
      .get().c;

    const highOpen = d
      .prepare(
        `
      SELECT COUNT(*) as c FROM tasks WHERE status = 'Open' AND priority = 'High'
    `
      )
      .get().c;

    // Build distribution map
    const priorityMap = { Low: 0, Medium: 0, High: 0 };
    byPriority.forEach((r) => {
      priorityMap[r.priority] = r.c;
    });

    // Rule-based summary string
    const totalTasks = d.prepare(`SELECT COUNT(*) as c FROM tasks`).get().c;
    let summary = `You have ${totalTasks} tasks in total.`;

    if (totalOpen > 0) {
      summary += ` ${totalOpen} are currently Open.`;
      const highShare =
        totalOpen === 0 ? 0 : Math.round((highOpen / totalOpen) * 100);
      if (highShare >= 70) {
        summary += ` Warning: ${highShare}% of your open tasks are High priority — consider addressing them first.`;
      } else if (highShare >= 40) {
        summary += ` A sizable portion (${highShare}%) of open tasks are High priority.`;
      }
    }

    if (dueSoon > 0) {
      summary += ` ${dueSoon} task(s) are due within the next 3 days.`;
    }

    // Provide a recommendation line
    if (dueSoon >= 3 && highOpen > 0) {
      summary += ` Recommendation: move tasks to 'In Progress' and schedule focused time this week.`;
    } else if (totalOpen === 0) {
      summary += ` Nice — no open tasks!`;
    }

    res.json({
      totals: {
        totalTasks,
        totalOpen,
        dueSoon,
        byPriority: priorityMap,
      },
      summary,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to compute insights" });
  }
});

module.exports = router;
