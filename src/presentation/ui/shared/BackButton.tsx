/**
 * BackButton - Reusable back button component
 * Style: Small blue button (same as Event Detail view)
 */

import type { CSSProperties } from "react";

const THEME = {
  accent: "#88C0D0",
  bgDark: "#1D2430",
};

interface BackButtonProps {
  onClick: () => void;
  size?: "small" | "medium";
  inline?: boolean;
  style?: CSSProperties;
}

export function BackButton({ onClick, size = "small", inline = false, style }: BackButtonProps) {
  const isSmall = size === "small";
  
  return (
    <button
      onClick={onClick}
      style={{
        background: THEME.accent,
        border: "none",
        color: THEME.bgDark,
        padding: isSmall ? "6px 12px" : "8px 16px",
        borderRadius: 6,
        cursor: "pointer",
        fontSize: isSmall ? 11 : 12,
        fontWeight: 600,
        transition: "all 150ms ease",
        display: inline ? "inline-flex" : "flex",
        alignItems: "center",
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
      ← Back
    </button>
  );
}