/**
 * Bootstrap script - Font Loading
 * This runs BEFORE the main content script (document_start)
 */

// Preload JetBrains Mono font
// Use documentElement (html) which exists at document_start
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&display=swap";
if (document.documentElement) {
  document.documentElement.appendChild(fontLink);
}