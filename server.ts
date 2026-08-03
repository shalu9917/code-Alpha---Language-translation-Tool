import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy GoogleGenAI initialization
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Translate API Route
app.post("/api/translate", async (req, res) => {
  try {
    const { text, sourceLang = "auto", targetLang = "hi", engine = "gemini" } = req.body;

    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Text to translate is required." });
    }

    const trimmedText = text.trim();

    // 1. Try Gemini engine if selected or fallback
    if (engine === "gemini" || engine === "auto") {
      const ai = getGenAI();
      if (ai) {
        const prompt = `You are an expert real-time language translator API. Translate the given text accurately and naturally.
Source Language Code/Name: ${sourceLang}
Target Language Code/Name: ${targetLang}

Text to translate:
"${trimmedText}"

Respond ONLY with a JSON object in the following format:
{
  "translatedText": "the accurate translation here",
  "detectedSourceLang": "the two-letter code or name of detected language if source was auto or unknown, otherwise ${sourceLang}",
  "pronunciation": "optional phonetic or romanized pronunciation if helpful (e.g. for Hindi/Japanese/Chinese/Russian), otherwise null"
}`;

        try {
          const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              temperature: 0.2,
            },
          });

          const responseText = response.text;
          if (responseText) {
            const data = JSON.parse(responseText.trim());
            return res.json({
              translatedText: data.translatedText,
              detectedSourceLang: data.detectedSourceLang || sourceLang,
              pronunciation: data.pronunciation || null,
              engineUsed: "Gemini AI 3.6 Flash",
            });
          }
        } catch (geminiError: any) {
          console.warn("Gemini translation error, falling back to free API:", geminiError?.message);
        }
      }
    }

    // 2. Fallback or chosen engine: MyMemory Translate Free API (Very reliable, no key needed)
    try {
      const langPair = `${sourceLang === "auto" ? "autodetect" : sourceLang}|${targetLang}`;
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        trimmedText
      )}&langpair=${encodeURIComponent(langPair)}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data && data.responseData && data.responseData.translatedText) {
        return res.json({
          translatedText: data.responseData.translatedText,
          detectedSourceLang: data.responseData.detectedLanguage || sourceLang,
          engineUsed: "MyMemory API",
        });
      }
    } catch (myMemoryError) {
      console.warn("MyMemory API failed:", myMemoryError);
    }

    // 3. Fallback: LibreTranslate Public API
    try {
      const response = await fetch("https://libretranslate.com/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: trimmedText,
          source: sourceLang === "auto" ? "auto" : sourceLang,
          target: targetLang,
          format: "text",
        }),
      });

      const data = await response.json();
      if (data && data.translatedText) {
        return res.json({
          translatedText: data.translatedText,
          detectedSourceLang: sourceLang,
          engineUsed: "LibreTranslate API",
        });
      }
    } catch (libreError) {
      console.warn("LibreTranslate API failed:", libreError);
    }

    // Default echo error if all engines fail
    return res.status(500).json({
      error: "Translation failed across all endpoints. Please check network connection or try again.",
    });
  } catch (err: any) {
    console.error("Server translation endpoint error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});

// Health check route
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
