/**
 * BackButton - Reusable back button component
 * Style: Small blue icon button (same as Event Detail view)
 */

import type { JSX } from "preact";
import { BackIcon } from "../icons/back.icon";
import { backButtonStyles } from "../styles/buttonStyles";
import { iconStyles } from "../styles/iconStyles";
import { pointerOutside } from "./hover";

interface BackButtonProps {
  onClick: () => void;
  inline?: boolean;
  style?: JSX.CSSProperties;
}

export function BackButton({ onClick, inline = false, style }: BackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Back"
      aria-label="Back"
      style={{
        ...backButtonStyles.button,
        ...backButtonStyles.small,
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
      <BackIcon style={iconStyles.icon} />
    </button>
  );
}
