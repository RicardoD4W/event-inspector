import { describe, expect, it } from "vitest";
import {
  clampToViewport,
  fitToViewport,
  type PanelMetrics,
  type PanelPosition,
  type PanelViewport,
} from "../../src/features/panel/geometry";

const viewport: PanelViewport = { width: 1280, height: 800 };

const listMetrics: PanelMetrics = { width: 400, maxHeight: 600 };
const detailMetrics: PanelMetrics = { width: 440, maxHeight: 620 };

describe("fitToViewport", () => {
  it("keeps the position when the growing panel still fits", () => {
    const base: PanelPosition = { x: 542, y: 212 };

    const fitted = fitToViewport(base, detailMetrics, 500, viewport);

    expect(fitted).toEqual(base);
  });

  it("keeps the position when the panel grows in height and still fits", () => {
    const base: PanelPosition = { x: 542, y: 212 };

    const fitted = fitToViewport(base, listMetrics, 560, viewport);

    expect(fitted).toEqual(base);
  });

  it("shifts the panel left only by the overflow at the right edge", () => {
    const base: PanelPosition = { x: 850, y: 20 };

    const fitted = fitToViewport(base, detailMetrics, 500, viewport);

    expect(fitted.x).toBe(810);
    expect(fitted.y).toBe(20);
  });

  it("shifts the panel up only by the overflow at the bottom edge", () => {
    const base: PanelPosition = { x: 542, y: 400 };

    const fitted = fitToViewport(base, detailMetrics, 500, viewport);

    expect(fitted.x).toBe(542);
    expect(fitted.y).toBe(280);
  });

  it("does not move the panel while its height is unknown", () => {
    const base: PanelPosition = { x: 542, y: 400 };

    const fitted = fitToViewport(base, detailMetrics, null, viewport);

    expect(fitted).toEqual(base);
  });

  it("never moves the panel outside the viewport", () => {
    const base: PanelPosition = { x: 1270, y: 790 };

    const fitted = fitToViewport(base, detailMetrics, 620, viewport);

    expect(fitted.x).toBeGreaterThanOrEqual(0);
    expect(fitted.y).toBeGreaterThanOrEqual(0);
    expect(fitted.x + detailMetrics.width).toBeLessThanOrEqual(viewport.width);
    expect(fitted.y + 620).toBeLessThanOrEqual(viewport.height);
  });
});

describe("clampToViewport", () => {
  it("keeps a dragged panel inside the viewport", () => {
    const dragged: PanelPosition = { x: 1400, y: 900 };

    const clamped = clampToViewport(dragged, listMetrics, 600, viewport);

    expect(clamped.x).toBe(850);
    expect(clamped.y).toBe(180);
  });

  it("keeps the panel away from the viewport edges", () => {
    const dragged: PanelPosition = { x: -50, y: -80 };

    const clamped = clampToViewport(dragged, listMetrics, 600, viewport);

    expect(clamped.x).toBe(20);
    expect(clamped.y).toBe(20);
  });
});
