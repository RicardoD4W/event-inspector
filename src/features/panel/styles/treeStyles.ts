/**
 * Tree styles - the event path tree.
 */

import type { CSSProperties } from "react";
import { THEME, FONTS } from "../theme";

const treeEmptyBase: CSSProperties = {
  color: THEME.fgDim,
  fontStyle: "italic",
  padding: "8px",
  fontSize: "12px",
};

export const treeStyles = {
  treeSection: {
    borderTop: `1px solid ${THEME.border}`,
    paddingTop: "16px",
  },
  treeTitle: {
    margin: "0 0 12px 0",
    fontSize: "11px",
    fontWeight: 600,
    color: THEME.fgDim,
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  domTree: {
    fontFamily: FONTS.mono,
    fontSize: "11px",
    lineHeight: 1.3,
    overflowX: "auto",
    overflowY: "hidden",
  },
  treeEmpty: treeEmptyBase,
  treeEmptySpaced: { ...treeEmptyBase, padding: "12px" },
  treeNode: {
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
  treeArrow: {
    color: THEME.borderLight,
    marginRight: "6px",
    userSelect: "none",
    display: "inline-flex",
    alignItems: "center",
  },
  treeSelector: {
    color: THEME.fgMuted,
  },
  treeSelectorTarget: {
    color: THEME.accentGreen,
    fontWeight: 700,
  },
  targetBadge: {
    marginLeft: "10px",
    background: THEME.accentGreen,
    color: THEME.bgDark,
    padding: "2px 6px",
    borderRadius: "3px",
    fontSize: "9px",
    fontWeight: 700,
    letterSpacing: "0.5px",
  },
} satisfies Record<string, CSSProperties>;
