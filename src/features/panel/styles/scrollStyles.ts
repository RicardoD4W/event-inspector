/**
 * Scroll styles - the scrollable surfaces of the panel: the event list and the
 * detail view.
 */

import type { JSX } from "preact";
import { SCROLLBAR, VIEW_TRANSITION } from "../theme";
import { LAYOUT } from "./layout";

export const scrollStyles = {
  scrollList: {
    overflowY: "auto",
    overflowAnchor: "none",
    scrollbarWidth: SCROLLBAR.width,
    scrollbarColor: SCROLLBAR.color,
    paddingRight: "4px",
  },
  eventList: {
    maxHeight: `${LAYOUT.eventListMaxHeight}px`,
    overflowY: "auto",
    padding: "12px",
    flex: "1 1 auto",
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  detailView: {
    padding: "16px",
    opacity: 0,
    transform: "translateY(-12px)",
    transition: VIEW_TRANSITION,
    maxHeight: `${LAYOUT.detailMaxHeight}px`,
    overflowY: "auto",
    scrollbarWidth: SCROLLBAR.width,
    scrollbarColor: SCROLLBAR.color,
    flex: "1 1 auto",
    minHeight: 0,
  },
} satisfies Record<string, JSX.CSSProperties>;
