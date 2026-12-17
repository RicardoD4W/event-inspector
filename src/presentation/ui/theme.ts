/**
 * Theme - Centralized theme constants
 * 
 * Nord-inspired palette for Event Inspector
 */

export const THEME = {
  // Backgrounds
  bg: "#2E3440",
  bgLight: "#3B4252",
  bgDark: "#1D2430",

  // Foregrounds
  fg: "#ECEFF4",
  fgMuted: "#D8DEE9",
  fgDim: "#8899A6",

  // Accents
  accent: "#88C0D0",      // Cyan
  accentGreen: "#A3BE8C",  // Green
  accentBlue: "#81A1C1",   // Blue
  accentOrange: "#D08770",  // Orange
  accentRed: "#BF616A",     // Red

  // Borders
  border: "#4C566A",
  borderLight: "#5E6578",

  // Shadows
  shadow: "rgba(0, 0, 0, 0.4)",
};

export const FONTS = {
  mono: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
  ui: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
};

export const TIMING = {
  fast: "150ms",
  normal: "250ms",
  slow: "400ms",
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  exit: "200ms",
};

export const EXIT_DELAY_MS = Number.parseInt(TIMING.exit, 10);

export const SCROLLBAR = {
  width: "thin" as const,
  color: `${THEME.border} transparent`,
};

export const HIGHLIGHT_OUTLINE = {
  color: "#FF9800",
  width: "2px",
  offset: "2px",
  durationMs: 2000,
};
