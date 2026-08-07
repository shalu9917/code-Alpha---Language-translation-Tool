import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { TranslatorCard } from "./components/TranslatorCard";
import { SourceCodeViewer } from "./components/SourceCodeViewer";
import { HistoryPanel } from "./components/HistoryPanel";
import { TranslationHistoryItem } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<"translator" | "code" | "history">("translator");
  const [history, setHistory] = useState<TranslationHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem("translation_history_v1");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("translation_history_v1", JSON.stringify(history));
    } catch (e) {
      console.warn("Failed to persist history to localStorage:", e);
    }
  }, [history]);

  const handleSaveToHistory = (
    newItem: Omit<TranslationHistoryItem, "id" | "timestamp">
  ) => {
    const item: TranslationHistoryItem = {
      ...newItem,
      id: Date.now().toString() + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setHistory((prev) => [item, ...prev.slice(0, 49)]); // Keep up to 50 recent
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear your translation history?")) {
      setHistory([]);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setHistory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/60 via-slate-50 to-blue-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/40 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        historyCount={history.length}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 md:p-8">
        {activeTab === "translator" && (
          <TranslatorCard onSaveToHistory={handleSaveToHistory} />
        )}

        {activeTab === "code" && <SourceCodeViewer />}

        {activeTab === "history" && (
          <HistoryPanel
            history={history}
            onClearHistory={handleClearHistory}
            onToggleFavorite={handleToggleFavorite}
            onDeleteItem={handleDeleteItem}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 dark:border-slate-800 py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            AI Language Translation Tool &bull; Powered by Gemini AI & Free APIs
          </p>
          <p className="text-[11px] text-slate-400">
            Designed for B.Tech CSE Mini-Project & Real-Time Applications
          </p>
        </div>
      </footer>
    </div>
  );
}
