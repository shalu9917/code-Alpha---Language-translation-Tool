import React, { useState } from "react";
import { TranslationHistoryItem, SUPPORTED_LANGUAGES } from "../types";
import {
  History,
  Trash2,
  Copy,
  Check,
  Volume2,
  Bookmark,
  BookmarkCheck,
  Languages,
  Search,
  Sparkles,
  Download,
} from "lucide-react";

interface HistoryPanelProps {
  history: TranslationHistoryItem[];
  onClearHistory: () => void;
  onToggleFavorite: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  history,
  onClearHistory,
  onToggleFavorite,
  onDeleteItem,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filter, setFilter] = useState<"all" | "favorites">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.sourceText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.translatedText.toLowerCase().includes(searchTerm.toLowerCase());
    if (filter === "favorites") {
      return matchesSearch && item.isFavorite;
    }
    return matchesSearch;
  });

  const getLangFlag = (code: string) => {
    const found = SUPPORTED_LANGUAGES.find((l) => l.code === code);
    return found ? found.flag : "🌐";
  };

  const getLangName = (code: string) => {
    const found = SUPPORTED_LANGUAGES.find((l) => l.code === code);
    return found ? found.name : code;
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (text: string, langCode: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    window.speechSynthesis.speak(utterance);
  };

  const handleExportHistory = () => {
    if (history.length === 0) return;
    const content = history
      .map(
        (item, idx) =>
          `[${idx + 1}] (${item.timestamp})\nFrom (${item.sourceLang}): ${item.sourceText}\nTo (${item.targetLang}): ${item.translatedText}\nEngine: ${item.engineUsed}\n---`
      )
      .join("\n\n");

    const element = document.createElement("a");
    const file = new Blob([content], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `translation-history-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Search & Actions Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search translation log..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Filters and Actions */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === "all"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              All ({history.length})
            </button>
            <button
              onClick={() => setFilter("favorites")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === "favorites"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 shadow-sm"
                  : "text-slate-600 dark:text-slate-400"
              }`}
            >
              Favorites ({history.filter((i) => i.isFavorite).length})
            </button>
          </div>

          {history.length > 0 && (
            <>
              <button
                onClick={handleExportHistory}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 hover:text-indigo-600 dark:text-slate-300 transition-all text-xs"
                title="Export history as text file"
              >
                <Download className="w-4 h-4" />
              </button>

              <button
                onClick={onClearHistory}
                className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 hover:bg-rose-100 dark:hover:bg-rose-900 transition-all text-xs"
                title="Clear all history"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            No Translation History
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {searchTerm
              ? "No items match your search query."
              : "Translations performed in the application will automatically be recorded here for future reference."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-lg border border-slate-200/80 dark:border-slate-800 transition-all hover:border-indigo-200 dark:hover:border-indigo-800"
            >
              {/* Header metadata */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    {getLangFlag(item.sourceLang)} {getLangName(item.sourceLang)}
                  </span>
                  <span className="text-slate-400">→</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                    {getLangFlag(item.targetLang)} {getLangName(item.targetLang)}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                  <span>{item.timestamp}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {item.engineUsed}
                  </span>
                </div>
              </div>

              {/* Source & Target text layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-2">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                    Original Text:
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200">{item.sourceText}</p>
                </div>

                <div className="bg-indigo-50/40 dark:bg-indigo-950/30 p-3 rounded-xl border border-indigo-100/60 dark:border-indigo-900/40">
                  <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">
                    Translation:
                  </p>
                  <p className="text-sm text-slate-900 dark:text-slate-100 font-medium">
                    {item.translatedText}
                  </p>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSpeak(item.translatedText, item.targetLang)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-600 dark:text-slate-300 text-xs flex items-center gap-1 transition-all"
                    title="Listen"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                    Speak
                  </button>

                  <button
                    onClick={() => handleCopy(item.id, item.translatedText)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 text-xs flex items-center gap-1 transition-all"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleFavorite(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 transition-all"
                    title="Toggle Favorite"
                  >
                    {item.isFavorite ? (
                      <BookmarkCheck className="w-4 h-4 text-amber-500" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-all"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
