/**
 * State Store - Infrastructure Layer
 *
 * Single owner of the captured events and of the capture pause flag.
 */

import type { AppState, EventRecord } from "../../domain/entities/EventRecord";

export type Listener = (state: AppState) => void;

export interface EventStore {
  getState(): AppState;
  subscribe(listener: Listener): () => void;
  addEvent(record: EventRecord): void;
  getEvents(): EventRecord[];
  clearEvents(): void;
  isPaused(): boolean;
  setPaused(paused: boolean): void;
  togglePaused(): boolean;
}

export function createEventStore(): EventStore {
  let state: AppState = {
    events: [],
    paused: false,
  };

  const listeners: Set<Listener> = new Set();

  const update = (partial: Partial<AppState>): void => {
    state = { ...state, ...partial };
    listeners.forEach((listener) => listener(state));
  };

  return {
    getState(): AppState {
      return state;
    },

    subscribe(listener: Listener): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    addEvent(record: EventRecord): void {
      update({ events: [record, ...state.events] });
    },

    getEvents(): EventRecord[] {
      return state.events;
    },

    clearEvents(): void {
      update({ events: [] });
    },

    isPaused(): boolean {
      return state.paused;
    },

    setPaused(paused: boolean): void {
      update({ paused });
    },

    togglePaused(): boolean {
      const paused = !state.paused;
      update({ paused });
      return paused;
    },
  };
}

export const globalEventStore: EventStore = createEventStore();

export function getState(): AppState {
  return globalEventStore.getState();
}

export function subscribe(listener: Listener): () => void {
  return globalEventStore.subscribe(listener);
}
