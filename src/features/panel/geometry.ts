import { LAYOUT } from "./styles/layout";

export interface PanelPosition {
  x: number;
  y: number;
}

export interface PanelViewport {
  width: number;
  height: number;
}

export interface PanelMetrics {
  width: number;
  maxHeight: number;
}

export function clampToViewport(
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

export function fitToViewport(
  base: PanelPosition,
  metrics: PanelMetrics,
  height: number | null,
  viewport: PanelViewport,
): PanelPosition {
  const maxX = viewport.width - metrics.width - LAYOUT.rightMargin;
  const maxY =
    height === null
      ? null
      : viewport.height - height - LAYOUT.edgeMargin;

  return {
    x: base.x > maxX ? Math.max(LAYOUT.edgeMargin, maxX) : base.x,
    y:
      maxY === null || base.y <= maxY
        ? base.y
        : Math.max(LAYOUT.edgeMargin, maxY),
  };
}

export function samePosition(
  a: PanelPosition,
  b: PanelPosition,
): boolean {
  return a.x === b.x && a.y === b.y;
}
