import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "preact/hooks";
import type { JSX } from "preact";
import { LAYOUT } from "../styles/layout";
import {
  clampToViewport,
  fitToViewport,
  samePosition,
  type PanelMetrics,
  type PanelPosition,
  type PanelViewport,
} from "../geometry";

const MOVE_STEP = 24;

export interface PanelViewSize {
  width: number;
  maxHeight: number;
}

export interface PanelPositionController {
  position: PanelPosition;
  basePosition: PanelPosition;
  setPosition: (next: PanelPosition) => void;
  isDragging: boolean;
  statusMessage: string;
  maxHeight: number;
  hostRef: (element: HTMLElement | null) => void;
  handleMouseDown: (e: JSX.TargetedMouseEvent<HTMLElement>) => void;
  handleMoveKeyDown: (e: JSX.TargetedKeyboardEvent<HTMLButtonElement>) => void;
}

function readViewport(): PanelViewport {
  return { width: window.innerWidth, height: window.innerHeight };
}

function computeMetrics(
  view: PanelViewSize,
  viewport: PanelViewport,
): PanelMetrics {
  return {
    width: Math.min(view.width, viewport.width - 2 * LAYOUT.edgeMargin),
    maxHeight: Math.max(
      LAYOUT.panelMinHeight,
      Math.min(view.maxHeight, viewport.height - 2 * LAYOUT.edgeMargin),
    ),
  };
}

function useHostMeasurement(): {
  measuredHeight: number | null;
  hostRef: (element: HTMLElement | null) => void;
} {
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);
  const observerRef = useRef<ResizeObserver | null>(null);

  const hostRef = useCallback((element: HTMLElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;

    if (!element || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;

      const next = entry.contentRect.height;
      setMeasuredHeight((current) =>
        current !== null && Math.abs(current - next) < 0.5 ? current : next,
      );
    });

    observer.observe(element);
    observerRef.current = observer;
  }, []);

  useEffect(
    () => () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
    },
    [],
  );

  return { measuredHeight, hostRef };
}

function resolveMoveDelta(key: string): PanelPosition | null {
  switch (key) {
    case "ArrowLeft":
      return { x: -MOVE_STEP, y: 0 };
    case "ArrowRight":
      return { x: MOVE_STEP, y: 0 };
    case "ArrowUp":
      return { x: 0, y: -MOVE_STEP };
    case "ArrowDown":
      return { x: 0, y: MOVE_STEP };
    default:
      return null;
  }
}

export function usePanelPosition(view: PanelViewSize): PanelPositionController {
  const [viewport, setViewport] = useState<PanelViewport>(readViewport);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [statusMessage, setStatusMessage] = useState("");

  const { measuredHeight, hostRef } = useHostMeasurement();

  const metrics = useMemo(
    () => computeMetrics(view, viewport),
    [view.width, view.maxHeight, viewport.width, viewport.height],
  );
  const height = measuredHeight ?? metrics.maxHeight;

  const [base, setBase] = useState<PanelPosition>(() => {
    const initialViewport = readViewport();
    const initialMetrics = computeMetrics(view, initialViewport);

    return clampToViewport(
      {
        x:
          initialViewport.width -
          LAYOUT.panelInitialOffset -
          LAYOUT.rightMargin,
        y: LAYOUT.edgeMargin,
      },
      initialMetrics,
      initialMetrics.maxHeight,
      initialViewport,
    );
  });

  const position = fitToViewport(base, metrics, measuredHeight, viewport);

  const applyClamped = useCallback(
    (candidate: PanelPosition) => {
      setBase((current) => {
        const next = clampToViewport(candidate, metrics, height, viewport);

        return samePosition(next, current) ? current : next;
      });
    },
    [metrics, height, viewport],
  );

  useEffect(() => {
    const handleResize = () => setViewport(readViewport());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleMouseDown = useCallback(
    (e: JSX.TargetedMouseEvent<HTMLElement>) => {
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    },
    [position],
  );

  const handleMouseMove = useCallback(
    (e: globalThis.MouseEvent) => {
      if (!isDragging) return;

      applyClamped({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    },
    [isDragging, dragOffset, applyClamped],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const movePanel = useCallback(
    (deltaX: number, deltaY: number) => {
      const next = clampToViewport(
        { x: base.x + deltaX, y: base.y + deltaY },
        metrics,
        height,
        viewport,
      );

      setBase((current) =>
        samePosition(next, current) ? current : next,
      );

      const fitted = fitToViewport(next, metrics, measuredHeight, viewport);
      setStatusMessage(
        `Panel moved to ${Math.round(fitted.x)}, ${Math.round(fitted.y)}.`,
      );
    },
    [base, metrics, height, viewport, measuredHeight],
  );

  const handleMoveKeyDown = useCallback(
    (e: JSX.TargetedKeyboardEvent<HTMLButtonElement>) => {
      const delta = resolveMoveDelta(e.key);
      if (!delta) return;

      movePanel(delta.x, delta.y);
      e.preventDefault();
    },
    [movePanel],
  );

  return {
    position,
    basePosition: base,
    setPosition: applyClamped,
    isDragging,
    statusMessage,
    maxHeight: metrics.maxHeight,
    hostRef,
    handleMouseDown,
    handleMoveKeyDown,
  };
}
