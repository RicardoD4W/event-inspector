/**
 * View styles - enter/exit transition shared by the detail and settings views.
 */

import { TIMING, VIEW_TRANSITION } from "../theme";

export const viewStyles = {
  transition: VIEW_TRANSITION,
  exitTransition: `opacity ${TIMING.exit} ease, transform ${TIMING.exit} ease`,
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
