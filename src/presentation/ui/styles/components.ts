/**
 * Component styles - Centralized styles for Event Inspector
 */

import type { CSSProperties } from "react";
import { THEME, TIMING, FONTS, SCROLLBAR } from "../theme";

// Host
export const hostStyles = {
  host: {
    position: "fixed",
    top: 20,
    right: 20,
    width: "400px",
    zIndex: "2147483647",
    fontFamily: FONTS.ui,
    fontSize: "13px",
    pointerEvents: "auto",
    transition: `width ${TIMING.slow} ${TIMING.easing}`,
  },
  hostExpanded: {
    width: "440px",
  },
} satisfies Record<string, CSSProperties>;

// Panel container
export const panelStyles = {
  panel: {
    background: THEME.bg,
    color: THEME.fg,
    borderRadius: "12px",
    boxShadow: `0 8px 32px ${THEME.shadow}, 0 0 0 1px ${THEME.border}`,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    maxHeight: "600px",
    opacity: 1,
    transform: "scale(1)",
    transition: `max-height ${TIMING.slow} ${TIMING.easing}, opacity ${TIMING.normal} ${TIMING.easing}, transform ${TIMING.slow} ${TIMING.easing}`,
  },
  panelCollapsing: {
    maxHeight: "0px",
    opacity: 0,
  },
  panelCollapsingResize: {
    maxHeight: "600px",
    transform: "scale(0.95)",
  },
  panelExpanded: {
    maxHeight: "620px",
    transform: "scale(1)",
  },
} satisfies Record<string, CSSProperties>;

// Header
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
  actions: {
    display: "flex",
    gap: "6px",
  },
} satisfies Record<string, CSSProperties>;

// Common buttons
interface ButtonStyles {
  btn: CSSProperties;
  btnClose: CSSProperties;
  btnToggle: (active: boolean) => CSSProperties;
  backBtn: CSSProperties;
  minimizeBtn: CSSProperties;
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
    height: "26px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: 1,
  }),
  backBtn: {
    background: THEME.accent,
    border: "none",
    color: THEME.bgDark,
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 600,
    transition: `all ${TIMING.fast} ${TIMING.easing}`,
  },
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

// Icons
export const iconStyles = {
  icon: { width: 18, height: 18 },
  iconSmall: { width: 14, height: 14 },
} satisfies Record<string, CSSProperties>;

// Scrollbar
export const scrollStyles = {
  virtualScrollContainer: {
    overflowY: "auto",
    scrollbarWidth: SCROLLBAR.width,
    scrollbarColor: SCROLLBAR.color,
    paddingRight: "4px",
  },
  eventList: {
    maxHeight: "340px",
    overflowY: "visible",
    padding: "12px",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  detailView: {
    padding: "16px",
    opacity: 0,
    transform: "translateY(-12px)",
    transition: `opacity ${TIMING.normal} ${TIMING.easing}, transform ${TIMING.normal} ${TIMING.easing}`,
    maxHeight: "540px",
    overflowY: "auto",
    scrollbarWidth: SCROLLBAR.width,
    scrollbarColor: SCROLLBAR.color,
  },
  detailViewVisible: {
    opacity: 1,
    transform: "translateY(0)",
  },
  detailViewExiting: {
    opacity: 0,
    transform: "translateY(-8px)",
    transition: `opacity ${TIMING.fast} ease, transform ${TIMING.fast} ease`,
  },
  detailViewMinimized: {
    maxHeight: "0px",
    overflow: "hidden",
    visibility: "hidden",
    opacity: 0,
    padding: 0,
    margin: 0,
    border: "none",
  },
} satisfies Record<string, CSSProperties>;

// Event items
export const eventStyles = {
  eventItem: {
    padding: "6px 10px 6px 14px",
    borderRadius: "6px",
    background: THEME.bgLight,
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
} satisfies Record<string, CSSProperties>;

// Badges
const badgeBase: CSSProperties = {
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
} satisfies Record<string, CSSProperties>;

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

// Collapsible disclosure row (shared by the event list groups and the settings categories)
export const collapsibleStyles = {
  header: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  chevronButton: {
    display: "flex",
    alignItems: "center",
    background: "none",
    border: "none",
    padding: 0,
    margin: 0,
    color: THEME.fgDim,
    cursor: "pointer",
  },
  content: {
    paddingTop: "8px",
    paddingLeft: "2%",
    paddingRight: "2%",
  },
};

// View enter/exit transition (shared by the detail and settings views)
export const viewStyles = {
  transition: `opacity ${TIMING.normal} ${TIMING.easing}, transform ${TIMING.normal} ${TIMING.easing}`,
  enter: {
    opacity: 0,
    transform: "translateY(-12px)",
  },
  visible: {
    opacity: 1,
    transform: "translateY(0)",
  },
  exiting: {
    opacity: 0,
    transform: "translateY(-8px)",
  },
};

// Detail view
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

// Tree styles (for event path)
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
  treeEmpty: {
    color: THEME.fgDim,
    fontStyle: "italic",
    padding: "8px",
    fontSize: "12px",
  },
  treeNode: {
    display: "flex",
    alignItems: "center",
    whiteSpace: "nowrap",
  },
  treeArrow: {
    color: THEME.borderLight,
    marginRight: "6px",
    userSelect: "none",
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