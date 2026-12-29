/**
 * Virtual window - Panel feature
 *
 * Computes which rows of a list are visible so the panel renders only the
 * rows on screen. The scroll position comes from the scroll anchor, which
 * keeps it still while new rows are prepended.
 */

import { useMemo } from "preact/hooks";

interface VirtualWindowOptions {
  itemCount: number;
  viewTop: number;
  stride: number;
  maxHeight: number;
  overscan: number;
}

export interface VirtualWindow {
  firstIndex: number;
  lastIndex: number;
}

export function useVirtualWindow({
  itemCount,
  viewTop,
  stride,
  maxHeight,
  overscan,
}: VirtualWindowOptions): VirtualWindow {
  return useMemo(() => {
    if (stride <= 0 || itemCount === 0) {
      return { firstIndex: 0, lastIndex: itemCount };
    }

    const visibleRows = Math.ceil(maxHeight / stride) + 1;
    const firstIndex = Math.max(
      0,
      Math.floor(viewTop / stride) - overscan,
    );
    const lastIndex = Math.min(
      itemCount,
      firstIndex + visibleRows + overscan * 2,
    );

    return { firstIndex, lastIndex };
  }, [itemCount, viewTop, stride, maxHeight, overscan]);
}
