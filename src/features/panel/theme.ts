/**
 * Theme - Centralized theme constants
 *
 * Nord-inspired palette for Event Inspector
 */

import { DEFAULT_HIGHLIGHT_COLOR } from "../configuration";

export const THEME = {
  // Backgrounds
  bg: "#2E3440",
  bgLight: "#3B4252",
  bgDark: "#1D2430",

  // Foregrounds
  fg: "#ECEFF4",
  fgMuted: "#D8DEE9",
  fgDim: "#A8B4BF",

  // Accents
  accent: "#88C0D0",      // Cyan
  accentGreen: "#A3BE8C",  // Green
  accentBlue: "#81A1C1",   // Blue
  accentOrange: DEFAULT_HIGHLIGHT_COLOR,  // Orange
  accentOrangeSoft: "#E09E88",  // Orange readable as text
  accentRed: "#A84F58",     // Red

  // Borders
  border: "#6B7387",
  borderLight: "#78829A",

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

export const VIEW_TRANSITION = `opacity ${TIMING.normal} ${TIMING.easing}, transform ${TIMING.normal} ${TIMING.easing}`;

export const SCROLLBAR = {
  width: "thin" as const,
  color: `${THEME.border} transparent`,
};
