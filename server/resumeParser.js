// server/resumeParser.js
const pdf = require("pdf-parse");
const fs = require("fs");

async function extractResume(filePath){
  const buffer = fs.readFileSync(filePath);
  const data = await pdf(buffer);
  const text = data.text;

  // Dummy parsing logic
  const lines = text.split("\n").map(l=>l.trim()).filter(Boolean);
  const nameLine = lines[0] || "Unknown";
  const skills = ["JavaScript","Node.js","React","CSS"].filter(s=>text.includes(s));
  const experience = lines.filter(l=>l.toLowerCase().includes("experience")).slice(0,3);
  const education = lines.filter(l=>l.toLowerCase().includes("degree")).slice(0,2);

  return { name: nameLine, skills, experience, education };
}

function generateReview(resume){
  const { name, skills, experience, education } = resume;
  let rev = `Hi ${name}, here is your resume review:\n\n`;
  rev += `Skills: ${skills.join(", ") || "None detected"}\n`;
  rev += `Experience: ${experience.join(", ") || "None detected"}\n`;
  rev += `Education: ${education.join(", ") || "None detected"}\n`;

  // Random suggestion
  const suggestions = ["Work on personal projects.", "Improve your coding skills.", "Prepare for interviews."];
  rev += `Suggestions: ${suggestions[Math.floor(Math.random()*suggestions.length)]}`;

  return rev;
}

module.exports = { extractResume, generateReview };
