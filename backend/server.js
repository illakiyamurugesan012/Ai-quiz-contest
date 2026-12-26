const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// Leaderboard
const Leaderboard = mongoose.model("Leaderboard", {
  name: String,
  score: Number
});

// Generate Quiz
app.post("/generate-quiz", async (req, res) => {
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL,
      contents: `Generate 10 MCQ questions about ${req.body.topic}.
      Each question needs question, options and correctAnswer (0 to 3).
      Return JSON array.`,
      config: {
        responseMimeType: "application/json"
      }
    });

    res.json({ questions: JSON.parse(response.text) });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Save Score
app.post("/save-score", async (req, res) => {
  const data = new Leaderboard(req.body);
  await data.save();
  res.send("Score Saved");
});

// Show All Scores
app.get("/leaderboard", async (req, res) => {
  const data = await Leaderboard.find().sort({ score: -1 });
  res.json(data);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
