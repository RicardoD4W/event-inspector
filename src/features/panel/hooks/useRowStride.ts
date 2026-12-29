/**
 * Row stride - Panel feature
 *
 * Measures the real height of a rendered row so the virtual window can
 * calculate which rows fit on screen. The configured row height is the
 * starting estimate; the measurement corrects it on the fly.
 */

import { useCallback, useRef, useState } from "preact/hooks";

interface RowStrideOptions {
  rowHeight?: number;
}

export interface RowStride {
  stride: number;
  measureRow: (element: HTMLDivElement | null) => void;
}

export function useRowStride({ rowHeight }: RowStrideOptions): RowStride {
  const [measuredRowHeight, setMeasuredRowHeight] = useState(0);
  const measuredRef = useRef(0);
  const marginRef = useRef<number | null>(null);

  const measureRow = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element || rowHeight === undefined) return;

      const height = element.offsetHeight;
      if (height <= 0) return;

      if (marginRef.current === null) {
        marginRef.current =
          parseFloat(window.getComputedStyle(element).marginBottom) || 0;
      }

      const measured = height + marginRef.current;

      if (Math.abs(measured - measuredRef.current) <= 1) return;

      measuredRef.current = measured;
      marginRef.current = null;
      setMeasuredRowHeight(measured);
    },
    [rowHeight],
  );

  const stride = measuredRowHeight > 0 ? measuredRowHeight : (rowHeight ?? 0);

  return { stride, measureRow };
}
