/**
 * Host styles - the floating container that anchors the panel to the page.
 */

import type { CSSProperties } from "react";
import { TIMING, FONTS } from "../theme";
import { LAYOUT } from "./layout";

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
