import { describe, it, expect } from "vitest";
import {
  buildNativeInterfaceTree,
  collectSubtreeEvents,
  filterNativeInterfaceTree,
} from "../../src/features/events/nativeInterfaceTree";
import {
  NATIVE_INTERFACES,
  NATIVE_EVENT_TYPES,
} from "../../src/features/events/NativeEventInterfaces";
import { LEGACY_CATEGORY_EVENTS } from "../../src/features/events/LegacyEventCategories";

const legacyEventTypes = [
  ...new Set(Object.values(LEGACY_CATEGORY_EVENTS).flat()),
].sort();

function findNode(
  node: ReturnType<typeof buildNativeInterfaceTree>,
  name: string,
): ReturnType<typeof buildNativeInterfaceTree> | null {
  if (node.name === name) return node;
  for (const child of node.children) {
    const found = findNode(child, name);
    if (found) return found;
  }
  return null;
}

describe("native interface catalogue", () => {
  it("keeps every event type the legacy categories could capture", () => {
    expect(NATIVE_EVENT_TYPES).toEqual(legacyEventTypes);
  });

  it("assigns every event type to exactly one interface", () => {
    const assignments = NATIVE_INTERFACES.flatMap((definition) =>
      definition.events.map((eventName) => `${definition.name}:${eventName}`),
    );

    expect(new Set(assignments).size).toBe(assignments.length);
  });

  it("declares a parent interface that exists in the catalogue", () => {
    const names = new Set(NATIVE_INTERFACES.map((definition) => definition.name));

    for (const definition of NATIVE_INTERFACES) {
      if (definition.parent === null) continue;
      expect(names.has(definition.parent)).toBe(true);
    }
  });

  it("places the pointer events under the mouse events", () => {
    const tree = buildNativeInterfaceTree();
    const pointer = findNode(tree, "PointerEvent");

    expect(pointer?.parent).toBe("MouseEvent");
    expect(findNode(pointer!, "PointerEvent")?.events).toContain("click");
  });

  it("builds the inheritance chain from Event to the interface of click", () => {
    const tree = buildNativeInterfaceTree();

    expect(tree.name).toBe("Event");
    expect(tree.children.map((child) => child.name)).toContain("UIEvent");

    const uiEvent = findNode(tree, "UIEvent");
    expect(uiEvent?.parent).toBe("Event");
    expect(uiEvent?.children.map((child) => child.name)).toContain("MouseEvent");
  });

  it("collects the events of a whole subtree", () => {
    const tree = buildNativeInterfaceTree();
    const mouse = findNode(tree, "MouseEvent")!;

    const events = collectSubtreeEvents(mouse);

    expect(events).toContain("mousedown");
    expect(events).toContain("click");
    expect(events).toContain("pointerdown");
    expect(events).not.toContain("keydown");
  });
});

describe("filterNativeInterfaceTree", () => {
  it("keeps the whole subtree when the interface name matches", () => {
    const tree = buildNativeInterfaceTree();

    const filtered = filterNativeInterfaceTree(tree, "mouseevent");

    expect(filtered?.name).toBe("Event");
    const mouse = findNode(filtered!, "MouseEvent");
    expect(mouse?.events).toContain("dblclick");
    expect(mouse?.children.map((child) => child.name)).toContain("PointerEvent");
  });

  it("keeps only the branches that contain a matching event", () => {
    const tree = buildNativeInterfaceTree();

    const filtered = filterNativeInterfaceTree(tree, "keydown");

    const keyboard = findNode(filtered!, "KeyboardEvent");
    expect(keyboard?.events).toEqual(["keydown"]);
    expect(findNode(filtered!, "MouseEvent")).toBeNull();
  });

  it("returns null when nothing matches", () => {
    const tree = buildNativeInterfaceTree();

    expect(filterNativeInterfaceTree(tree, "zzz-not-an-event")).toBeNull();
  });
});
