import type { ComponentChildren } from "preact";
import { scrollStyles } from "../styles/scrollStyles";
import { treeStyles } from "../styles/treeStyles";
import { useRowStride } from "../hooks/useRowStride";
import { useScrollAnchor } from "../hooks/useScrollAnchor";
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
  const { stride, measureRow } = useRowStride({ rowHeight });
  const { viewTop, scrollRef, handleScroll } = useScrollAnchor({ items, stride });
  const { firstIndex, lastIndex } = useVirtualWindow({
    itemCount: items.length,
    viewTop,
    stride,
    maxHeight,
    overscan,
  });

  if (!items.length) {
    return (
      <div style={treeStyles.treeEmptySpaced}>{emptyMessage}</div>
    );
  }

  const virtualized = rowHeight !== undefined;
  const visible = items.slice(firstIndex, lastIndex);

  return (
    <div
      style={{ ...scrollStyles.scrollList, maxHeight: `${maxHeight}px` }}
      className="event-inspector-scroll"
      role="list"
      ref={scrollRef}
      onScroll={
        virtualized
          ? (event) => handleScroll(event.currentTarget.scrollTop)
          : undefined
      }
    >
      {virtualized && firstIndex > 0 && (
        <div aria-hidden="true" style={{ height: firstIndex * stride }} />
      )}
      {visible.map((item, index) => (
        <div
          key={firstIndex + index}
          role="listitem"
          ref={index === 0 ? measureRow : undefined}
        >
          {renderItem(item, firstIndex + index)}
        </div>
      ))}
      {virtualized && lastIndex < items.length && (
        <div
          aria-hidden="true"
          style={{ height: (items.length - lastIndex) * stride }}
        />
      )}
    </div>
  );
}
