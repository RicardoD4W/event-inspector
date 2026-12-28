/**
 * Event styles - the captured event rows, their badges and the event groups.
 */

import type { JSX } from "preact";
import { THEME, TIMING, FONTS } from "../theme";

// Event items
export const eventStyles = {
  eventItem: {
    width: "100%",
    marginBottom: "4px",
    padding: "6px 10px 6px 14px",
    borderRadius: "6px",
    border: "none",
    background: THEME.bgLight,
    color: "inherit",
    font: "inherit",
    textAlign: "left",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    transition: `all ${TIMING.fast} ease`,
    minWidth: 0,
  },
  eventItemHover: {
    background: THEME.border,
  },
  eventName: {
    fontFamily: FONTS.mono,
    fontWeight: 600,
    fontSize: "12px",
    color: THEME.fg,
    flexShrink: 0,
    maxWidth: "50%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  eventTarget: {
    fontFamily: FONTS.mono,
    fontSize: "11px",
    color: THEME.fgDim,
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  eventTime: {
    fontFamily: FONTS.mono,
    fontSize: "10px",
    color: THEME.fgDim,
    opacity: 0.7,
    flexShrink: 0,
  },
} satisfies Record<string, JSX.CSSProperties>;

// Badges
const badgeBase: JSX.CSSProperties = {
  color: THEME.bgDark,
  padding: "2px 8px",
  borderRadius: "4px",
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "0.5px",
  lineHeight: "1.4",
  textTransform: "uppercase",
  minWidth: "56px",
  textAlign: "center",
  boxSizing: "border-box",
};

export const badgeStyles = {
  badgeNative: { ...badgeBase, background: THEME.accentGreen },
  badgeCustom: { ...badgeBase, background: THEME.accentBlue },
} satisfies Record<string, JSX.CSSProperties>;

// Groups
export const groupStyles = {
  group: {
    marginBottom: "4px",
  },
  groupContent: {
    paddingTop: "8px",
    paddingLeft: "2%",
    paddingRight: "2%",
  },
  groupHeader: {
    display: "flex",
    alignItems: "center",
    padding: "6px 10px",
    background: THEME.bgLight,
    borderRadius: "6px",
    cursor: "pointer",
    userSelect: "none",
    transition: `all ${TIMING.fast} ease`,
    gap: "8px",
  },
  groupCount: {
    marginLeft: "auto",
    fontSize: "11px",
    color: THEME.fgDim,
    background: THEME.bgDark,
    padding: "2px 8px",
    borderRadius: "10px",
  },
} satisfies Record<string, JSX.CSSProperties>;
