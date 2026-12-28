import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/preact";
import { ScrollList } from "../../src/features/panel/shared/ScrollList";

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

  it("limits the height of the scroll container", () => {    const { container } = render(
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

  it("renders only the visible rows when a row height is given", () => {
    const items = Array.from({ length: 200 }, (_, index) => `item-${index}`);

    render(
      <ScrollList
        items={items}
        renderItem={(item) => <span>{item}</span>}
        rowHeight={32}
        maxHeight={100}
      />,
    );

    expect(screen.getByText("item-0")).toBeTruthy();
    expect(screen.queryByText("item-199")).toBeNull();
  });

  it("keeps the scroll height of the rows that are not rendered", () => {
    const items = Array.from({ length: 200 }, (_, index) => `item-${index}`);

    const { container } = render(
      <ScrollList
        items={items}
        renderItem={(item) => <span>{item}</span>}
        rowHeight={32}
        maxHeight={100}
      />,
    );

    const spacers = Array.from(
      container.querySelectorAll('[aria-hidden="true"]'),
    ) as HTMLElement[];

    expect(spacers.length).toBe(1);
    expect(Number(spacers[0].style.height.replace("px", ""))).toBeGreaterThan(0);
  });
});
