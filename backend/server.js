const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const { GoogleGenAI } = require("@google/genai");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer();
const PORT = 5001;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MODELS = [
  "gemini-2.0-flash-lite",
  "gemini-2.0-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash"
];

function offlineStudyBuddy(question) {
  const q = question.toLowerCase();

  if (q.includes("heart")) {
    return "The heart is a muscular organ that pumps blood throughout the body. It has four chambers: two atria and two ventricles. The right side sends blood to the lungs to get oxygen, and the left side sends oxygen-rich blood to the rest of the body.";
  }

  if (q.includes("photosynthesis")) {
    return "Photosynthesis is the process by which green plants make their own food. They use sunlight, carbon dioxide, and water to produce glucose and oxygen. It mainly happens in the leaves, inside structures called chloroplasts.";
  }

  if (q.includes("ai") || q.includes("artificial intelligence")) {
    return "Artificial Intelligence is the ability of machines to perform tasks that normally need human intelligence, such as learning, reasoning, problem-solving, understanding language, and recognizing images.";
  }

  return `StudyBuddy offline answer: "${question}" means you are asking for an explanation. In simple terms, break the topic into definition, key points, example, and summary. Gemini is busy right now, so try again after a minute for a full AI answer.`;
}

async function askGemini(prompt) {
  for (const model of MODELS) {
    try {
      console.log("Trying model:", model);

      const response = await ai.models.generateContent({
        model,
        contents: prompt
      });

      if (response.text) {
        console.log("Using model:", model);
        return response.text;
      }
    } catch (error) {
      console.log(`${model} failed:`, error.message);
    }
  }

  return null;
}

app.get("/", (req, res) => {
  res.send("StudyBuddy backend running 🚀");
});

app.post("/ask", async (req, res) => {
  const question = req.body.question;

  if (!question) {
    return res.json({ answer: "Please type a question." });
  }

  const aiAnswer = await askGemini(
    `You are StudyBuddy, a helpful study assistant. Explain clearly and simply:\n\n${question}`
  );

  if (aiAnswer) {
    return res.json({ answer: aiAnswer });
  }

  return res.json({ answer: offlineStudyBuddy(question) });
});

app.post("/upload", upload.single("pdf"), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({ summary: "No PDF uploaded." });
    }

    const pdfData = await pdfParse(req.file.buffer);
    const pdfText = pdfData.text.slice(0, 5000);

    const aiSummary = await askGemini(
      `Summarize this PDF in simple student-friendly bullet points:\n\n${pdfText}`
    );

    if (aiSummary) {
      return res.json({ summary: aiSummary });
    }

    return res.json({
      summary:
        "Gemini is busy right now, but your PDF upload worked. Try again after a minute for AI summary."
    });
  } catch (error) {
    console.error("PDF ERROR:", error);
    res.json({ summary: error.message || "PDF error" });
  }
});

app.listen(PORT, () => {
  console.log(`StudyBuddy backend running on http://localhost:${PORT}`);
});