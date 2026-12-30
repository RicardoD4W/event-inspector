/**
 * Host styles - the floating container that anchors the panel to the page.
 */

import type { JSX } from "preact";
import { TIMING, FONTS } from "../theme";
import { LAYOUT } from "./layout";

export const hostStyles = {
  host: {
    position: "fixed",
    top: LAYOUT.edgeMargin,
    width: `min(${LAYOUT.panelWidth}px, calc(100vw - ${LAYOUT.edgeMargin * 2}px))`,
    zIndex: "2147483647",
    fontFamily: FONTS.ui,
    fontSize: "13px",
    pointerEvents: "auto",
    transition: `width ${TIMING.slow} ${TIMING.easing}`,
  },
  hostExpanded: {
    width: `min(${LAYOUT.panelExpandedWidth}px, calc(100vw - ${LAYOUT.edgeMargin * 2}px))`,
  },
} satisfies Record<string, JSX.CSSProperties>;
