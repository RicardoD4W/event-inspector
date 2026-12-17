import { describe, it, expect } from "vitest";
import { getCssSelector } from "../../src/infrastructure/css-selector/CssSelector";

describe("getCssSelector", () => {
  it("returns a usable selector for a plain element", () => {
    const element = document.createElement("div");

    expect(getCssSelector(element)).toBe("div");
  });

  it("prefers the id when the element has one", () => {
    const element = document.createElement("div");
    element.id = "my-target";

    expect(getCssSelector(element)).toBe("#my-target");
  });

  it("never returns an empty string", () => {
    const plain = document.createElement("span");
    const withId = document.createElement("span");
    withId.id = "span-id";

    expect(getCssSelector(plain)).not.toBe("");
    expect(getCssSelector(withId)).not.toBe("");
  });
});
