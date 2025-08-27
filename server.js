import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { promises as fs } from "fs";
import { v4 as uuidv4 } from "uuid";
import { createObjectCsvWriter } from "csv-writer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const dataDir = path.join(__dirname, "data");
const studentsFile = path.join(dataDir, "students.json");
const attendanceFile = path.join(dataDir, "attendance.json");

async function ensure() {
  await fs.mkdir(dataDir, { recursive: true });
  try { await fs.access(studentsFile); } catch { await fs.writeFile(studentsFile, JSON.stringify([], null,2)); }
  try { await fs.access(attendanceFile); } catch { await fs.writeFile(attendanceFile, JSON.stringify([], null,2)); }
}

async function readJSON(file){ return JSON.parse(await fs.readFile(file, "utf-8") || "[]"); }
async function writeJSON(file,data){ await fs.writeFile(file, JSON.stringify(data, null, 2)); }

// Students CRUD
app.get("/api/students", async (req,res) => {
  const students = await readJSON(studentsFile);
  res.json(students);
});
app.post("/api/students", async (req,res) => {
  const { name, roll, className } = req.body;
  if (!name || !roll) return res.status(400).json({message:"name and roll required"});
  const students = await readJSON(studentsFile);
  if (students.find(s=>s.roll===roll)) return res.status(400).json({message:"Roll already exists"});
  const s = { id: uuidv4(), name, roll, className: className||"", createdAt: Date.now() };
  students.push(s);
  await writeJSON(studentsFile, students);
  res.json(s);
});
app.delete("/api/students/:id", async (req,res) => {
  let students = await readJSON(studentsFile);
  students = students.filter(s=>s.id !== req.params.id);
  await writeJSON(studentsFile, students);
  res.json({ok:true});
});

// Attendance: record for a date
// payload: { date: "YYYY-MM-DD", className, records: [{ studentId, status: "present"|"absent"|"late" }] }
app.post("/api/attendance", async (req,res) => {
  const { date, className, records } = req.body;
  if (!date || !records) return res.status(400).json({message:"date and records required"});
  const attendance = await readJSON(attendanceFile);
  const entry = { id: uuidv4(), date, className: className||"", records, createdAt: Date.now() };
  attendance.push(entry);
  await writeJSON(attendanceFile, attendance);
  res.json({ok:true, entry});
});

app.get("/api/attendance", async (req,res) => {
  const { date, className } = req.query;
  let attendance = await readJSON(attendanceFile);
  if (date) attendance = attendance.filter(a => a.date === date);
  if (className) attendance = attendance.filter(a => a.className === className);
  res.json(attendance);
});

// Export CSV for a given date (or all)
app.get("/api/export", async (req,res) => {
  const { date } = req.query;
  const attendance = await readJSON(attendanceFile);
  const students = await readJSON(studentsFile);
  let toExport = attendance;
  if (date) toExport = attendance.filter(a => a.date === date);
  // Build rows: one row per student per entry
  const rows = [];
  for (const entry of toExport) {
    for (const r of entry.records) {
      const student = students.find(s=>s.id===r.studentId) || {};
      rows.push({
        date: entry.date,
        className: entry.className || "",
        roll: student.roll || "",
        name: student.name || "",
        status: r.status || ""
      });
    }
  }
  // write temporary CSV
  const filePath = path.join(dataDir, `attendance_export_${Date.now()}.csv`);
  const csvWriter = createObjectCsvWriter({ path: filePath, header: [
    {id:'date', title:'Date'},{id:'className', title:'Class'},{id:'roll', title:'Roll'},{id:'name', title:'Name'},{id:'status', title:'Status'}
  ]});
  await csvWriter.writeRecords(rows);
  res.download(filePath, err => {
    if (err) res.status(500).json({message:"Export failed"});
  });
});

// Serve frontend pages
app.get("/", (req,res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.get("/admin", (req,res) => res.sendFile(path.join(__dirname, "public", "admin.html")));
app.get("/take", (req,res) => res.sendFile(path.join(__dirname, "public", "take.html")));
app.get("/reports", (req,res) => res.sendFile(path.join(__dirname, "public", "reports.html")));

ensure().then(()=>{
  app.listen(PORT, ()=> console.log(`Attendance app running at http://localhost:${PORT}`));
});
