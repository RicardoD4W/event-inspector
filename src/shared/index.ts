/**
 * Shared code - public API.
 *
 * The pieces used by more than one feature: the event record and the store
 * that owns the captured events and the pause flag.
 */

export type { AppState, EventRecord } from "./EventRecord";
export { generateEventId } from "./EventRecord";
export type { EventStore, Listener } from "./EventStore";
export {
  createEventStore,
  getState,
  globalEventStore,
  subscribe,
} from "./EventStore";
