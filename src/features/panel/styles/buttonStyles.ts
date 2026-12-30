/**
 * Button styles - the common panel buttons and the back button shared by the
 * settings and detail views.
 */

import type { JSX } from "preact";
import { THEME, TIMING } from "../theme";
import { LAYOUT } from "./layout";

// Common buttons
interface ButtonStyles {
  btn: JSX.CSSProperties;
  btnClose: JSX.CSSProperties;
  btnToggle: (active: boolean) => JSX.CSSProperties;
  minimizeBtn: JSX.CSSProperties;
}

const actionBox: JSX.CSSProperties = {
  padding: 0,
  width: `${LAYOUT.headerActionSize}px`,
  height: `${LAYOUT.headerActionSize}px`,
  borderRadius: "6px",
  border: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export const buttonStyles: ButtonStyles = {
  btn: {
    ...actionBox,
    background: THEME.bgLight,
    color: THEME.fgMuted,
    fontSize: "11px",
    fontWeight: 500,
    transition: `all ${TIMING.fast} ease`,
  },
  btnClose: {
    ...actionBox,
    background: THEME.accentRed,
    color: THEME.fg,
    fontSize: "14px",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ease`,
  },
  btnToggle: (active: boolean) => ({
    ...actionBox,
    background: active ? THEME.accentGreen : THEME.accentOrange,
    color: THEME.bgDark,
    fontSize: "12px",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ease`,
    width: `${LAYOUT.headerToggleWidth}px`,
    lineHeight: 1,
  }),
  minimizeBtn: {
    ...actionBox,
    background: THEME.bgLight,
    color: THEME.fgMuted,
    fontSize: "14px",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ${TIMING.easing}`,
  },
};

// Back button (shared by the settings and detail views)
interface BackButtonStyleGroup {
  button: JSX.CSSProperties;
  small: JSX.CSSProperties;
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
    width: `${LAYOUT.headerActionSize}px`,
    height: `${LAYOUT.headerActionSize}px`,
    fontSize: 12,
  },
  inline: {
    display: "inline-flex",
    alignSelf: "flex-start",
  },
  hoverShadow: "0 2px 8px rgba(0,0,0,0.3)",
};
