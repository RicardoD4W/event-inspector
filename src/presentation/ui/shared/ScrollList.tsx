import type { ReactNode } from "react";
import { scrollStyles, treeStyles } from "../styles/components";

interface ScrollListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  emptyMessage?: string;
  maxHeight?: number;
}

export function ScrollList<T>({
  items,
  renderItem,
  emptyMessage = "No items",
  maxHeight = 300,
}: ScrollListProps<T>) {
  if (!items.length) {
    return (
      <div style={treeStyles.treeEmptySpaced}>{emptyMessage}</div>
    );
  }

  return (
    <div
      style={{ ...scrollStyles.scrollList, maxHeight: `${maxHeight}px` }}
      className="event-inspector-scroll"
    >
      {items.map((item, index) => (
        <div key={index}>{renderItem(item, index)}</div>
      ))}
    </div>
  );
}
