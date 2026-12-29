/**
 * Scroll anchor - Panel feature
 *
 * Owns the scroll position of a scrollable list and keeps the content still
 * when rows are prepended. While the user reads a row that is not at the
 * top, the incoming rows push the content down; the scroll offset moves by
 * the same amount, so the row the user is reading stays where it is. At the
 * top the list keeps its natural behaviour and every new row shows up at
 * the beginning.
 */

import { useCallback, useLayoutEffect, useRef, useState } from "preact/hooks";

interface ScrollAnchorOptions<T> {
  items: T[];
  stride: number;
}

export interface ScrollAnchor {
  viewTop: number;
  scrollRef: (element: HTMLDivElement | null) => void;
  handleScroll: (scrollTop: number) => void;
}

export function countPrepended<T>(previous: T[], next: T[]): number {
  if (previous.length === 0) return 0;

  const added = next.length - previous.length;
  if (added <= 0) return 0;

  return next[added] === previous[0] ? added : 0;
}

export function useScrollAnchor<T>({
  items,
  stride,
}: ScrollAnchorOptions<T>): ScrollAnchor {
  const [scrollTop, setScrollTop] = useState(0);
  const elementRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef<T[]>(items);

  const prepended = countPrepended(itemsRef.current, items);
  const viewTop = scrollTop > 0 ? scrollTop + prepended * stride : scrollTop;

  const handleScroll = useCallback((top: number) => setScrollTop(top), []);

  const scrollRef = useCallback((element: HTMLDivElement | null) => {
    elementRef.current = element;
  }, []);

  useLayoutEffect(() => {
    const previous = itemsRef.current;
    itemsRef.current = items;
    if (previous === items) return;

    const added = countPrepended(previous, items);
    const element = elementRef.current;
    if (!element || added <= 0 || stride <= 0) return;

    const current = element.scrollTop;
    if (current <= 0) return;

    const target = current + added * stride;
    element.scrollTop = target;
    setScrollTop(target);
  }, [items, stride]);

  return { viewTop, scrollRef, handleScroll };
}
