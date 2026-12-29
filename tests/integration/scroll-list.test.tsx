import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/preact";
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

describe("ScrollList scroll anchoring", () => {
  const ROW_HEIGHT = 32;

  function fakeScrollTop(element: HTMLElement, value: number) {
    let current = value;
    Object.defineProperty(element, "scrollTop", {
      configurable: true,
      get: () => current,
      set: (next: number) => {
        current = next;
      },
    });
  }

  function renderedItems(container: Element): string[] {
    return Array.from(
      container.querySelectorAll('[role="listitem"]'),
    ).map((node) => node.textContent ?? "");
  }

  function renderList(items: string[]) {
    return render(
      <ScrollList
        items={items}
        renderItem={(item) => <span>{item}</span>}
        rowHeight={ROW_HEIGHT}
        maxHeight={100}
      />,
    );
  }

  it("keeps the visible rows still when a row is prepended while scrolled", () => {
    const items = Array.from({ length: 200 }, (_, index) => `item-${index}`);
    const { container, rerender } = renderList(items);
    const scroll = container.querySelector(
      ".event-inspector-scroll",
    ) as HTMLElement;

    fakeScrollTop(scroll, 640);
    fireEvent.scroll(scroll);
    const before = renderedItems(container);

    rerender(
      <ScrollList
        items={["new-0", ...items]}
        renderItem={(item) => <span>{item}</span>}
        rowHeight={ROW_HEIGHT}
        maxHeight={100}
      />,
    );

    expect(renderedItems(container)).toEqual(before);
    expect(renderedItems(container)).not.toContain("new-0");
    expect(scroll.scrollTop).toBe(640 + ROW_HEIGHT);
  });

  it("shows a prepended row at the top while the list is not scrolled", () => {
    const items = Array.from({ length: 200 }, (_, index) => `item-${index}`);
    const { container, rerender } = renderList(items);
    const scroll = container.querySelector(
      ".event-inspector-scroll",
    ) as HTMLElement;

    rerender(
      <ScrollList
        items={["new-0", ...items]}
        renderItem={(item) => <span>{item}</span>}
        rowHeight={ROW_HEIGHT}
        maxHeight={100}
      />,
    );

    expect(renderedItems(container)[0]).toBe("new-0");
    expect(scroll.scrollTop).toBe(0);
  });

  it("restores the natural behaviour after scrolling back to the top", () => {
    const items = Array.from({ length: 200 }, (_, index) => `item-${index}`);
    const { container, rerender } = renderList(items);
    const scroll = container.querySelector(
      ".event-inspector-scroll",
    ) as HTMLElement;

    fakeScrollTop(scroll, 640);
    fireEvent.scroll(scroll);
    fakeScrollTop(scroll, 0);
    fireEvent.scroll(scroll);

    rerender(
      <ScrollList
        items={["new-0", ...items]}
        renderItem={(item) => <span>{item}</span>}
        rowHeight={ROW_HEIGHT}
        maxHeight={100}
      />,
    );

    expect(renderedItems(container)[0]).toBe("new-0");
    expect(scroll.scrollTop).toBe(0);
  });
});
