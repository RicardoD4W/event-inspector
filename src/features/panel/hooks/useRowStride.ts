/**
 * Row stride - Panel feature
 *
 * Measures the real height of a rendered row so the virtual window can
 * calculate which rows fit on screen. The configured row height is the
 * starting estimate; the measurement corrects it on the fly.
 */

import { useCallback, useState } from "preact/hooks";

interface RowStrideOptions {
  rowHeight?: number;
}

export interface RowStride {
  stride: number;
  measureRow: (element: HTMLDivElement | null) => void;
}

export function useRowStride({ rowHeight }: RowStrideOptions): RowStride {
  const [measuredRowHeight, setMeasuredRowHeight] = useState(0);

  const measureRow = useCallback(
    (element: HTMLDivElement | null) => {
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

  const stride = measuredRowHeight > 0 ? measuredRowHeight : (rowHeight ?? 0);

  return { stride, measureRow };
}
