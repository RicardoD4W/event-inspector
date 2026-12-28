/**
 * Icon styles - the sizes shared by the panel icons.
 */

import type { CSSProperties } from "react";

export const iconStyles = {
  icon: { width: 18, height: 18 },
  iconMedium: { width: 16, height: 16 },
  iconSmall: { width: 14, height: 14 },
  iconTiny: { width: 12, height: 12 },
} satisfies Record<string, CSSProperties>;
