import {
  NATIVE_INTERFACES,
  type NativeInterfaceDefinition,
} from "../domain/entities/NativeEventInterfaces";

export interface NativeInterfaceTreeNode {
  name: string;
  parent: string | null;
  events: string[];
  children: NativeInterfaceTreeNode[];
}

export function buildNativeInterfaceTree(
  definitions: readonly NativeInterfaceDefinition[] = NATIVE_INTERFACES,
): NativeInterfaceTreeNode {
  const nodes = new Map<string, NativeInterfaceTreeNode>();

  for (const definition of definitions) {
    nodes.set(definition.name, {
      name: definition.name,
      parent: definition.parent,
      events: [...definition.events],
      children: [],
    });
  }

  const roots: NativeInterfaceTreeNode[] = [];

  for (const definition of definitions) {
    const node = nodes.get(definition.name)!;
    const parentNode = definition.parent
      ? nodes.get(definition.parent)
      : undefined;

    if (parentNode) {
      parentNode.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots[0] ?? { name: "", parent: null, events: [], children: [] };
}

export function collectSubtreeEvents(node: NativeInterfaceTreeNode): string[] {
  const events = [...node.events];

  for (const child of node.children) {
    events.push(...collectSubtreeEvents(child));
  }

  return events;
}

export function filterNativeInterfaceTree(
  node: NativeInterfaceTreeNode,
  query: string,
): NativeInterfaceTreeNode | null {
  const normalized = query.trim().toLowerCase();

  if (!normalized) {
    return node;
  }

  if (node.name.toLowerCase().includes(normalized)) {
    return node;
  }

  const events = node.events.filter((eventName) =>
    eventName.toLowerCase().includes(normalized),
  );
  const children = node.children
    .map((child) => filterNativeInterfaceTree(child, normalized))
    .filter((child): child is NativeInterfaceTreeNode => child !== null);

  if (events.length === 0 && children.length === 0) {
    return null;
  }

  return {
    name: node.name,
    parent: node.parent,
    events,
    children,
  };
}
