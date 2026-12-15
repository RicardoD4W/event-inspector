import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { buttonStyles, headerStyles, iconStyles } from "../styles/components";
import { THEME } from "../theme";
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
  onClose: () => void;
  ClearIcon: React.ComponentType<{ style?: CSSProperties }>;
  ExitIcon: React.ComponentType<{ style?: CSSProperties }>;
  ExpandIcon: React.ComponentType<{ style?: CSSProperties }>;
  ContractIcon: React.ComponentType<{ style?: CSSProperties }>;
  GearIcon: React.ComponentType<{ style?: CSSProperties }>;
}

function getTitle(view: View, minimized: boolean): string {
  if (view === "detail") return minimized ? "Event Detail 🔍 ⚡" : "Event Detail 🔍";
  if (view === "settings") return minimized ? "⚙ Settings ⚡" : "⚙ Settings";
  return minimized ? "Event Inspector ⚡" : "⚡ Event Inspector";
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
  onClose,
  ClearIcon,
  ExitIcon,
  ExpandIcon,
  ContractIcon,
  GearIcon,
}: HeaderProps) {
  const isDetail = view === "detail";
  const isList = view === "list";

  return (
    <div
      style={{
        ...headerStyles.header,
        cursor: isDragging ? "grabbing" : "grab",
      }}
      onMouseDown={onMouseDown}
    >
      <h3 style={headerStyles.title}>{getTitle(view, minimized)}</h3>
      <div style={headerStyles.actions}>
        {!isDetail && (
          <button style={buttonStyles.btn} onClick={onClear}>
            <ClearIcon style={iconStyles.icon} />
          </button>
        )}

        <button
          style={buttonStyles.btnToggle(!isPaused)}
          onClick={onTogglePause}
        >
          {isPaused ? "Off" : "On"}
        </button>

        <IconButton
          icon={
            minimized ? (
              <ExpandIcon style={iconStyles.iconSmall} />
            ) : (
              <ContractIcon style={iconStyles.iconSmall} />
            )
          }
          onClick={onToggleMinimize}
          title={minimized ? "Expand" : "Minimize"}
        />

        {isList && (
          <IconButton
            icon={<GearIcon style={iconStyles.iconSmall} />}
            onClick={onOpenSettings}
            title="Settings"
          />
        )}

        <button style={buttonStyles.btnClose} onClick={onClose}>
          <ExitIcon style={iconStyles.icon} />
        </button>
      </div>
    </div>
  );
}

function IconButton({
  icon,
  onClick,
  title,
}: {
  icon: ReactNode;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      style={buttonStyles.minimizeBtn}
      onClick={onClick}
      title={title}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.1)";
        e.currentTarget.style.boxShadow = `0 2px 8px ${THEME.shadow}`;
        e.currentTarget.style.background = THEME.border;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.background = THEME.bgLight;
      }}
    >
      {icon}
    </button>
  );
}
