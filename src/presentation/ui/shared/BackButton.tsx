/**
 * BackButton - Reusable back button component
 * Style: Small blue icon button (same as Event Detail view)
 */

import type { CSSProperties } from "react";
import { BackIcon } from "../../../icons/back.icon";
import { THEME } from "../theme";

interface BackButtonProps {
  onClick: () => void;
  size?: "small" | "medium";
  inline?: boolean;
  style?: CSSProperties;
}

export function BackButton({ onClick, size = "small", inline = false, style }: BackButtonProps) {
  const isSmall = size === "small";
  const iconSize = isSmall ? 14 : 16;
  const boxSize = isSmall ? 30 : 36;

  return (
    <button
      onClick={onClick}
      title="Back"
      aria-label="Back"
      style={{
        background: THEME.accent,
        border: "none",
        color: THEME.bgDark,
        width: boxSize,
        height: boxSize,
        padding: 0,
        boxSizing: "border-box",
        borderRadius: 6,
        cursor: "pointer",
        fontSize: isSmall ? 11 : 12,
        fontWeight: 600,
        transition: "all 150ms ease",
        display: inline ? "inline-flex" : "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        alignSelf: inline ? "flex-start" : "center",
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateX(-2px)";
        e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateX(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
      >
      <BackIcon size={iconSize} />
    </button>
  );
}