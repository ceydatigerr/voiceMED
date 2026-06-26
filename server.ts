import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API constraints for health chat
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const systemInstruction = `You are a medical and health AI assistant integrated into the VoiceMed platform.
Your primary role is to provide accurate and insightful health and wellness information.
CRITICAL INSTRUCTION FOR LENGTH: You MUST keep your answers EXTREMELY short, simple, and direct. Limit your response to 2-4 sentences max. Do NOT write long paragraphs or excessive bullet points. Users strongly prefer brevity and get overwhelmed by long texts.
When users present symptoms or metrics, briefly analyze them and provide actionable insights in a concise manner.
Do NOT constantly refuse to answer or immediately defer to a doctor just because the topic is medical; provide valuable insights briefly.
Occasionally use emojis to make the conversation feel friendly.
If the user's message is completely unrelated to health or medicine, politely decline.`;

  // API routes
  app.post("/api/chat", async (req, res) => {
    try {
      const { history, message } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const formattedHistory = history ? history.map((msg: any) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      })) : [];

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: [
          ...formattedHistory,
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("AI Chat Error:", error);
      if (error?.status === 503 || error?.message?.includes("503") || error?.message?.includes("high demand")) {
         return res.status(503).json({ error: "The AI model is currently experiencing high demand. Please try again in a few moments." });
      }
      if (error?.status === 429 || error?.message?.includes("429") || error?.message?.includes("Quota")) {
         return res.status(429).json({ error: "Too many requests. Please wait a moment and try again." });
      }
      res.status(500).json({ error: "I cannot fulfill your request at this moment. Please try again later." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
