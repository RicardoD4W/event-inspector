import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildNativeInterfaceTree,
  filterNativeInterfaceTree,
  type NativeInterfaceTreeNode,
} from "../../../application/nativeInterfaces";
import { saveEnabledEvents } from "../../../infrastructure/store/ConfigStore";

export interface EventSelection {
  selectedEvents: Set<string>;
  search: string;
  setSearch: (value: string) => void;
  tree: NativeInterfaceTreeNode | null;
  toggleGroup: (eventNames: string[], checked: boolean) => Promise<void>;
  toggleEvent: (eventName: string, checked: boolean) => Promise<void>;
}

export function useEventSelection(
  enabledEvents: string[],
  onSaveEnabledEvents: (events: string[]) => void,
): EventSelection {
  const [selectedEvents, setSelectedEvents] = useState<Set<string>>(
    new Set(enabledEvents),
  );
  const [search, setSearch] = useState("");

  useEffect(() => {
    setSelectedEvents(new Set(enabledEvents));
  }, [enabledEvents]);

  const persist = useCallback(
    async (nextSelected: Set<string>) => {
      setSelectedEvents(nextSelected);
      const events = [...nextSelected].sort();
      await saveEnabledEvents(events);
      onSaveEnabledEvents(events);
    },
    [onSaveEnabledEvents],
  );

  const toggleGroup = useCallback(
    async (eventNames: string[], checked: boolean) => {
      const nextSelected = new Set(selectedEvents);

      for (const eventName of eventNames) {
        if (checked) {
          nextSelected.add(eventName);
        } else {
          nextSelected.delete(eventName);
        }
      }

      await persist(nextSelected);
    },
    [selectedEvents, persist],
  );

  const toggleEvent = useCallback(
    async (eventName: string, checked: boolean) => {
      const nextSelected = new Set(selectedEvents);

      if (checked) {
        nextSelected.add(eventName);
      } else {
        nextSelected.delete(eventName);
      }

      await persist(nextSelected);
    },
    [selectedEvents, persist],
  );

  const tree = useMemo(
    () => filterNativeInterfaceTree(buildNativeInterfaceTree(), search),
    [search],
  );

  return {
    selectedEvents,
    search,
    setSearch,
    tree,
    toggleGroup,
    toggleEvent,
  };
}
