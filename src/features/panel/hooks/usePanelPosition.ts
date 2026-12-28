import { useCallback, useEffect, useState } from "preact/hooks";
import type { JSX } from "preact";
import { LAYOUT } from "../styles/layout";

const MOVE_STEP = 24;

export interface PanelPosition {
  x: number;
  y: number;
}

function clampPosition(position: PanelPosition): PanelPosition {
  const maxX = window.innerWidth - LAYOUT.panelWidth - LAYOUT.rightMargin;
  const maxY = window.innerHeight - LAYOUT.panelMinHeight - LAYOUT.edgeMargin;

  return {
    x: Math.max(LAYOUT.edgeMargin, Math.min(maxX, position.x)),
    y: Math.max(LAYOUT.edgeMargin, Math.min(maxY, position.y)),
  };
}

export function usePanelPosition() {
  const [position, setPosition] = useState<PanelPosition>(() =>
    clampPosition({
      x: window.innerWidth - LAYOUT.panelInitialOffset - LAYOUT.rightMargin,
      y: LAYOUT.edgeMargin,
    }),
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [statusMessage, setStatusMessage] = useState("");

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

      const maxX = window.innerWidth - LAYOUT.panelWidth - LAYOUT.rightMargin;
      const maxY = window.innerHeight - LAYOUT.panelMinHeight - LAYOUT.edgeMargin;

      setPosition({
        x: Math.max(
          LAYOUT.edgeMargin,
          Math.min(maxX, e.clientX - dragOffset.x),
        ),
        y: Math.max(
          LAYOUT.edgeMargin,
          Math.min(maxY, e.clientY - dragOffset.y),
        ),
      });
    },
    [isDragging, dragOffset],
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
      const next = clampPosition({
        x: position.x + deltaX,
        y: position.y + deltaY,
      });

      setPosition(next);
      setStatusMessage(
        `Panel moved to ${Math.round(next.x)}, ${Math.round(next.y)}.`,
      );
    },
    [position],
  );

  const handleMoveKeyDown = useCallback(
    (e: JSX.TargetedKeyboardEvent<HTMLButtonElement>) => {
      switch (e.key) {
        case "ArrowLeft":
          movePanel(-MOVE_STEP, 0);
          break;
        case "ArrowRight":
          movePanel(MOVE_STEP, 0);
          break;
        case "ArrowUp":
          movePanel(0, -MOVE_STEP);
          break;
        case "ArrowDown":
          movePanel(0, MOVE_STEP);
          break;
        default:
          return;
      }

      e.preventDefault();
    },
    [movePanel],
  );

  useEffect(() => {
    const handleResize = () => {
      setPosition((current) => clampPosition(current));
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return {
    position,
    setPosition,
    isDragging,
    statusMessage,
    handleMouseDown,
    handleMoveKeyDown,
  };
}
