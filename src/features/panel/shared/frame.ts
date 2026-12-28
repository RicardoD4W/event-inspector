/**
 * Frame scheduling - Panel feature
 *
 * Coalesces the notifications of the event store: many events captured in
 * the same frame produce a single render.
 */

export function scheduleFrame(callback: () => void): () => void {
  if (typeof requestAnimationFrame === "function") {
    const frame = requestAnimationFrame(callback);
    return () => cancelAnimationFrame(frame);
  }

  const timer = setTimeout(callback, 0);
  return () => clearTimeout(timer);
}
