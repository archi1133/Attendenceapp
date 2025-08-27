
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dataFile = path.join(__dirname, '../data/attendance.json');

// Ensure file exists
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify([]));
}

// Get attendance records
router.get('/', (req, res) => {
  const data = JSON.parse(fs.readFileSync(dataFile));
  res.json(data);
});

// Add new attendance record
router.post('/', (req, res) => {
  const { name, date, status } = req.body;
  const data = JSON.parse(fs.readFileSync(dataFile));
  data.push({ name, date, status });
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
  res.json({ message: 'Attendance marked successfully' });
});

module.exports = router;
