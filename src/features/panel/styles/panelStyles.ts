/**
 * Panel styles - the panel container: surface, shadow and collapse animation.
 */

import type { CSSProperties } from "react";
import { THEME, TIMING } from "../theme";
import { LAYOUT } from "./layout";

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
