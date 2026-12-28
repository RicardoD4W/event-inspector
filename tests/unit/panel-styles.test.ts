import { describe, expect, it } from "vitest";
import { settingsStyles } from "../../src/features/panel/styles/settingsStyles";
import { FOCUS_STYLE_TEXT } from "../../src/features/panel/styles/focus";

describe("panel styles", () => {
  it("does not suppress the focus ring on the settings search input", () => {
    expect("outline" in settingsStyles.searchInput).toBe(false);
  });

  it("gives the settings checkboxes a 24px hit area", () => {
    const group = settingsStyles.categoryCheckbox;
    const event = settingsStyles.eventCheckbox;

    expect(
      parseInt(group.width) + 2 * parseInt(group.padding),
    ).toBeGreaterThanOrEqual(24);
    expect(
      parseInt(group.height) + 2 * parseInt(group.padding),
    ).toBeGreaterThanOrEqual(24);
    expect(
      parseInt(event.width) + 2 * parseInt(event.padding),
    ).toBeGreaterThanOrEqual(24);
    expect(
      parseInt(event.height) + 2 * parseInt(event.padding),
    ).toBeGreaterThanOrEqual(24);
  });

  it("honours the reduced motion preference", () => {
    expect(FOCUS_STYLE_TEXT).toContain("prefers-reduced-motion");
  });
});
