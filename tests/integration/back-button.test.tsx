import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/preact";
import { BackButton } from "../../src/features/panel/shared/BackButton";

afterEach(() => {
  cleanup();
});

describe("BackButton", () => {
  it("renders an svg icon and no text", () => {
    render(<BackButton onClick={vi.fn()} />);

    const button = screen.getByRole("button", { name: "Back" });

    expect(button.querySelector("svg")).not.toBeNull();
    expect(button.textContent).toBe("");
  });
});
