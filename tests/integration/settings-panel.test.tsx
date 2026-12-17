import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SettingsPanel } from "../../src/presentation/ui/SettingsPanel";

vi.mock("../../src/infrastructure/store/ConfigStore", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../src/infrastructure/store/ConfigStore")>();
  return {
    ...actual,
    saveCategories: vi.fn(async () => undefined),
  };
});

afterEach(() => {
  cleanup();
});

function renderSettings() {
  return render(
    <SettingsPanel
      enabledCategories={["mouse_action_events"]}
      highlightColor="#ffcc00"
      onSaveHighlightColor={vi.fn()}
      onSaveCategories={vi.fn()}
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

  it("keeps only the matching category and event while searching", () => {
    renderSettings();

    const search = screen.getByLabelText("Search events");
    fireEvent.change(search, { target: { value: "mousedown" } });

    expect(screen.getByText("Mouse Actions")).toBeTruthy();
    expect(screen.getByText("mousedown")).toBeTruthy();
    expect(screen.queryByText("Document")).toBeNull();
    expect(screen.queryByText("Mouse Movement")).toBeNull();
    expect(screen.queryByText("Keyboard")).toBeNull();
  });

  it("expands the matching category automatically while the search is active", () => {
    renderSettings();

    const search = screen.getByLabelText("Search events");
    fireEvent.change(search, { target: { value: "mousedown" } });

    const expanded = screen.getAllByRole("button", { expanded: true });
    expect(expanded).toHaveLength(1);
    expect(screen.getByText("mousedown")).toBeTruthy();
  });

  it("restores the full list of categories when the search is cleared", () => {
    renderSettings();

    const search = screen.getByLabelText("Search events");
    fireEvent.change(search, { target: { value: "mousedown" } });
    expect(screen.queryByText("Document")).toBeNull();

    fireEvent.change(search, { target: { value: "" } });

    expect(screen.getByText("Document")).toBeTruthy();
    expect(screen.getByText("Mouse Actions")).toBeTruthy();
    expect(screen.getByText("Keyboard")).toBeTruthy();
    expect(screen.getByText("WebSocket")).toBeTruthy();
  });
});
