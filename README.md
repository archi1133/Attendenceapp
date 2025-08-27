# Attendance Management App (Node.js + Express + HTML/CSS/JS)

## Features
- Add / remove students (Admin)
- Take attendance for a date and class (Teacher view)
- View reports and export attendance to CSV
- JSON file storage (simple & portable)

## Quick Start
1. Unzip the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start server:
   ```bash
   npm start
   ```
4. Open http://localhost:3002

## API Endpoints
- GET /api/students
- POST /api/students { name, roll, className }
- DELETE /api/students/:id
- POST /api/attendance { date, className, records }
- GET /api/attendance?date=YYYY-MM-DD
- GET /api/export?date=YYYY-MM-DD  (returns CSV)
