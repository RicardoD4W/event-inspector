/**
 * Collapsible styles - the disclosure row shared by the event list groups and
 * the settings categories.
 */

import type { CSSProperties } from "react";
import { THEME, TIMING } from "../theme";

export const collapsibleStyles = {
  header: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  toggleButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flex: 1,
    minWidth: 0,
    background: "none",
    border: "none",
    padding: 0,
    margin: 0,
    color: "inherit",
    font: "inherit",
    textAlign: "left",
    cursor: "pointer",
  },
  chevron: {
    display: "flex",
    alignItems: "center",
    color: THEME.fgDim,
  },
  chevronIcon: (expanded: boolean) => ({
    transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
    transition: `transform ${TIMING.fast} ease`,
  }),
  content: {
    paddingTop: "8px",
    paddingLeft: "2%",
    paddingRight: "2%",
  },
} satisfies Record<string, CSSProperties | ((expanded: boolean) => CSSProperties)>;
