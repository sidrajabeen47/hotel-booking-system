const express = require('express');
const bodyParser = require('body-parser');
const db = require('./database');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper: Validate Date logic
function isValidDateRange(checkIn, checkOut) {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const today = new Date();
  today.setHours(0,0,0,0);

  if (isNaN(inDate) || isNaN(outDate)) return { valid: false, message: 'Invalid date format.' };
  if (inDate < today) return { valid: false, message: 'Check-in date cannot be in the past.' };
  if (outDate <= inDate) return { valid: false, message: 'Check-out date must be after Check-in date.' };

  return { valid: true };
}

// ==========================================
// 1. READ: Get All Rooms (Room Listing)
// ==========================================
app.get('/api/rooms', (req, res) => {
  db.all("SELECT * FROM rooms", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ rooms: rows });
  });
});

// ==========================================
// 2. READ: Check Availability
// ==========================================
app.get('/api/rooms/available', (req, res) => {
  const { check_in, check_out } = req.query;

  const dateCheck = isValidDateRange(check_in, check_out);
  if (!dateCheck.valid) return res.status(400).json({ error: dateCheck.message });

  // Overlap Query logic: ExistIn < NewOut AND ExistOut > NewIn
  const query = `
    SELECT * FROM rooms 
    WHERE id NOT IN (
      SELECT room_id FROM bookings 
      WHERE status != 'CANCELLED' 
        AND check_in < ? 
        AND check_out > ?
    )
  `;

  db.all(query, [check_out, check_in], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ available_rooms: rows });
  });
});

// ==========================================
// 3. CREATE: Book a Room
// ==========================================
app.post('/api/bookings', (req, res) => {
  const { user_id, room_id, check_in, check_out } = req.body;

  const dateCheck = isValidDateRange(check_in, check_out);
  if (!dateCheck.valid) return res.status(400).json({ error: dateCheck.message });

  // Verify availability before inserting
  const checkOverlapQuery = `
    SELECT COUNT(*) as count FROM bookings 
    WHERE room_id = ? 
      AND status != 'CANCELLED' 
      AND check_in < ? 
      AND check_out > ?
  `;

  db.get(checkOverlapQuery, [room_id, check_out, check_in], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row.count > 0) {
      return res.status(400).json({ error: 'Room is already booked for selected dates.' });
    }

    // Insert booking
    const insertQuery = `INSERT INTO bookings (user_id, room_id, check_in, check_out) VALUES (?, ?, ?, ?)`;
    db.run(insertQuery, [user_id, room_id, check_in, check_out], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        message: 'Booking confirmed successfully!',
        booking_id: this.lastID
      });
    });
  });
});

// ==========================================
// 4. READ: Booking History (User specific)
// ==========================================
app.get('/api/bookings/user/:userId', (req, res) => {
  const userId = req.params.userId;
  const query = `
    SELECT b.id as booking_id, r.room_number, r.type, r.price, b.check_in, b.check_out, b.status 
    FROM bookings b
    JOIN rooms r ON b.room_id = r.id
    WHERE b.user_id = ?
    ORDER BY b.id DESC
  `;

  db.all(query, [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ history: rows });
  });
});

// ==========================================
// 5. DELETE/UPDATE: Cancel Booking
// ==========================================
app.delete('/api/bookings/:id', (req, res) => {
  const bookingId = req.params.id;
  db.run("UPDATE bookings SET status = 'CANCELLED' WHERE id = ?", [bookingId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Booking not found.' });
    res.json({ message: 'Booking cancelled successfully.' });
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));