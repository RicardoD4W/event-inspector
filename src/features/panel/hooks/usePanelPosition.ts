import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "preact/hooks";
import type { JSX } from "preact";
import { LAYOUT } from "../styles/layout";

const MOVE_STEP = 24;

export interface PanelPosition {
  x: number;
  y: number;
}

export interface PanelViewSize {
  width: number;
  maxHeight: number;
}

export interface PanelPositionController {
  position: PanelPosition;
  setPosition: (next: PanelPosition) => void;
  isDragging: boolean;
  statusMessage: string;
  maxHeight: number;
  hostRef: (element: HTMLElement | null) => void;
  handleMouseDown: (e: JSX.TargetedMouseEvent<HTMLElement>) => void;
  handleMoveKeyDown: (e: JSX.TargetedKeyboardEvent<HTMLButtonElement>) => void;
}

interface PanelViewport {
  width: number;
  height: number;
}

interface PanelMetrics {
  width: number;
  maxHeight: number;
}

interface PanelPlacement {
  position: PanelPosition;
  height: number;
}

interface PanelPositionState {
  position: PanelPosition;
  viewKey: string;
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

function clampTo(
  position: PanelPosition,
  metrics: PanelMetrics,
  height: number,
  viewport: PanelViewport,
): PanelPosition {
  const maxX = viewport.width - metrics.width - LAYOUT.rightMargin;
  const maxY = viewport.height - height - LAYOUT.edgeMargin;

  return {
    x: Math.max(LAYOUT.edgeMargin, Math.min(maxX, position.x)),
    y: Math.max(LAYOUT.edgeMargin, Math.min(maxY, position.y)),
  };
}

function samePosition(a: PanelPosition, b: PanelPosition): boolean {
  return a.x === b.x && a.y === b.y;
}

function viewKeyOf(view: PanelViewSize): string {
  return `${view.width}x${view.maxHeight}`;
}

function useHostMeasurement(
  renderedKeyRef: { current: string },
  heightsRef: { current: Map<string, number> },
): {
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
      heightsRef.current.set(renderedKeyRef.current, next);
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

  const viewKey = viewKeyOf(view);

  const renderedKeyRef = useRef(viewKey);
  const heightsRef = useRef(new Map<string, number>());
  const placementsRef = useRef(new Map<string, PanelPlacement>());

  const { measuredHeight, hostRef } = useHostMeasurement(
    renderedKeyRef,
    heightsRef,
  );

  const metrics = useMemo(
    () => computeMetrics(view, viewport),
    [view.width, view.maxHeight, viewport.width, viewport.height],
  );
  const height = measuredHeight ?? metrics.maxHeight;

  const [state, setState] = useState<PanelPositionState>(() => {
    const initialViewport = readViewport();
    const initialMetrics = computeMetrics(view, initialViewport);

    return {
      position: clampTo(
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
      ),
      viewKey: viewKeyOf(view),
    };
  });

  const position = state.position;

  useLayoutEffect(() => {
    renderedKeyRef.current = viewKey;
  }, [viewKey]);

  useLayoutEffect(() => {
    setState((current) => {
      if (current.viewKey === viewKey) {
        const next = clampTo(current.position, metrics, height, viewport);

        return samePosition(next, current.position)
          ? current
          : { ...current, position: next };
      }

      placementsRef.current.set(current.viewKey, {
        position: current.position,
        height: heightsRef.current.get(current.viewKey) ?? height,
      });

      const remembered = placementsRef.current.get(viewKey);
      const candidate = remembered ? remembered.position : current.position;
      const targetHeight = remembered
        ? remembered.height
        : metrics.maxHeight;
      const next = clampTo(candidate, metrics, targetHeight, viewport);

      return { position: next, viewKey };
    });
  }, [metrics, height, viewport, viewKey]);

  const applyClamped = useCallback(
    (candidate: PanelPosition) => {
      setState((current) => {
        const next = clampTo(candidate, metrics, height, viewport);

        return samePosition(next, current.position)
          ? current
          : { ...current, position: next };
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
      if ((e.target as HTMLElement).closest("button")) return;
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
      const next = clampTo(
        { x: position.x + deltaX, y: position.y + deltaY },
        metrics,
        height,
        viewport,
      );

      setState((current) =>
        samePosition(next, current.position)
          ? current
          : { ...current, position: next },
      );
      setStatusMessage(
        `Panel moved to ${Math.round(next.x)}, ${Math.round(next.y)}.`,
      );
    },
    [position, metrics, height, viewport],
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
    setPosition: applyClamped,
    isDragging,
    statusMessage,
    maxHeight: metrics.maxHeight,
    hostRef,
    handleMouseDown,
    handleMoveKeyDown,
  };
}
