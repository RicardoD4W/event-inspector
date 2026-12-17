import { describe, it, expect } from "vitest";
import {
  HIGHLIGHT_INSET,
  START_SCALE,
  insetRect,
  scaleBox,
} from "../../src/presentation/ui/shared/highlightGeometry";

const rect = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  width,
  height,
});

const center = (box: { left: number; top: number; width: number; height: number }) => ({
  x: box.left + box.width / 2,
  y: box.top + box.height / 2,
});

describe("insetRect", () => {
  it("shrinks the rect by the inset on every side", () => {
    expect(insetRect(rect(100, 200, 400, 300))).toEqual({
      left: 100 + HIGHLIGHT_INSET,
      top: 200 + HIGHLIGHT_INSET,
      width: 400 - HIGHLIGHT_INSET * 2,
      height: 300 - HIGHLIGHT_INSET * 2,
    });
  });

  it("keeps a positive size for a small element", () => {
    const box = insetRect(rect(0, 0, 10, 10));

    expect(box.width).toBeGreaterThan(0);
    expect(box.height).toBeGreaterThan(0);
  });

  it("caps the inset at a quarter of the smallest side", () => {
    expect(insetRect(rect(0, 0, 10, 10))).toEqual({
      left: 2.5,
      top: 2.5,
      width: 5,
      height: 5,
    });
  });
});

describe("scaleBox", () => {
  it("returns a bigger box at scale 1.15", () => {
    const box = insetRect(rect(100, 200, 400, 300));
    const scaled = scaleBox(box, START_SCALE);

    expect(scaled.width).toBeGreaterThan(box.width);
    expect(scaled.height).toBeGreaterThan(box.height);
  });

  it("keeps the same center at scale 1.15", () => {
    const box = insetRect(rect(100, 200, 400, 300));
    const scaled = scaleBox(box, START_SCALE);

    expect(center(scaled)).toEqual(center(box));
  });

  it("returns the same box at scale 1", () => {
    const box = insetRect(rect(100, 200, 400, 300));

    expect(scaleBox(box, 1)).toEqual(box);
  });
});
