import { describe, expect, it } from "vitest";
import { THEME } from "../../src/presentation/ui/theme";

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);

  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const TEXT_MINIMUM = 4.5;
const UI_MINIMUM = 3;

describe("theme contrast", () => {
  const textPairs: [string, string][] = [
    [THEME.fg, THEME.bg],
    [THEME.fgMuted, THEME.bg],
    [THEME.fgMuted, THEME.bgLight],
    [THEME.fgDim, THEME.bg],
    [THEME.fgDim, THEME.bgLight],
    [THEME.fgDim, THEME.bgDark],
    [THEME.accent, THEME.bg],
    [THEME.accent, THEME.bgDark],
    [THEME.accentOrangeSoft, THEME.bg],
    [THEME.accentOrangeSoft, THEME.bgLight],
    [THEME.accentGreen, THEME.bgLight],
    [THEME.bgDark, THEME.accentGreen],
    [THEME.bgDark, THEME.accentBlue],
    [THEME.bgDark, THEME.accentOrange],
    [THEME.fg, THEME.accentRed],
  ];

  it.each(textPairs)(
    "keeps %s on %s above the 4.5:1 text contrast",
    (foreground, background) => {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(
        TEXT_MINIMUM,
      );
    },
  );

  it.each([
    [THEME.border, THEME.bgDark],
    [THEME.borderLight, THEME.bg],
    [THEME.borderLight, THEME.bgDark],
  ])(
    "keeps the %s border on %s above the 3:1 non-text contrast",
    (foreground, background) => {
      expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(
        UI_MINIMUM,
      );
    },
  );
});
