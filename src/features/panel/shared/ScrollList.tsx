import type { ComponentChildren } from "preact";
import { scrollStyles } from "../styles/scrollStyles";
import { treeStyles } from "../styles/treeStyles";
import { useVirtualWindow } from "../hooks/useVirtualWindow";

interface ScrollListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ComponentChildren;
  emptyMessage?: string;
  maxHeight?: number;
  rowHeight?: number;
  overscan?: number;
}

const DEFAULT_OVERSCAN = 6;

export function ScrollList<T>({
  items,
  renderItem,
  emptyMessage = "No items",
  maxHeight = 300,
  rowHeight,
  overscan = DEFAULT_OVERSCAN,
}: ScrollListProps<T>) {
  const window = useVirtualWindow({
    itemCount: items.length,
    rowHeight,
    maxHeight,
    overscan,
  });

  if (!items.length) {
    return (
      <div style={treeStyles.treeEmptySpaced}>{emptyMessage}</div>
    );
  }

  const virtualized = rowHeight !== undefined;
  const visible = items.slice(window.firstIndex, window.lastIndex);

  return (
    <div
      style={{ ...scrollStyles.scrollList, maxHeight: `${maxHeight}px` }}
      className="event-inspector-scroll"
      role="list"
      onScroll={
        virtualized
          ? (event) => window.handleScroll(event.currentTarget.scrollTop)
          : undefined
      }
    >
      {virtualized && window.firstIndex > 0 && (
        <div aria-hidden="true" style={{ height: window.firstIndex * window.stride }} />
      )}
      {visible.map((item, index) => (
        <div
          key={window.firstIndex + index}
          role="listitem"
          ref={index === 0 ? window.measureRow : undefined}
        >
          {renderItem(item, window.firstIndex + index)}
        </div>
      ))}
      {virtualized && window.lastIndex < items.length && (
        <div
          aria-hidden="true"
          style={{ height: (items.length - window.lastIndex) * window.stride }}
        />
      )}
    </div>
  );
}
