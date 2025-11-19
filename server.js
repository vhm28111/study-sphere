const express = require("express");
const mysql = require("mysql");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ Ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// ✅ Serve uploaded files statically
app.use("/uploads", express.static(uploadDir));

// MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root", // your MySQL username
  password: "vinay123", // your MySQL password
  database: "collageApp", // your DB
});

db.connect((err) => {
  if (err) {
    console.error("DB connection error:", err);
  } else {
    console.log("✅ Connected to MySQL");
  }
});

// ================= MULTER SETUP =================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ================= TEACHER UPLOAD NOTES =================
app.post("/api/teacher/upload", upload.single("note"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const { title } = req.body;
  const filePath = "/uploads/" + req.file.filename;

  const sql = "INSERT INTO notes (title, file_path) VALUES (?, ?)";
  db.query(sql, [title, filePath], (err, result) => {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ message: "File uploaded successfully", id: result.insertId });
  });
});

// ================= STUDENT FETCH NOTES =================
app.get("/api/student/notes", (req, res) => {
  const sql = "SELECT * FROM notes ORDER BY uploaded_at DESC";
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// ================= START SERVER =================
app.listen(port, () => {
  console.log(`🚀 Server running at http://localhost:${port}`);
});
 