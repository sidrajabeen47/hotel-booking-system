# hotel-booking-system
# 🏨 Hotel Booking System

A full-stack web application designed to handle room reservations, date overlap validation, and booking management with a clean interface.

---

## 🚀 Features

* **Room Listing:** View available hotel rooms along with their types and pricing.
* **Availability Check:** Check room availability for specific date ranges dynamically.
* **Book Room:** Real-time room booking with strict date overlap prevention to avoid double-booking.
* **Booking History:** Display user-specific current, past, and active reservations.
* **Cancel Reservation:** Cancel existing bookings with instant status updates.

---

## 🛠️ Technical Concepts & Architecture

* **Database Relationships:** Relational schema connecting `Users`, `Rooms`, and `Bookings` using foreign keys.
  * **User → Bookings:** One-to-Many
  * **Room → Bookings:** One-to-Many
* **Date Validation Logic:** Server-side checking ensures check-in dates are valid and check-out dates fall after check-in dates.
* **SQL Overlap Query:** Prevents double booking using the overlap condition:
  $$\text{Existing Check-In} < \text{New Check-Out} \quad \text{AND} \quad \text{Existing Check-Out} > \text{New Check-In}$$
* **Full CRUD Support:** Complete implementation of Create, Read, Update, and Delete operations for reservation management.

---

## 💻 Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** SQLite3
* **Frontend:** HTML5, CSS3, JavaScript (Fetch API)

---

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/sidrajabeen47/hotel-booking-system.git](https://github.com/sidrajabeen47/hotel-booking-system.git)
   cd hotel-booking-system
   Install dependencies:

Bash
npm install
Run the server:

Bash
node server.js
Access the application:
Open your browser and navigate to http://localhost:3000
