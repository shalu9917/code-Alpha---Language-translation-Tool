var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var aiClient = null;
function getGenAI() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new import_genai.GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
app.post("/api/translate", async (req, res) => {
  try {
    const { text, sourceLang = "auto", targetLang = "hi", engine = "gemini" } = req.body;
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "Text to translate is required." });
    }
    const trimmedText = text.trim();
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
              temperature: 0.2
            }
          });
          const responseText = response.text;
          if (responseText) {
            const data = JSON.parse(responseText.trim());
            return res.json({
              translatedText: data.translatedText,
              detectedSourceLang: data.detectedSourceLang || sourceLang,
              pronunciation: data.pronunciation || null,
              engineUsed: "Gemini AI 3.6 Flash"
            });
          }
        } catch (geminiError) {
          console.warn("Gemini translation error, falling back to free API:", geminiError?.message);
        }
      }
    }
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
          engineUsed: "MyMemory API"
        });
      }
    } catch (myMemoryError) {
      console.warn("MyMemory API failed:", myMemoryError);
    }
    try {
      const response = await fetch("https://libretranslate.com/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: trimmedText,
          source: sourceLang === "auto" ? "auto" : sourceLang,
          target: targetLang,
          format: "text"
        })
      });
      const data = await response.json();
      if (data && data.translatedText) {
        return res.json({
          translatedText: data.translatedText,
          detectedSourceLang: sourceLang,
          engineUsed: "LibreTranslate API"
        });
      }
    } catch (libreError) {
      console.warn("LibreTranslate API failed:", libreError);
    }
    return res.status(500).json({
      error: "Translation failed across all endpoints. Please check network connection or try again."
    });
  } catch (err) {
    console.error("Server translation endpoint error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", time: (/* @__PURE__ */ new Date()).toISOString() });
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
