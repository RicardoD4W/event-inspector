/**
 * Accessibility styles - the visually hidden live region.
 */

import type { CSSProperties } from "react";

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
