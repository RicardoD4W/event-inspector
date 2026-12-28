import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { ChevronIcon } from "../icons/chevron.icon";
import { collapsibleStyles } from "../styles/collapsibleStyles";

export interface CollapsibleRowProps {
  id: string;
  expanded: boolean;
  onToggle: () => void;
  header: ReactNode;
  headerControls?: ReactNode;
  children?: ReactNode;
  rowStyle?: CSSProperties;
  headerStyle?: CSSProperties;
  contentStyle?: CSSProperties;
  onHeaderMouseEnter?: (e: MouseEvent<HTMLDivElement>) => void;
  onHeaderMouseLeave?: (e: MouseEvent<HTMLDivElement>) => void;
}

export function CollapsibleRow({
  id,
  expanded,
  onToggle,
  header,
  headerControls,
  children,
  rowStyle,
  headerStyle,
  contentStyle,
  onHeaderMouseEnter,
  onHeaderMouseLeave,
}: CollapsibleRowProps) {
  const contentId = `collapsible-${id}`;
  const hasContent =
    children !== null &&
    children !== undefined &&
    children !== false &&
    !(Array.isArray(children) && children.length === 0);

  return (
    <div style={rowStyle}>
      <div
        style={{ ...collapsibleStyles.header, ...headerStyle }}
        onMouseEnter={onHeaderMouseEnter}
        onMouseLeave={onHeaderMouseLeave}
      >
        {headerControls}
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={contentId}
          onClick={onToggle}
          style={collapsibleStyles.toggleButton}
        >
          <span style={collapsibleStyles.chevron}>
            <ChevronIcon style={collapsibleStyles.chevronIcon(expanded)} />
          </span>
          {header}
        </button>
      </div>
      <div
        id={contentId}
        style={{
          ...collapsibleStyles.content,
          ...contentStyle,
          ...(hasContent
            ? {}
            : { paddingTop: 0, paddingLeft: 0, paddingRight: 0 }),
          display: expanded ? "block" : "none",
        }}
      >
        {expanded ? children : null}
      </div>
    </div>
  );
}
