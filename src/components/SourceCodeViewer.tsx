import React, { useState } from "react";
import { Code2, Copy, Check, Download, BookOpen, FileCode, Sparkles, HelpCircle } from "lucide-react";

const INDEX_HTML_CODE = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Language Translation Tool</title>
    <!-- Modern CSS Stylesheet -->
    <link rel="stylesheet" href="style.css">
    <!-- Google Fonts for typography -->
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <!-- FontAwesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
</head>
<body>
    <div class="container">
        <!-- Application Title Header -->
        <header class="header">
            <div class="logo">
                <i class="fa-solid fa-language"></i>
                <h1>AI Language Translation Tool</h1>
            </div>
            <p>Translate text seamlessly across multiple global languages</p>
        </header>

        <!-- Main Card Container -->
        <main class="card">
            <!-- Language Selection Controls -->
            <div class="controls-row">
                <div class="select-group">
                    <label for="source-lang">From</label>
                    <select id="source-lang">
                        <option value="auto">✨ Auto Detect</option>
                        <option value="en" selected>English</option>
                        <option value="hi">Hindi (हिन्दी)</option>
                        <option value="es">Spanish (Español)</option>
                        <option value="fr">French (Français)</option>
                        <option value="de">German (Deutsch)</option>
                        <option value="zh">Chinese (中文)</option>
                        <option value="ja">Japanese (日本語)</option>
                        <option value="ru">Russian (Русский)</option>
                    </select>
                </div>

                <!-- Swap Languages Button -->
                <button id="swap-btn" title="Swap Languages">
                    <i class="fa-solid fa-arrow-right-arrow-left"></i>
                </button>

                <div class="select-group">
                    <label for="target-lang">To</label>
                    <select id="target-lang">
                        <option value="hi" selected>Hindi (हिन्दी)</option>
                        <option value="en">English</option>
                        <option value="es">Spanish (Español)</option>
                        <option value="fr">French (Français)</option>
                        <option value="de">German (Deutsch)</option>
                        <option value="zh">Chinese (中文)</option>
                        <option value="ja">Japanese (日本語)</option>
                        <option value="ru">Russian (Русский)</option>
                    </select>
                </div>
            </div>

            <!-- Text Boxes Row -->
            <div class="text-boxes-row">
                <!-- Source Input Text Area -->
                <div class="input-box">
                    <textarea id="source-text" placeholder="Enter text here to translate..." maxlength="2000"></textarea>
                    <div class="box-footer">
                        <span id="char-count">0 / 2000</span>
                        <button id="clear-btn" title="Clear text"><i class="fa-solid fa-xmark"></i> Clear</button>
                    </div>
                </div>

                <!-- Translated Output Box -->
                <div class="output-box">
                    <textarea id="translated-text" placeholder="Translation will appear here..." readonly></textarea>
                    <div class="box-footer">
                        <div class="action-buttons">
                            <button id="speak-btn" title="Listen to Translation"><i class="fa-solid fa-volume-high"></i> Speak</button>
                            <button id="copy-btn" title="Copy Translation"><i class="fa-regular fa-copy"></i> Copy</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Primary Action Buttons -->
            <div class="button-group">
                <button id="translate-btn" class="btn-primary">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> Translate Text
                </button>
            </div>
            
            <!-- Alert Toast Message -->
            <div id="toast" class="toast">Copied successfully!</div>
        </main>

        <footer class="footer">
            <p>B.Tech CSE AI/ML Mini Project &copy; 2026</p>
        </footer>
    </div>

    <!-- JavaScript Application Logic -->
    <script src="script.js"></script>
</body>
</html>`;

const STYLE_CSS_CODE = `/* Global Reset and Typography */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Poppins', sans-serif;
}

body {
    background: linear-gradient(135deg, #f0f4ff 0%, #e5ecff 100%);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
    color: #2d3748;
}

.container {
    width: 100%;
    max-width: 900px;
}

/* Header Styling */
.header {
    text-align: center;
    margin-bottom: 25px;
}

.logo {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin-bottom: 8px;
}

.logo i {
    font-size: 28px;
    color: #4a6cf7;
}

.logo h1 {
    font-size: 26px;
    font-weight: 700;
    color: #1e293b;
}

.header p {
    font-size: 14px;
    color: #64748b;
}

/* Main Card Container */
.card {
    background: #ffffff;
    border-radius: 20px;
    padding: 30px;
    box-shadow: 0 15px 35px rgba(74, 108, 247, 0.1);
    position: relative;
}

/* Controls Row */
.controls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 25px;
}

.select-group {
    flex: 1;
}

.select-group label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    text-transform: uppercase;
    margin-bottom: 6px;
}

select {
    width: 100%;
    padding: 12px 15px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    font-size: 14px;
    font-weight: 500;
    outline: none;
    cursor: pointer;
    transition: all 0.3s ease;
}

select:focus {
    border-color: #4a6cf7;
    box-shadow: 0 0 0 3px rgba(74, 108, 247, 0.15);
}

#swap-btn {
    background: #f1f5f9;
    border: 1px solid #cbd5e1;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    cursor: pointer;
    color: #4a6cf7;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 18px;
    transition: all 0.3s ease;
}

#swap-btn:hover {
    background: #4a6cf7;
    color: #ffffff;
    transform: rotate(180deg);
}

/* Text Boxes Row */
.text-boxes-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 25px;
}

@media (max-width: 768px) {
    .text-boxes-row {
        grid-template-columns: 1fr;
    }
}

.input-box, .output-box {
    border: 1px solid #e2e8f0;
    border-radius: 15px;
    padding: 15px;
    background: #f8fafc;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 200px;
}

textarea {
    width: 100%;
    height: 140px;
    border: none;
    background: transparent;
    resize: none;
    font-size: 15px;
    outline: none;
    color: #1e293b;
    line-height: 1.6;
}

.box-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    pt-2;
    border-top: 1px solid #e2e8f0;
    font-size: 12px;
    color: #94a3b8;
}

/* Buttons Styling */
.action-buttons button, #clear-btn {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    padding: 6px 14px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    color: #475569;
    transition: all 0.2s ease;
}

.action-buttons button:hover, #clear-btn:hover {
    background: #4a6cf7;
    color: #ffffff;
    border-color: #4a6cf7;
}

.button-group {
    text-align: center;
}

.btn-primary {
    background: #4a6cf7;
    color: #ffffff;
    border: none;
    padding: 14px 40px;
    font-size: 16px;
    font-weight: 600;
    border-radius: 12px;
    cursor: pointer;
    box-shadow: 0 8px 20px rgba(74, 108, 247, 0.3);
    transition: all 0.3s ease;
}

.btn-primary:hover {
    background: #3b5bdb;
    transform: translateY(-2px);
    box-shadow: 0 12px 25px rgba(74, 108, 247, 0.4);
}

/* Toast Notification */
.toast {
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%) translateY(100px);
    background: #10b981;
    color: #ffffff;
    padding: 10px 25px;
    border-radius: 30px;
    font-size: 13px;
    font-weight: 500;
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
    opacity: 0;
    transition: all 0.4s ease;
}

.toast.show {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
}

.footer {
    text-align: center;
    margin-top: 20px;
    font-size: 12px;
    color: #94a3b8;
}`;

const SCRIPT_JS_CODE = `// DOM Element References
const sourceText = document.getElementById('source-text');
const translatedText = document.getElementById('translated-text');
const sourceLang = document.getElementById('source-lang');
const targetLang = document.getElementById('target-lang');
const translateBtn = document.getElementById('translate-btn');
const swapBtn = document.getElementById('swap-btn');
const copyBtn = document.getElementById('copy-btn');
const speakBtn = document.getElementById('speak-btn');
const clearBtn = document.getElementById('clear-btn');
const charCount = document.getElementById('char-count');
const toast = document.getElementById('toast');

// Character Counter Update Event
sourceText.addEventListener('input', () => {
    charCount.textContent = \`\${sourceText.value.length} / 2000\`;
});

// Clear Text Event
clearBtn.addEventListener('click', () => {
    sourceText.value = '';
    translatedText.value = '';
    charCount.textContent = '0 / 2000';
});

// Swap Languages & Text Event
swapBtn.addEventListener('click', () => {
    // Swap selected dropdown languages
    const tempLang = sourceLang.value;
    if (tempLang !== 'auto') {
        sourceLang.value = targetLang.value;
        targetLang.value = tempLang;
    }
    
    // Swap text values
    const tempText = sourceText.value;
    sourceText.value = translatedText.value;
    translatedText.value = tempText;
    charCount.textContent = \`\${sourceText.value.length} / 2000\`;
});

// Translation API Call using fetch()
translateBtn.addEventListener('click', async () => {
    const text = sourceText.value.trim();
    const source = sourceLang.value;
    const target = targetLang.value;

    // Validation 1: Check for empty input
    if (!text) {
        alert('Please enter some text to translate.');
        return;
    }

    // Validation 2: Check for identical source and target languages
    if (source === target && source !== 'auto') {
        alert('Please choose different languages for source and target.');
        return;
    }

    // Indicate loading state
    translateBtn.disabled = true;
    translateBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Translating...';
    translatedText.value = 'Translating... Please wait.';

    try {
        // LibreTranslate API Endpoint (or MyMemory API)
        const response = await fetch('https://libretranslate.com/translate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                q: text,
                source: source === 'auto' ? 'auto' : source,
                target: target,
                format: 'text'
            })
        });

        const data = await response.json();

        if (data && data.translatedText) {
            translatedText.value = data.translatedText;
        } else {
            // Fallback to MyMemory Free Translate API if LibreTranslate CORS fails
            await fallbackTranslation(text, source, target);
        }
    } catch (error) {
        console.warn('LibreTranslate failed, attempting fallback API:', error);
        await fallbackTranslation(text, source, target);
    } finally {
        // Reset translate button state
        translateBtn.disabled = false;
        translateBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Translate Text';
    }
});

// Fallback Free Translation API using MyMemory
async function fallbackTranslation(text, source, target) {
    try {
        const langPair = \`\${source === 'auto' ? 'autodetect' : source}|\${target}\`;
        const res = await fetch(\`https://api.mymemory.translated.net/get?q=\${encodeURIComponent(text)}&langpair=\${encodeURIComponent(langPair)}\`);
        const result = await res.json();

        if (result && result.responseData && result.responseData.translatedText) {
            translatedText.value = result.responseData.translatedText;
        } else {
            translatedText.value = 'Error: Could not retrieve translation. Please try again.';
        }
    } catch (e) {
        translatedText.value = 'Network Error: Please check your internet connection.';
    }
}

// Copy Translated Text to Clipboard
copyBtn.addEventListener('click', () => {
    if (!translatedText.value || translatedText.value.startsWith('Error')) return;
    
    navigator.clipboard.writeText(translatedText.value);
    
    // Show temporary Toast message
    showToast('Copied successfully!');
});

// Text-to-Speech Feature using SpeechSynthesis API
speakBtn.addEventListener('click', () => {
    if (!translatedText.value) return;

    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(translatedText.value);
        utterance.lang = targetLang.value;
        window.speechSynthesis.speak(utterance);
    } else {
        alert('Text-to-Speech is not supported in your browser.');
    }
});

// Toast Helper Function
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}`;

const README_MD_CODE = `# AI Language Translation Tool

An attractive and responsive Language Translation Tool built for B.Tech CSE AI/ML mini-project submission.

## Features
- **Multi-language translation** (English, Hindi, Spanish, French, German, Chinese, Japanese, Russian)
- **Automatic Language Detection**
- **Copy translation** to clipboard with toast notification
- **Text-to-Speech** using browser SpeechSynthesis API
- **Swap Languages** button with text swap
- **Responsive design** with modern rounded card layout

## Tech Stack
- **HTML5**: Application Structure
- **CSS3**: Flexbox, Grid, Animations, Responsive Layout
- **JavaScript (ES6)**: DOM Manipulation, Fetch API, SpeechSynthesis API

## How to Run
1. Download or clone this repository.
2. Open \`index.html\` directly in any web browser.
3. Enter text, select source and target languages, and click **Translate Text**.

No Node.js or server installation required!`;

export const SourceCodeViewer: React.FC = () => {
  const [activeFile, setActiveFile] = useState<"html" | "css" | "js" | "readme" | "viva">("html");
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const getActiveCode = () => {
    switch (activeFile) {
      case "html":
        return { filename: "index.html", code: INDEX_HTML_CODE, type: "html" };
      case "css":
        return { filename: "style.css", code: STYLE_CSS_CODE, type: "css" };
      case "js":
        return { filename: "script.js", code: SCRIPT_JS_CODE, type: "js" };
      case "readme":
        return { filename: "README.md", code: README_MD_CODE, type: "markdown" };
      default:
        return { filename: "index.html", code: INDEX_HTML_CODE, type: "html" };
    }
  };

  const handleCopyCode = () => {
    const active = getActiveCode();
    navigator.clipboard.writeText(active.code);
    setCopiedFile(active.filename);
    setTimeout(() => setCopiedFile(null), 2500);
  };

  const handleDownloadFile = () => {
    const active = getActiveCode();
    const element = document.createElement("a");
    const file = new Blob([active.code], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = active.filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const current = getActiveCode();

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Intro Header Card */}
      <div className="bg-white/90 dark:bg-slate-900/90 rounded-2xl p-5 shadow-xl border border-indigo-100 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Code2 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Vanilla HTML, CSS & JavaScript Codebase
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Complete standalone code ready to be saved into <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-indigo-600">index.html</code>, <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-indigo-600">style.css</code>, and <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-indigo-600">script.js</code> for college submission.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              {copiedFile === current.filename ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied {current.filename}!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy {current.filename}
                </>
              )}
            </button>

            {activeFile !== "viva" && (
              <button
                onClick={handleDownloadFile}
                className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Download className="w-4 h-4" />
                Download File
              </button>
            )}
          </div>
        </div>

        {/* File Tabs */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveFile("html")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
              activeFile === "html"
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            index.html
          </button>

          <button
            onClick={() => setActiveFile("css")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
              activeFile === "css"
                ? "bg-blue-500 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            style.css
          </button>

          <button
            onClick={() => setActiveFile("js")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
              activeFile === "js"
                ? "bg-yellow-500 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            script.js
          </button>

          <button
            onClick={() => setActiveFile("readme")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
              activeFile === "readme"
                ? "bg-slate-700 text-white shadow-sm"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            README.md
          </button>

          <button
            onClick={() => setActiveFile("viva")}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1.5 ${
              activeFile === "viva"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100"
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            College Viva Q&A Guide
          </button>
        </div>
      </div>

      {/* Content Area */}
      {activeFile === "viva" ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              College Viva Preparation Guide & Project Explanation
            </h3>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900">
              <h4 className="font-bold text-indigo-900 dark:text-indigo-200 text-sm mb-1">
                Q1: What is the main objective of this project?
              </h4>
              <p>
                <strong>Answer:</strong> The main objective is to build a responsive client-side Language Translation Tool that converts text from a source language to a target language in real-time using asynchronous HTTP POST requests (\`fetch API\`) and browser Speech Synthesis for audio playback.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">
                Q2: Which API is used for translation and how does it work?
              </h4>
              <p>
                <strong>Answer:</strong> We use the <code>LibreTranslate API</code> (or <code>MyMemory Translate API</code>) which accepts a POST request with a JSON payload containing query text <code>q</code>, <code>source</code> language code, and <code>target</code> language code. The API returns a JSON response containing the translated text.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">
                Q3: How is the Text-to-Speech (TTS) feature implemented?
              </h4>
              <p>
                <strong>Answer:</strong> TTS is implemented using the Web Speech API's <code>SpeechSynthesisUtterance</code> interface. We instantiate a new utterance object with the translated string, set its <code>lang</code> property to match the target language code, and invoke <code>window.speechSynthesis.speak(utterance)</code>.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">
                Q4: How does the Swap feature work in JavaScript?
              </h4>
              <p>
                <strong>Answer:</strong> The swap handler temporarily stores the source language in a variable, assigns the target language value to the source dropdown, and assigns the temporary variable to target dropdown. Simultaneously, it swaps the text values of both input and output textareas.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700">
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm mb-1">
                Q5: How is error handling handled?
              </h4>
              <p>
                <strong>Answer:</strong> Input validation alerts prevent empty submissions or identical source/target languages. Network errors during <code>fetch()</code> are caught inside a <code>try...catch</code> block, displaying a user-friendly error message or triggering a secondary fallback API endpoint.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 text-slate-100 rounded-2xl p-5 shadow-2xl border border-slate-800 font-mono text-xs overflow-x-auto relative">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3 text-slate-400 text-[11px]">
            <span>{current.filename}</span>
            <span>{current.code.split("\n").length} lines</span>
          </div>

          <pre className="leading-relaxed whitespace-pre font-mono selection:bg-indigo-500 selection:text-white">
            {current.code}
          </pre>
        </div>
      )}
    </div>
  );
};
