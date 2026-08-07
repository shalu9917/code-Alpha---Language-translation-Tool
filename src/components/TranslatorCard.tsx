import React, { useState, useEffect, useRef } from "react";
import {
  SUPPORTED_LANGUAGES,
  TranslationEngine,
  TranslationHistoryItem,
} from "../types";
import {
  ArrowRightLeft,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Trash2,
  Mic,
  MicOff,
  Sparkles,
  Download,
  Bookmark,
  BookmarkCheck,
  AlertCircle,
  Loader2,
  Languages,
  RotateCcw,
  Sliders,
} from "lucide-react";

interface TranslatorCardProps {
  onSaveToHistory: (item: Omit<TranslationHistoryItem, "id" | "timestamp">) => void;
}

const SAMPLE_PHRASES = [
  { label: "Greeting", text: "Hello, how are you today?" },
  { label: "Welcome", text: "Welcome to our AI Language Translation Tool." },
  { label: "College Viva", text: "This project demonstrates language translation using modern APIs." },
  { label: "Gratitude", text: "Thank you very much for your help!" },
  { label: "Navigation", text: "Could you please tell me where the computer laboratory is?" },
];

// BCP-47 locale map for accurate speech recognition in native accents
const BCP47_LOCALE_MAP: Record<string, string> = {
  en: "en-US",
  hi: "hi-IN",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  zh: "zh-CN",
  ja: "ja-JP",
  ru: "ru-RU",
  ar: "ar-SA",
  pt: "pt-BR",
  it: "it-IT",
  ko: "ko-KR",
  nl: "nl-NL",
  tr: "tr-TR",
  ur: "ur-PK",
  bn: "bn-IN",
  gu: "gu-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  te: "te-IN",
  pa: "pa-IN",
  sw: "sw-KE",
  vi: "vi-VN",
  fa: "fa-IR",
  id: "id-ID",
};

export const TranslatorCard: React.FC<TranslatorCardProps> = ({
  onSaveToHistory,
}) => {
  const [sourceLang, setSourceLang] = useState<string>("en");
  const [targetLang, setTargetLang] = useState<string>("hi");
  const [sourceText, setSourceText] = useState<string>("");
  const [translatedText, setTranslatedText] = useState<string>("");
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [pronunciation, setPronunciation] = useState<string | null>(null);
  const [engine, setEngine] = useState<TranslationEngine>("gemini");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Status & Feedback States
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [engineUsed, setEngineUsed] = useState<string>("");
  const [speechRate, setSpeechRate] = useState<number>(1);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition if supported
  useEffect(() => {
    if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setSourceText((prev) => {
            // Avoid duplicate appends if phrase already has it
            return transcript;
          });
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setErrorMsg("Microphone access was denied. Please allow microphone permissions in browser settings.");
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  // Keyboard shortcut Ctrl+Enter or Cmd+Enter to translate
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleTranslate();
    }
  };

  const toggleMic = () => {
    if (!recognitionRef.current) {
      setErrorMsg("Speech Recognition is not supported in this browser. Try Google Chrome or Microsoft Edge.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        const locale = sourceLang === "auto" ? "en-US" : BCP47_LOCALE_MAP[sourceLang] || sourceLang;
        recognitionRef.current.lang = locale;
        recognitionRef.current.start();
        setIsListening(true);
        setErrorMsg(null);
      } catch (e) {
        console.error("Mic start error", e);
        setIsListening(false);
      }
    }
  };

  const handleTranslate = async () => {
    if (!sourceText.trim()) {
      setErrorMsg("Please enter some text to translate.");
      return;
    }

    if (sourceLang === targetLang && sourceLang !== "auto") {
      setErrorMsg("Source and target languages are the same. Please select different languages.");
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    setCopied(false);
    setIsSaved(false);

    try {
      let data: any = null;
      let usedServer = false;

      // 1. Try server endpoint first
      try {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: sourceText,
            sourceLang: sourceLang,
            targetLang: targetLang,
            engine: engine,
          }),
        });

        if (response.ok) {
          data = await response.json();
          usedServer = true;
        }
      } catch (serverErr) {
        console.warn("Server API unavailable, switching to direct client-side translation:", serverErr);
      }

      // 2. Client-side fallback if server API call wasn't available or failed
      if (!data) {
        const langPair = `${sourceLang === "auto" ? "autodetect" : sourceLang}|${targetLang}`;
        const fallbackUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          sourceText.trim()
        )}&langpair=${encodeURIComponent(langPair)}`;

        const clientRes = await fetch(fallbackUrl);
        const clientData = await clientRes.json();

        if (clientData && clientData.responseData && clientData.responseData.translatedText) {
          data = {
            translatedText: clientData.responseData.translatedText,
            detectedSourceLang: clientData.responseData.detectedLanguage || sourceLang,
            engineUsed: "MyMemory Free API (Client-Side)",
          };
        } else {
          throw new Error("Translation failed. Please check your network connection.");
        }
      }

      setTranslatedText(data.translatedText || "");
      setDetectedLang(data.detectedSourceLang !== sourceLang ? data.detectedSourceLang : null);
      setPronunciation(data.pronunciation || null);
      setEngineUsed(data.engineUsed || "API Engine");

      // Auto save to local history state
      onSaveToHistory({
        sourceText: sourceText.trim(),
        translatedText: data.translatedText,
        sourceLang: sourceLang === "auto" ? data.detectedSourceLang || "auto" : sourceLang,
        targetLang: targetLang,
        engineUsed: data.engineUsed || engine,
        isFavorite: false,
      });
    } catch (err: any) {
      console.error("Translation error:", err);
      setErrorMsg(err.message || "Failed to get translation response. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwap = () => {
    if (sourceLang === "auto") {
      setSourceLang(targetLang);
      setTargetLang("en");
    } else {
      const tempLang = sourceLang;
      setSourceLang(targetLang);
      setTargetLang(tempLang);
    }

    // Also swap text if translated text exists
    if (translatedText) {
      const tempText = sourceText;
      setSourceText(translatedText);
      setTranslatedText(tempText);
    }

    setCopied(false);
    setErrorMsg(null);
  };

  const handleClear = () => {
    setSourceText("");
    setTranslatedText("");
    setDetectedLang(null);
    setPronunciation(null);
    setErrorMsg(null);
    setCopied(false);
    setIsSaved(false);
  };

  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSpeak = (textToSpeak: string, langCode: string) => {
    if (!("speechSynthesis" in window)) {
      setErrorMsg("Text-to-Speech is not supported in this browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any pending speech
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = langCode === "auto" ? "en" : langCode;
    utterance.rate = speechRate;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleDownload = () => {
    if (!translatedText) return;
    const element = document.createElement("a");
    const file = new Blob(
      [
        `Source Text (${sourceLang}):\n${sourceText}\n\nTranslated Text (${targetLang}):\n${translatedText}\n\nEngine: ${engineUsed}`,
      ],
      { type: "text/plain" }
    );
    element.href = URL.createObjectURL(file);
    element.download = `translation-${sourceLang}-to-${targetLang}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleBookmark = () => {
    if (!translatedText || !sourceText) return;
    setIsSaved(true);
  };

  const getLangName = (code: string) => {
    if (code === "auto") return "Detect Language";
    const found = SUPPORTED_LANGUAGES.find((l) => l.code === code);
    return found ? `${found.flag} ${found.name}` : code;
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Top Banner / Controls */}
      <div className="bg-white/90 dark:bg-slate-900/90 rounded-2xl p-4 sm:p-5 shadow-xl shadow-indigo-900/5 border border-indigo-100/80 dark:border-slate-800 transition-all">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          
          {/* Language Selection Header */}
          <div className="flex items-center justify-between w-full md:w-auto gap-3">
            {/* Source Language Select */}
            <div className="relative min-w-[140px] sm:min-w-[180px]">
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                From
              </label>
              <select
                value={sourceLang}
                onChange={(e) => {
                  setSourceLang(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer transition-all"
              >
                <option value="auto">✨ Detect Language</option>
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={`src-${lang.code}`} value={lang.code}>
                    {lang.flag} {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="pt-5">
              <button
                onClick={handleSwap}
                title="Swap Languages & Text"
                className="p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50 transition-all transform hover:scale-105 active:scale-95 shadow-sm"
              >
                <ArrowRightLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Target Language Select */}
            <div className="relative min-w-[140px] sm:min-w-[180px]">
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                To
              </label>
              <select
                value={targetLang}
                onChange={(e) => {
                  setTargetLang(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer transition-all"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={`tgt-${lang.code}`} value={lang.code}>
                    {lang.flag} {lang.name} ({lang.nativeName})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Target Language Pills & Engine Switcher */}
          <div className="flex flex-wrap items-center justify-end gap-2 w-full md:w-auto">
            <span className="text-xs text-slate-500 hidden sm:inline">Quick Target:</span>
            {["hi", "es", "fr", "de", "ja", "en"].map((langCode) => {
              const lang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
              if (!lang) return null;
              const isSelected = targetLang === langCode;
              return (
                <button
                  key={`quick-${langCode}`}
                  onClick={() => setTargetLang(langCode)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {lang.flag} {lang.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Translation Engine Selector & Keyboard Hint Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-indigo-500" />
            <span className="font-medium text-slate-600 dark:text-slate-400">
              Translation Engine:
            </span>
            <select
              value={engine}
              onChange={(e) => setEngine(e.target.value as TranslationEngine)}
              className="bg-transparent font-semibold text-indigo-600 dark:text-indigo-400 focus:outline-none cursor-pointer border-b border-indigo-200 dark:border-indigo-800 pb-0.5"
            >
              <option value="gemini">✨ Gemini AI 3.6 (Smartest)</option>
              <option value="mymemory">🌐 MyMemory API (Free & Fast)</option>
              <option value="libretranslate">🚀 LibreTranslate API</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-[11px] text-slate-400">
              Tip: Press <kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-600 dark:text-slate-300 font-mono text-[10px] border border-slate-200 dark:border-slate-700">Ctrl + Enter</kbd> to translate
            </span>
          </div>
        </div>
      </div>

      {/* Validation Error Alert */}
      {errorMsg && (
        <div className="bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 rounded-xl p-3.5 text-xs sm:text-sm flex items-center justify-between gap-3 animate-fade-in shadow-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-rose-500 hover:text-rose-700 font-bold text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Dual Card Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* INPUT BOX CARD */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between min-h-[320px] transition-all relative">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-indigo-500" />
                Input Text ({getLangName(sourceLang)})
              </span>

              <div className="flex items-center gap-1">
                {sourceText && (
                  <button
                    onClick={handleClear}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all text-xs flex items-center gap-1"
                    title="Clear input"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Textarea */}
            <textarea
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Enter text here to translate... (or use speech input)"
              maxLength={2000}
              className="w-full h-44 bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none resize-none text-base leading-relaxed font-sans"
            />
          </div>

          {/* Quick Prompts Suggestions */}
          {!sourceText && (
            <div className="my-2">
              <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Quick Example Prompts:</p>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PHRASES.map((phrase, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSourceText(phrase.text)}
                    className="text-[11px] px-2.5 py-1 bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-md border border-slate-200/60 dark:border-slate-700 transition-all"
                  >
                    {phrase.label}: "{phrase.text.slice(0, 18)}..."
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Card Footer Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Mic Speech Recognition Button */}
              <button
                onClick={toggleMic}
                className={`p-2 rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold ${
                  isListening
                    ? "bg-rose-500 text-white animate-pulse"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
                title={isListening ? "Listening... Click to stop" : "Speak to input text"}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    Listening...
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 text-indigo-500" />
                    Speech Input
                  </>
                )}
              </button>

              {/* Input Text-To-Speech */}
              {sourceText && (
                <button
                  onClick={() => handleSpeak(sourceText, sourceLang)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-xs"
                  title="Listen to input"
                >
                  <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                </button>
              )}
            </div>

            {/* Character Count */}
            <span className="text-xs text-slate-400 font-mono">
              {sourceText.length} / 2000
            </span>
          </div>
        </div>

        {/* OUTPUT BOX CARD */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between min-h-[320px] transition-all relative">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Translation ({getLangName(targetLang)})
                </span>
                {detectedLang && (
                  <span className="text-[10px] bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded-full font-semibold">
                    Detected: {getLangName(detectedLang)}
                  </span>
                )}
              </div>

              {engineUsed && (
                <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {engineUsed}
                </span>
              )}
            </div>

            {/* Translation Output Text */}
            {isLoading ? (
              <div className="h-44 flex flex-col items-center justify-center space-y-3 text-slate-400 animate-pulse">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                <p className="text-xs font-medium">Translating text accurately...</p>
              </div>
            ) : translatedText ? (
              <div className="space-y-3">
                <p className="text-base text-slate-800 dark:text-slate-100 leading-relaxed font-sans whitespace-pre-wrap">
                  {translatedText}
                </p>

                {pronunciation && (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300">
                    <span className="font-bold text-slate-400 uppercase tracking-wider block mb-0.5 text-[10px]">
                      Pronunciation Guide:
                    </span>
                    <span className="italic font-serif">{pronunciation}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-slate-400 text-xs text-center italic">
                Translation result will appear here...
              </div>
            )}
          </div>

          {/* Output Card Footer Actions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {/* Text to Speech Button */}
              <button
                onClick={() => handleSpeak(translatedText, targetLang)}
                disabled={!translatedText || isLoading}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isSpeaking
                    ? "bg-amber-500 text-white animate-bounce"
                    : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 disabled:opacity-40 disabled:cursor-not-allowed"
                }`}
                title="Speak translated text aloud"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    Stop
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    Speak
                  </>
                )}
              </button>

              {/* Copy Button */}
              <button
                onClick={handleCopy}
                disabled={!translatedText || isLoading}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  copied
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
                }`}
                title="Copy to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>

              {/* Bookmark Button */}
              <button
                onClick={handleBookmark}
                disabled={!translatedText || isLoading}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-all text-xs"
                title="Bookmark translation"
              >
                {isSaved ? (
                  <BookmarkCheck className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Download File Button */}
              <button
                onClick={handleDownload}
                disabled={!translatedText || isLoading}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-all text-xs"
                title="Download as .txt file"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Speech speed selector */}
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <span>Speed:</span>
              <button
                onClick={() => setSpeechRate(speechRate === 1 ? 0.8 : speechRate === 0.8 ? 1.2 : 1)}
                className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px] text-slate-600 dark:text-slate-300"
              >
                {speechRate}x
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Translate Primary Action Button */}
      <div className="flex justify-center pt-2">
        <button
          onClick={handleTranslate}
          disabled={isLoading || !sourceText.trim()}
          className="w-full sm:w-auto px-10 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-base shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 transform hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Translating...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Translate Now
            </>
          )}
        </button>
      </div>
    </div>
  );
};
