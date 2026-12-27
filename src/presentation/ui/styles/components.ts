/**
 * Component styles - Centralized styles for Event Inspector
 */

import type { CSSProperties } from "react";
import { THEME, TIMING, FONTS, SCROLLBAR } from "../theme";
import { LAYOUT } from "./layout";

// View enter/exit transition (shared by the detail and settings views)
export const viewStyles = {
  transition: `opacity ${TIMING.normal} ${TIMING.easing}, transform ${TIMING.normal} ${TIMING.easing}`,
  exitTransition: `opacity ${TIMING.fast} ease, transform ${TIMING.fast} ease`,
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

// Host
export const hostStyles = {
  host: {
    position: "fixed",
    top: LAYOUT.edgeMargin,
    right: LAYOUT.edgeMargin,
    width: `${LAYOUT.panelWidth}px`,
    zIndex: "2147483647",
    fontFamily: FONTS.ui,
    fontSize: "13px",
    pointerEvents: "auto",
    transition: `width ${TIMING.slow} ${TIMING.easing}`,
  },
  hostExpanded: {
    width: `${LAYOUT.panelExpandedWidth}px`,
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
    maxHeight: `${LAYOUT.panelMaxHeight}px`,
    opacity: 1,
    transform: "scale(1)",
    transition: `max-height ${TIMING.slow} ${TIMING.easing}, opacity ${TIMING.normal} ${TIMING.easing}, transform ${TIMING.slow} ${TIMING.easing}`,
  },
  panelCollapsingResize: {
    maxHeight: `${LAYOUT.panelMaxHeight}px`,
    transform: "scale(0.95)",
  },
  panelExpanded: {
    maxHeight: `${LAYOUT.panelExpandedMaxHeight}px`,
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

// Common buttons
interface ButtonStyles {
  btn: CSSProperties;
  btnClose: CSSProperties;
  btnToggle: (active: boolean) => CSSProperties;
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
  button: CSSProperties;
  small: CSSProperties;
  medium: CSSProperties;
  inline: CSSProperties;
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

// Icons
export const iconStyles = {
  icon: { width: 18, height: 18 },
  iconMedium: { width: 16, height: 16 },
  iconSmall: { width: 14, height: 14 },
  iconTiny: { width: 12, height: 12 },
} satisfies Record<string, CSSProperties>;

// Scrollbar
export const scrollStyles = {
  scrollList: {
    overflowY: "auto",
    scrollbarWidth: SCROLLBAR.width,
    scrollbarColor: SCROLLBAR.color,
    paddingRight: "4px",
  },
  eventList: {
    maxHeight: `${LAYOUT.eventListMaxHeight}px`,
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
    transition: viewStyles.transition,
    maxHeight: `${LAYOUT.detailMaxHeight}px`,
    overflowY: "auto",
    scrollbarWidth: SCROLLBAR.width,
    scrollbarColor: SCROLLBAR.color,
  },
} satisfies Record<string, CSSProperties>;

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

// Settings view
export const settingsStyles = {
  view: {
    padding: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
  },
  searchInput: {
    width: "45%",
    height: 36,
    flexShrink: 0,
    boxSizing: "border-box",
    background: THEME.bgDark,
    border: `1px solid ${THEME.borderLight}`,
    borderRadius: "6px",
    padding: "0 10px",
    color: THEME.fg,
    fontFamily: FONTS.ui,
    fontSize: "12px",
  },
  sectionTitle: {
    margin: "0 0 10px 0",
    fontSize: "11px",
    fontWeight: 600,
    color: THEME.fgDim,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  categoryList: {
    display: "flex",
    flexDirection: "column",
    maxHeight: `${LAYOUT.settingsCategoryMaxHeight}px`,
    overflowY: "auto",
    paddingRight: "4px",
    scrollbarWidth: SCROLLBAR.width,
    scrollbarColor: SCROLLBAR.color,
  },
  emptyState: {
    padding: "10px",
    color: THEME.fgDim,
    fontSize: "11px",
    textAlign: "center",
  },
  categoryCheckbox: {
    width: "16px",
    height: "16px",
    padding: "4px",
    boxSizing: "content-box",
    accentColor: THEME.accentGreen,
    cursor: "pointer",
  },
  categoryCount: {
    marginLeft: "auto",
    flexShrink: 0,
    fontSize: "11px",
    fontFamily: FONTS.mono,
  },
  interfaceRow: {
    marginBottom: "4px",
  },
  interfaceHeader: {
    padding: "6px 8px",
    borderRadius: "6px",
    background: THEME.bgLight,
    cursor: "pointer",
    transition: `background ${TIMING.fast} ease`,
  },
  interfaceContent: {
    paddingTop: "4px",
    paddingBottom: "8px",
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  interfaceLabel: {
    flexShrink: 0,
    fontSize: "12px",
    fontFamily: FONTS.mono,
    fontWeight: 600,
    color: THEME.fg,
  },
  interfaceParent: {
    flexShrink: 1,
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontSize: "10px",
    color: THEME.fgDim,
  },
  eventRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "4px 8px",
    marginBottom: "4px",
    borderRadius: "6px",
    background: THEME.bgLight,
    cursor: "pointer",
    transition: `background ${TIMING.fast} ease`,
  },
  eventCheckbox: {
    width: "14px",
    height: "14px",
    padding: "5px",
    boxSizing: "content-box",
    accentColor: THEME.accentGreen,
    cursor: "pointer",
  },
  eventName: {
    fontSize: "11px",
    fontFamily: FONTS.mono,
    fontWeight: 600,
    color: THEME.fg,
  },
  colorRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  colorPicker: {
    width: "40px",
    height: "30px",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    padding: 0,
  },
  colorText: {
    flex: 1,
    background: THEME.bgDark,
    border: `1px solid ${THEME.borderLight}`,
    borderRadius: "4px",
    padding: "6px 10px",
    color: THEME.fg,
    fontFamily: FONTS.mono,
    fontSize: "12px",
  },
} satisfies Record<string, CSSProperties>;

export const a11yStyles = {
  liveRegion: {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: 0,
    overflow: "hidden",
    clip: "rect(0 0 0 0)",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    border: 0,
  },
} satisfies Record<string, CSSProperties>;
