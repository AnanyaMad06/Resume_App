// server/index.js
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cors = require("cors");
const mysql = require("mysql2/promise");
const { extractResume, generateReview } = require("./resumeParser");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// MySQL pool
let db;
(async () => {
  db = await mysql.createPool({
    host: "localhost",
    user: "root",          // change
    password: "AnanyaMad@2006",  // change
    database: "resume_app" // create this DB
  });
  console.log("✅ MySQL connected");
})();

// --- Auth routes ---
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ error: "All fields are required" });
  try {
    const [exists] = await db.query("SELECT id FROM users WHERE email=?", [email]);
    if (exists.length) return res.status(400).json({ error: "User already exists" });

    await db.query("INSERT INTO users (name,email,password) VALUES (?,?,?)", [name,email,password]);
    res.json({ message: "Registration successful" });
  } catch (e) {
    console.error("Register error:", e);
    res.status(500).json({ error: "Database error during registration" });
  }
});

app.post("/login", async (req,res)=>{
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({error:"All fields are required"});
  try {
    const [rows] = await db.query("SELECT id,name,email FROM users WHERE email=? AND password=?", [email,password]);
    if(!rows.length) return res.status(400).json({error:"Invalid credentials"});
    res.json({ message:"Login successful", user: rows[0] });
  } catch(e){
    console.error("Login error:",e);
    res.status(500).json({error:"Database error during login"});
  }
});

// --- Multer upload ---
if(!fs.existsSync("uploads")) fs.mkdirSync("uploads");

const storage = multer.diskStorage({
  destination: (_,__,cb)=>cb(null,"uploads/"),
  filename: (_,file,cb)=>cb(null,Date.now()+path.extname(file.originalname))
});
const upload = multer({ storage });

// --- Role skills ---
const roleSkills = {
  "Frontend Developer":["HTML","CSS","JavaScript","React"],
  "Backend Developer":["Node.js","Express","MongoDB","SQL"],
  "Tester":["Automation","Selenium","Manual Testing","Debugging"],
  "Security Engineer":["Networking","Firewalls","Ethical Hacking","Penetration Testing"]
};

// --- Analyze PDF ---
app.post("/upload", upload.single("resume"), async (req,res)=>{
  try{
    if(!req.file) return res.status(400).json({error:"No file uploaded"});
    const filePath = req.file.path;
    const { position } = req.body;

    const resume = await extractResume(filePath);
    let review = generateReview(resume);

    if(position && roleSkills[position]){
      const required = roleSkills[position].map(s=>s.toLowerCase());
      const userSkills = (resume.skills||[]).map(s=>s.toLowerCase());
      const missing = required.filter(s=>!userSkills.includes(s));
      if(missing.length){
        review += `\n\nSince you are aiming for **${position}**, you should learn: ${missing.join(", ")}.`;
      } else {
        review += `\n\n✅ You have all required skills for **${position}**. Prepare for interviews! 🎉`;
      }
    }

    res.json({ review });
    fs.unlinkSync(filePath);
  } catch(e){
    console.error("Analyze error:",e);
    res.status(500).json({error:"Error uploading or analyzing the resume."});
  }
});

app.listen(PORT, ()=>console.log(`🚀 Server running on http://localhost:${PORT}`));
