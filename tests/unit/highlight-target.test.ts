import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../src/features/configuration/ConfigStore", () => ({
  getHighlightColor: vi.fn(() => "#123456"),
}));

import { highlightTarget } from "../../src/features/panel/shared/highlightTarget";

function createVisibleElement(): HTMLElement {
  const element = document.createElement("div");
  document.body.appendChild(element);
  element.scrollIntoView = () => {};
  element.getBoundingClientRect = () =>
    ({
      width: 120,
      height: 40,
      top: 10,
      left: 20,
      right: 140,
      bottom: 50,
      x: 20,
      y: 10,
      toJSON: () => ({}),
    }) as DOMRect;
  return element;
}

describe("highlightTarget", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", () => 0);
    document.body.innerHTML = "";
  });

  it("highlights the target with the configured highlight color", () => {
    highlightTarget(createVisibleElement());

    const ripple = Array.from(document.body.querySelectorAll("div")).find(
      (node) => node.style.borderRadius === "6px",
    );

    expect(ripple).toBeTruthy();
    expect(ripple?.style.borderColor).toBe("rgb(18, 52, 86)");
    expect(ripple?.style.borderWidth).toBe("3px");
  });

  it("does nothing when the target is not connected", () => {
    const element = document.createElement("div");

    highlightTarget(element);

    expect(document.body.querySelectorAll("div")).toHaveLength(0);
  });
});
