import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
import { SettingsPanel } from "../../src/features/panel/SettingsPanel";
import { saveEnabledEvents } from "../../src/features/configuration/ConfigStore";

vi.mock("../../src/features/configuration/ConfigStore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/features/configuration/ConfigStore")>();
  return {
    ...actual,
    saveEnabledEvents: vi.fn(async () => undefined),
  };
});

afterEach(() => {
  cleanup();
});

function renderSettings(enabledEvents: string[] = ["click"]) {
  return render(
    <SettingsPanel
      enabledEvents={enabledEvents}
      highlightColor="#ffcc00"
      onSaveHighlightColor={vi.fn()}
      onSaveEnabledEvents={vi.fn()}
      onBack={vi.fn()}
    />
  );
}

describe("SettingsPanel", () => {
  it("renders the back button as an icon-only button", () => {
    renderSettings();

    const back = screen.getByRole("button", { name: "Back" });

    expect(back.querySelector("svg")).not.toBeNull();
    expect(back.textContent).toBe("");
  });

  it("renders the search input next to the back button", () => {
    const { container } = renderSettings();

    const back = screen.getByRole("button", { name: "Back" });
    const search = screen.getByLabelText("Search events");

    expect(search).toBe(container.querySelector('input[type="search"]'));
    expect(
      back.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("groups the native events by their DOM interface", () => {
    renderSettings();

    expect(screen.getByRole("button", { name: /^Event/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^UIEvent/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^ClipboardEvent/ })).toBeTruthy();
    expect(screen.queryByText("Mouse Actions")).toBeNull();
  });

  it("keeps only the matching branch and event while searching", () => {
    renderSettings();

    const search = screen.getByLabelText("Search events");
    fireEvent.change(search, { target: { value: "mousedown" } });

    expect(screen.getByText("mousedown")).toBeTruthy();
    expect(screen.getByRole("button", { name: /^MouseEvent/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^ClipboardEvent/ })).toBeNull();
  });

  it("expands the matching branch automatically while the search is active", () => {
    renderSettings();

    const search = screen.getByLabelText("Search events");
    fireEvent.change(search, { target: { value: "mousedown" } });

    expect(
      screen.getByRole("button", { name: /^MouseEvent/ }).getAttribute("aria-expanded"),
    ).toBe("true");
    expect(screen.getByText("mousedown")).toBeTruthy();
  });

  it("restores the full interface tree when the search is cleared", () => {
    renderSettings();

    const search = screen.getByLabelText("Search events");
    fireEvent.change(search, { target: { value: "mousedown" } });
    expect(screen.queryByRole("button", { name: /^ClipboardEvent/ })).toBeNull();

    fireEvent.change(search, { target: { value: "" } });

    expect(screen.getByRole("button", { name: /^ClipboardEvent/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^UIEvent/ })).toBeTruthy();
  });

  it("saves the whole subtree when an interface checkbox is clicked", async () => {
    renderSettings([]);

    const checkbox = screen.getByRole("checkbox", { name: "ClipboardEvent" });
    fireEvent.click(checkbox);

    expect(saveEnabledEvents).toHaveBeenCalledWith([
      "copy",
      "cut",
      "paste",
    ]);
  });

  it("saves a single event when its checkbox is clicked", async () => {
    renderSettings([]);

    const search = screen.getByLabelText("Search events");
    fireEvent.change(search, { target: { value: "mousedown" } });

    const checkbox = screen.getByRole("checkbox", { name: "mousedown" });
    fireEvent.click(checkbox);

    expect(saveEnabledEvents).toHaveBeenCalledWith(["mousedown"]);
  });
});
