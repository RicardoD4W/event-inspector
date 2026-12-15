import { useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { actionStyles, buttonStyles, headerStyles, iconStyles } from "../styles/components";
import type { View } from "../hooks/useNavigation";

export interface HeaderProps {
  view: View;
  minimized: boolean;
  isPaused: boolean;
  isDragging?: boolean;
  onMouseDown?: (e: MouseEvent) => void;
  onClear: () => void;
  onTogglePause: () => void;
  onToggleMinimize: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
  onClose: () => void;
  ClearIcon: React.ComponentType<{ style?: CSSProperties }>;
  ExitIcon: React.ComponentType<{ style?: CSSProperties }>;
  ExpandIcon: React.ComponentType<{ style?: CSSProperties }>;
  ContractIcon: React.ComponentType<{ style?: CSSProperties }>;
  GearIcon: React.ComponentType<{ style?: CSSProperties }>;
  HomeIcon: React.ComponentType<{ style?: CSSProperties }>;
}

function getTitle(view: View): string {
  if (view === "detail") return "Event Detail";
  if (view === "settings") return "Settings";
  return "Event Inspector";
}

type FeedbackVariant = "icon" | "close" | "toggle";

interface ActionButtonProps {
  style: CSSProperties;
  variant: FeedbackVariant;
  icon?: ReactNode;
  label?: string;
  title?: string;
  onClick: () => void;
}

function ActionButton({
  style,
  variant,
  icon,
  label,
  title,
  onClick,
}: ActionButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const tokens = actionStyles[variant];
  const feedback: CSSProperties = pressed
    ? {
        transform: tokens.activeTransform,
        filter: tokens.activeFilter,
        boxShadow: "none",
      }
    : hovered
      ? {
          transform: tokens.hoverTransform,
          filter: tokens.hoverFilter,
          boxShadow: tokens.hoverShadow,
        }
      : { transform: "scale(1)", filter: "none", boxShadow: "none" };

  return (
    <button
      style={{ ...style, ...feedback, transition: actionStyles.transition }}
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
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
  onClear,
  onTogglePause,
  onToggleMinimize,
  onOpenSettings,
  onGoHome,
  onClose,
  ClearIcon,
  ExitIcon,
  ExpandIcon,
  ContractIcon,
  GearIcon,
  HomeIcon,
}: HeaderProps) {
  const isDetail = view === "detail";
  const isList = view === "list";
  const isSettings = view === "settings";

  return (
    <div
      style={{
        ...headerStyles.header,
        cursor: isDragging ? "grabbing" : "grab",
        borderBottom: minimized ? "none" : headerStyles.header.borderBottom,
      }}
      onMouseDown={onMouseDown}
    >
      <h3 style={headerStyles.title}>{getTitle(view)}</h3>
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
          onClick={onTogglePause}
        />

        <ActionButton
          style={buttonStyles.minimizeBtn}
          variant="icon"
          icon={
            minimized ? (
              <ExpandIcon style={iconStyles.iconSmall} />
            ) : (
              <ContractIcon style={iconStyles.iconSmall} />
            )
          }
          title={minimized ? "Expand" : "Minimize"}
          onClick={onToggleMinimize}
        />

        {isList && (
          <ActionButton
            style={buttonStyles.minimizeBtn}
            variant="icon"
            icon={<GearIcon style={iconStyles.iconSmall} />}
            title="Settings"
            onClick={onOpenSettings}
          />
        )}

        {isSettings && (
          <ActionButton
            style={buttonStyles.minimizeBtn}
            variant="icon"
            icon={<HomeIcon style={iconStyles.iconSmall} />}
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
