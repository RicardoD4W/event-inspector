import { describe, expect, it } from "vitest";
import { settingsStyles } from "../../src/presentation/ui/styles/components";

describe("panel styles", () => {
  it("does not suppress the focus ring on the settings search input", () => {
    expect("outline" in settingsStyles.searchInput).toBe(false);
  });
});
