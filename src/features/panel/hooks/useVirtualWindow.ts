/**
 * Virtual window - Panel feature
 *
 * Computes which rows of a list are visible so the panel renders only the
 * rows on screen. The row height is measured from the first rendered row,
 * so the estimate that starts the calculation gets corrected on the fly.
 */

import { useCallback, useRef, useState } from "preact/hooks";

interface VirtualWindowOptions {
  itemCount: number;
  rowHeight?: number;
  maxHeight: number;
  overscan: number;
}

export interface VirtualWindow {
  firstIndex: number;
  lastIndex: number;
  stride: number;
  measureRow: (element: HTMLDivElement | null) => void;
  handleScroll: (scrollTop: number) => void;
}

export function useVirtualWindow({
  itemCount,
  rowHeight,
  maxHeight,
  overscan,
}: VirtualWindowOptions): VirtualWindow {
  const [scrollTop, setScrollTop] = useState(0);
  const [measuredRowHeight, setMeasuredRowHeight] = useState(0);
  const rowRef = useRef<HTMLDivElement | null>(null);

  const virtualized = rowHeight !== undefined && itemCount > 0;
  const stride = measuredRowHeight > 0 ? measuredRowHeight : (rowHeight ?? 0);

  const measureRow = useCallback(
    (element: HTMLDivElement | null) => {
      rowRef.current = element;
      if (!element || rowHeight === undefined) return;

      const height = element.offsetHeight;
      if (height <= 0) return;

      const margin = parseFloat(window.getComputedStyle(element).marginBottom) || 0;
      const measured = height + margin;

      setMeasuredRowHeight((previous) =>
        Math.abs(measured - previous) > 1 ? measured : previous,
      );
    },
    [rowHeight],
  );

  const handleScroll = useCallback((top: number) => setScrollTop(top), []);

  const visibleRows = Math.ceil(maxHeight / stride) + 1;
  const firstIndex = virtualized
    ? Math.max(0, Math.floor(scrollTop / stride) - overscan)
    : 0;
  const lastIndex = virtualized
    ? Math.min(itemCount, firstIndex + visibleRows + overscan * 2)
    : itemCount;

  return {
    firstIndex,
    lastIndex,
    stride,
    measureRow,
    handleScroll,
  };
}
