const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./hotel.db');

db.serialize(() => {
  // 1. Create Rooms Table
  db.run(`
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_number TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL,
      price REAL NOT NULL
    )
  `);

  // 2. Create Users Table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL
    )
  `);

  // 3. Create Bookings Table (Relationships & Date validation target)
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      room_id INTEGER NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      status TEXT DEFAULT 'CONFIRMED',
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (room_id) REFERENCES rooms(id)
    )
  `);

  // Seed sample rooms if table is empty
  db.get("SELECT COUNT(*) as count FROM rooms", (err, row) => {
    if (row.count === 0) {
      const stmt = db.prepare("INSERT INTO rooms (room_number, type, price) VALUES (?, ?, ?)");
      stmt.run("101", "Deluxe Suite", 150.0);
      stmt.run("102", "Single Standard", 80.0);
      stmt.run("103", "Double Executive", 120.0);
      stmt.finalize();
      console.log("Sample rooms inserted.");
    }
  });

  // Seed a default user for testing
  db.get("SELECT COUNT(*) as count FROM users", (err, row) => {
    if (row.count === 0) {
      db.run("INSERT INTO users (name, email) VALUES ('Alex Doe', 'alex@example.com')");
      console.log("Default user created (ID: 1).");
    }
  });
});

module.exports = db;