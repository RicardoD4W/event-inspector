import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ScrollList } from "../../src/presentation/ui/shared/ScrollList";

afterEach(() => {
  cleanup();
});

describe("ScrollList", () => {
  it("renders every item through the render function", () => {
    render(
      <ScrollList
        items={["alpha", "beta"]}
        renderItem={(item) => <span>{item}</span>}
      />,
    );

    expect(screen.getByText("alpha")).toBeTruthy();
    expect(screen.getByText("beta")).toBeTruthy();
  });

  it("renders the empty message when there are no items", () => {
    render(
      <ScrollList
        items={[]}
        renderItem={(item) => <span>{item}</span>}
        emptyMessage="Nothing here"
      />,
    );

    expect(screen.getByText("Nothing here")).toBeTruthy();
  });

  it("limits the height of the scroll container", () => {
    const { container } = render(
      <ScrollList
        items={["alpha"]}
        renderItem={(item) => <span>{item}</span>}
        maxHeight={120}
      />,
    );

    const scroll = container.querySelector(
      ".event-inspector-scroll",
    ) as HTMLElement | null;

    expect(scroll).not.toBeNull();
    expect(scroll!.style.maxHeight).toBe("120px");
    expect(scroll!.style.overflowY).toBe("auto");
  });
});
