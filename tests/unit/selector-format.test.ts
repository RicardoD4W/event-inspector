import { describe, it, expect } from "vitest";
import {
  formatSelector,
  getCssSelector,
} from "../../src/infrastructure/css-selector/CssSelector";

describe("formatSelector", () => {
  it("prefers the id", () => {
    expect(
      formatSelector({ tag: "div", id: "main", classes: ["row"] }),
    ).toBe("#main");
  });

  it("falls back to data-testid", () => {
    expect(
      formatSelector({ tag: "div", classes: ["row"], dataTestid: "checkout" }),
    ).toBe('[data-testid="checkout"]');
  });

  it("prefers the id over the test attributes", () => {
    expect(
      formatSelector({ tag: "div", id: "main", dataTestid: "checkout" }),
    ).toBe("#main");
  });

  it("falls back to data-test", () => {
    expect(formatSelector({ tag: "div", dataTest: "cart" })).toBe(
      '[data-test="cart"]',
    );
  });

  it("keeps at most two classes", () => {
    expect(
      formatSelector({ tag: "div", classes: ["alpha", "beta", "gamma"] }),
    ).toBe("div.alpha.beta");
  });

  it("falls back to the tag name", () => {
    expect(formatSelector({ tag: "span" })).toBe("span");
    expect(formatSelector({ tag: "span", classes: [] })).toBe("span");
  });

  it("ignores the classes of the inspector itself", () => {
    expect(
      formatSelector({ tag: "div", classes: ["event-inspector-panel", "row"] }),
    ).toBe("div.row");
  });
});

describe("getCssSelector", () => {
  it("formats an element with the canonical rules", () => {
    const element = document.createElement("div");
    element.className = "alpha beta";

    expect(getCssSelector(element)).toBe("div.alpha.beta");
  });

  it("formats a data-testid element with the canonical rules", () => {
    const element = document.createElement("button");
    element.setAttribute("data-testid", "checkout");

    expect(getCssSelector(element)).toBe('[data-testid="checkout"]');
  });
});
