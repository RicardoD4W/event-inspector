import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { ChevronIcon } from "../../../icons/chevron.icon";
import { collapsibleStyles } from "../styles/components";

export interface CollapsibleRowProps {
  id: string;
  expanded: boolean;
  onToggle: () => void;
  header: ReactNode;
  children?: ReactNode;
  rowStyle?: CSSProperties;
  headerStyle?: CSSProperties;
  contentStyle?: CSSProperties;
  onHeaderMouseEnter?: (e: MouseEvent<HTMLDivElement>) => void;
  onHeaderMouseLeave?: (e: MouseEvent<HTMLDivElement>) => void;
}

/**
 * Disclosure row: a clickable header with a chevron that shows or hides its
 * content. The whole header toggles; the chevron is a real button exposing
 * aria-expanded and aria-controls.
 */
export function CollapsibleRow({
  id,
  expanded,
  onToggle,
  header,
  children,
  rowStyle,
  headerStyle,
  contentStyle,
  onHeaderMouseEnter,
  onHeaderMouseLeave,
}: CollapsibleRowProps) {
  const contentId = `collapsible-${id}`;

  return (
    <div style={rowStyle}>
      <div
        style={{ ...collapsibleStyles.header, ...headerStyle }}
        onClick={onToggle}
        onMouseEnter={onHeaderMouseEnter}
        onMouseLeave={onHeaderMouseLeave}
      >
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          style={collapsibleStyles.chevronButton}
        >
          <ChevronIcon
            style={{
              transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 150ms ease",
            }}
          />
        </button>
        {header}
      </div>
      <div
        id={contentId}
        style={{
          ...collapsibleStyles.content,
          ...contentStyle,
          display: expanded ? "block" : "none",
        }}
      >
        {expanded ? children : null}
      </div>
    </div>
  );
}
