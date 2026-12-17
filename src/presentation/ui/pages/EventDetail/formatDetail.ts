/**
 * Detail formatting - Presentation Layer
 *
 * Pure helpers to render an event payload as readable text.
 */

export function formatDetail(detail: unknown): string {
  if (typeof detail === "string") {
    const trimmed = detail.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return JSON.stringify(JSON.parse(trimmed), null, 2);
      } catch {
        return detail;
      }
    }
    return detail;
  }

  try {
    return JSON.stringify(detail, null, 2) ?? String(detail);
  } catch {
    return String(detail);
  }
}
