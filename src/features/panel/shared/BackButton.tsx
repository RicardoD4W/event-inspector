/**
 * BackButton - Reusable back button component
 * Style: Small blue icon button (same as Event Detail view)
 */

import type { CSSProperties } from "react";
import { BackIcon } from "../icons/back.icon";
import { backButtonStyles } from "../styles/buttonStyles";
import { iconStyles } from "../styles/iconStyles";
import { pointerOutside } from "./hover";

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
      type="button"
      onClick={onClick}
      title="Back"
      aria-label="Back"
      style={{
        ...backButtonStyles.button,
        ...(isSmall ? backButtonStyles.small : backButtonStyles.medium),
        ...(inline ? backButtonStyles.inline : {}),
        ...style,
      }}
      onMouseOver={(e) => {
        if (!pointerOutside(e.currentTarget, e.relatedTarget)) return;
        e.currentTarget.style.transform = "translateX(-2px)";
        e.currentTarget.style.boxShadow = backButtonStyles.hoverShadow;
      }}
      onMouseOut={(e) => {
        if (!pointerOutside(e.currentTarget, e.relatedTarget)) return;
        e.currentTarget.style.transform = "translateX(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
      onFocus={(e) => {
        e.currentTarget.style.transform = "translateX(-2px)";
        e.currentTarget.style.boxShadow = backButtonStyles.hoverShadow;
      }}
      onBlur={(e) => {
        e.currentTarget.style.transform = "translateX(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <BackIcon style={isSmall ? iconStyles.iconSmall : iconStyles.iconMedium} />
    </button>
  );
}
