/**
 * Detail styles - the event detail view: summary, metadata and payload.
 */

import type { CSSProperties } from "react";
import { THEME, TIMING, FONTS } from "../theme";

export const detailStyles = {
  detailHeader: {
    marginBottom: "16px",
  },
  eventSummary: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "16px",
    padding: "12px",
    background: THEME.bgLight,
    borderRadius: "8px",
    cursor: "pointer",
    transition: `all ${TIMING.fast} ease`,
    border: `1px solid ${THEME.border}`,
    userSelect: "none",
  },
  eventSummaryHover: {
    borderColor: THEME.accentOrange,
    boxShadow: `0 0 12px ${THEME.accentOrange}33`,
  },
  detailEventName: {
    fontFamily: FONTS.mono,
    fontSize: "18px",
    fontWeight: 700,
    color: THEME.fg,
  },
  highlightHint: {
    marginLeft: "auto",
    fontSize: "10px",
    color: THEME.fgDim,
    opacity: 0.7,
  },
  eventMeta: {
    marginBottom: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    fontSize: "12px",
    gap: "8px",
  },
  metaLabel: {
    color: THEME.fgDim,
    minWidth: "60px",
    fontSize: "11px",
    lineHeight: 1.4,
  },
  metaValue: {
    color: THEME.fgMuted,
  },
  metaCode: {
    fontFamily: FONTS.mono,
    fontSize: "11px",
    color: THEME.accent,
    background: THEME.bgDark,
    padding: "3px 8px",
    borderRadius: "4px",
    wordBreak: "break-all",
    border: `1px solid ${THEME.border}`,
    lineHeight: 1.4,
    maxHeight: "180px",
    maxWidth: "300px",
    overflow: "auto",
  },
  detailPayloadRow: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    alignItems: "stretch",
  },
  detailPayload: {
    margin: 0,
    display: "block",
    width: "100%",
    fontFamily: FONTS.mono,
    fontSize: "11px",
    color: THEME.accent,
    background: THEME.bgDark,
    padding: "8px 10px",
    borderRadius: "4px",
    border: `1px solid ${THEME.border}`,
    lineHeight: 1.5,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    maxHeight: "180px",
    overflow: "auto",
  },
} satisfies Record<string, CSSProperties>;
