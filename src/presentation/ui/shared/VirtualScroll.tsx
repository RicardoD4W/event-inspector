import { useCallback } from "react";
import { scrollStyles, treeStyles } from "../styles/components";

interface VirtualScrollProps<T> {
  items: T[];
  itemHeight: number;
  maxHeight?: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  emptyMessage?: string;
}

export function VirtualScroll<T>({
  items,
  itemHeight,
  maxHeight = 300,
  renderItem,
  emptyMessage = "No items",
}: VirtualScrollProps<T>) {
  const containerRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) {
        node.style.overflowY = "auto";
        node.style.maxHeight = `${maxHeight}px`;
      }
    },
    [maxHeight],
  );

  if (!items.length) {
    return (
      <div style={{ ...treeStyles.treeEmpty, padding: "12px" }}>{emptyMessage}</div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={scrollStyles.virtualScrollContainer}
      className="event-inspector-scroll"
    >
      <div style={{ height: items.length * itemHeight, position: "relative" }}>
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: i * itemHeight,
              left: 0,
              right: 0,
              height: itemHeight,
            }}
          >
            {renderItem(item, i)}
          </div>
        ))}
      </div>
    </div>
  );
}
