/**
 * Button styles - the common panel buttons and the back button shared by the
 * settings and detail views.
 */

import type { JSX } from "preact";
import { THEME, TIMING } from "../theme";

// Common buttons
interface ButtonStyles {
  btn: JSX.CSSProperties;
  btnClose: JSX.CSSProperties;
  btnToggle: (active: boolean) => JSX.CSSProperties;
  minimizeBtn: JSX.CSSProperties;
}

export const buttonStyles: ButtonStyles = {
  btn: {
    background: THEME.bgLight,
    border: "none",
    color: THEME.fgMuted,
    padding: "6px 8px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: 500,
    transition: `all ${TIMING.fast} ease`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  btnClose: {
    background: THEME.accentRed,
    border: "none",
    color: THEME.fg,
    padding: "4px 8px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ease`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  btnToggle: (active: boolean) => ({
    background: active ? THEME.accentGreen : THEME.accentOrange,
    border: "none",
    color: THEME.bgDark,
    padding: "0 8px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ease`,
    width: "44px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: 1,
  }),
  minimizeBtn: {
    background: THEME.bgLight,
    border: "none",
    color: THEME.fgMuted,
    padding: "4px 8px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ${TIMING.easing}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

// Back button (shared by the settings and detail views)
interface BackButtonStyleGroup {
  button: JSX.CSSProperties;
  small: JSX.CSSProperties;
  medium: JSX.CSSProperties;
  inline: JSX.CSSProperties;
  hoverShadow: string;
}

export const backButtonStyles: BackButtonStyleGroup = {
  button: {
    background: THEME.accent,
    border: "none",
    color: THEME.bgDark,
    padding: 0,
    boxSizing: "border-box",
    borderRadius: 6,
    cursor: "pointer",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ease`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    alignSelf: "center",
  },
  small: {
    width: 30,
    height: 30,
    fontSize: 11,
  },
  medium: {
    width: 36,
    height: 36,
    fontSize: 12,
  },
  inline: {
    display: "inline-flex",
    alignSelf: "flex-start",
  },
  hoverShadow: "0 2px 8px rgba(0,0,0,0.3)",
};
