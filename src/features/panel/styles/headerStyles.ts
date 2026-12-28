/**
 * Header styles - the panel header bar and the interaction feedback of its
 * action buttons.
 */

import type { CSSProperties } from "react";
import { THEME, TIMING } from "../theme";

export const headerStyles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 16px",
    background: THEME.bgDark,
    borderBottom: `1px solid ${THEME.border}`,
    flexShrink: 0,
    cursor: "grab",
    userSelect: "none" as const,
  },
  title: {
    margin: 0,
    fontSize: "13px",
    fontWeight: 600,
    letterSpacing: "0.5px",
    color: THEME.accent,
  },
  titleButton: {
    background: "none",
    border: "none",
    padding: 0,
    margin: 0,
    font: "inherit",
    color: "inherit",
    letterSpacing: "inherit",
    cursor: "grab",
    textAlign: "left",
  },
  actions: {
    display: "flex",
    gap: "6px",
  },
} satisfies Record<string, CSSProperties>;

// Interaction feedback for header action buttons
export const actionStyles = {
  transition: `transform ${TIMING.fast} ease, filter ${TIMING.fast} ease, box-shadow ${TIMING.fast} ease`,
  icon: {
    hoverTransform: "scale(1.08)",
    activeTransform: "scale(0.92)",
    hoverShadow: `0 2px 8px ${THEME.shadow}`,
    hoverFilter: "brightness(1.15)",
    activeFilter: "brightness(0.9)",
  },
  close: {
    hoverTransform: "scale(1.06)",
    activeTransform: "scale(0.9)",
    hoverShadow: `0 2px 8px ${THEME.shadow}`,
    hoverFilter: "brightness(1.12)",
    activeFilter: "brightness(0.88)",
  },
  toggle: {
    hoverTransform: "scale(1.04)",
    activeTransform: "scale(0.96)",
    hoverShadow: `0 2px 8px ${THEME.shadow}`,
    hoverFilter: "brightness(1.08)",
    activeFilter: "brightness(0.92)",
  },
};
