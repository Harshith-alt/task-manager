// backend/src/db/database.js
const Database = require("better-sqlite3");
const path = require("path");

// Connect to the database file. It will be created if it doesn't exist.
const db = new Database(path.resolve(__dirname, "../../task_tracker.db"), {
  verbose: console.log,
});

function initializeDatabase() {
  const createTableStmt = `
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            priority TEXT CHECK(priority IN ('Low', 'Medium', 'High')) NOT NULL DEFAULT 'Medium',
            due_date TEXT NOT NULL,
            status TEXT CHECK(status IN ('Open', 'In Progress', 'Done')) NOT NULL DEFAULT 'Open',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    `;
  db.exec(createTableStmt);
  console.log("Database initialized and `tasks` table is ready.");
}

initializeDatabase();

module.exports = db;
