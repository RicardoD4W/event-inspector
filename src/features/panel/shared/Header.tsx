import { useState } from "preact/hooks";
import type { ComponentChildren, JSX } from "preact";
import { ClearIcon } from "../icons/clear.icon";
import { ExitIcon } from "../icons/exit.icon";
import { ExpandIcon } from "../icons/expand.icon";
import { ContractIcon } from "../icons/contract.icon";
import { GearIcon } from "../icons/gear.icon";
import { HomeIcon } from "../icons/home.icon";
import { buttonStyles } from "../styles/buttonStyles";
import { actionStyles, headerStyles } from "../styles/headerStyles";
import { iconStyles } from "../styles/iconStyles";
import { pointerOutside } from "./hover";
import type { View } from "../hooks/useNavigation";

export interface HeaderProps {
  view: View;
  minimized: boolean;
  isPaused: boolean;
  isDragging?: boolean;
  onMouseDown?: (e: JSX.TargetedMouseEvent<HTMLElement>) => void;
  onMoveKeyDown?: (e: JSX.TargetedKeyboardEvent<HTMLButtonElement>) => void;
  onClear: () => void;
  onTogglePause: () => void;
  onToggleMinimize: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
  onClose: () => void;
}

function getTitle(view: View): string {
  if (view === "detail") return "Event Detail";
  if (view === "settings") return "Settings";
  return "Event Inspector";
}

type FeedbackVariant = "icon" | "close" | "toggle";

interface ActionButtonProps {
  style: JSX.CSSProperties;
  variant: FeedbackVariant;
  icon?: ComponentChildren;
  label?: string;
  title?: string;
  isPressed?: boolean;
  onClick: () => void;
}

function feedbackStyles(
  variant: FeedbackVariant,
  hovered: boolean,
  pressed: boolean,
): JSX.CSSProperties {
  const tokens = actionStyles[variant];

  if (pressed) {
    return {
      transform: tokens.activeTransform,
      filter: tokens.activeFilter,
      boxShadow: "none",
    };
  }

  if (hovered) {
    return {
      transform: tokens.hoverTransform,
      filter: tokens.hoverFilter,
      boxShadow: tokens.hoverShadow,
    };
  }

  return { transform: "scale(1)", filter: "none", boxShadow: "none" };
}

function ActionButton({
  style,
  variant,
  icon,
  label,
  title,
  isPressed,
  onClick,
}: ActionButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <button
      type="button"
      style={{
        ...style,
        ...feedbackStyles(variant, hovered, pressed),
        transition: actionStyles.transition,
      }}
      onClick={onClick}
      title={title}
      aria-label={title ?? label}
      aria-pressed={isPressed}
      onMouseOver={(e) => {
        if (pointerOutside(e.currentTarget, e.relatedTarget)) {
          setHovered(true);
        }
      }}
      onMouseOut={(e) => {
        if (pointerOutside(e.currentTarget, e.relatedTarget)) {
          setHovered(false);
          setPressed(false);
        }
      }}
      onFocus={() => setHovered(true)}
      onBlur={() => {
        setHovered(false);
        setPressed(false);
      }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
    >
      {icon}
      {label}
    </button>
  );
}

export function Header({
  view,
  minimized,
  isPaused,
  isDragging = false,
  onMouseDown,
  onMoveKeyDown,
  onClear,
  onTogglePause,
  onToggleMinimize,
  onOpenSettings,
  onGoHome,
  onClose,
}: HeaderProps) {
  const isDetail = view === "detail";
  const isList = view === "list";
  const isSettings = view === "settings";
  const title = getTitle(view);

  return (
    <div
      role="presentation"
      style={{
        ...headerStyles.header,
        borderBottom: minimized ? "none" : headerStyles.header.borderBottom,
      }}
    >
      <h3 style={headerStyles.title}>
        <button
          type="button"
          style={{
            ...headerStyles.titleButton,
            cursor: isDragging ? "grabbing" : "grab",
          }}
          onMouseDown={onMouseDown}
          onKeyDown={onMoveKeyDown}
          aria-label={`${title} panel header. Drag to move the panel, or use the arrow keys.`}
        >
          {title}
        </button>
      </h3>
      <div style={headerStyles.actions}>
        {!isDetail && (
          <ActionButton
            style={buttonStyles.btn}
            variant="icon"
            icon={<ClearIcon style={iconStyles.icon} />}
            title="Clear events"
            onClick={onClear}
          />
        )}

        <ActionButton
          style={buttonStyles.btnToggle(!isPaused)}
          variant="toggle"
          label={isPaused ? "Off" : "On"}
          isPressed={!isPaused}
          onClick={onTogglePause}
        />

        <ActionButton
          style={buttonStyles.minimizeBtn}
          variant="icon"
          icon={
            minimized ? (
              <ExpandIcon style={iconStyles.icon} />
            ) : (
              <ContractIcon style={iconStyles.icon} />
            )
          }
          title={minimized ? "Expand" : "Minimize"}
          onClick={onToggleMinimize}
        />

        {isList && (
          <ActionButton
            style={buttonStyles.minimizeBtn}
            variant="icon"
            icon={<GearIcon style={iconStyles.icon} />}
            title="Settings"
            onClick={onOpenSettings}
          />
        )}

        {isSettings && (
          <ActionButton
            style={buttonStyles.minimizeBtn}
            variant="icon"
            icon={<HomeIcon style={iconStyles.icon} />}
            title="Back to events"
            onClick={onGoHome}
          />
        )}

        <ActionButton
          style={buttonStyles.btnClose}
          variant="close"
          icon={<ExitIcon style={iconStyles.icon} />}
          title="Close"
          onClick={onClose}
        />
      </div>
    </div>
  );
}
