import { describe, it, expect } from "vitest";
import { formatDetail } from "../../src/presentation/ui/pages/EventDetail/formatDetail";

describe("formatDetail", () => {
  it("pretty prints a JSON string payload with 2 spaces", () => {
    expect(formatDetail('{"a":1,"b":[2,3]}')).toBe(
      '{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}'
    );
  });

  it("pretty prints a JSON array string payload", () => {
    expect(formatDetail("[1,2]")).toBe("[\n  1,\n  2\n]");
  });

  it("returns a plain string untouched", () => {
    expect(formatDetail("hello world")).toBe("hello world");
  });

  it("returns a malformed JSON-like string untouched", () => {
    expect(formatDetail("{not json}")).toBe("{not json}");
  });

  it("pretty prints an object payload", () => {
    expect(formatDetail({ a: 1, b: { c: 2 } })).toBe(
      '{\n  "a": 1,\n  "b": {\n    "c": 2\n  }\n}'
    );
  });

  it("handles null", () => {
    expect(formatDetail(null)).toBe("null");
  });

  it("handles undefined", () => {
    expect(formatDetail(undefined)).toBe("undefined");
  });

  it("falls back to String() when the value cannot be serialized", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect(formatDetail(circular)).toBe("[object Object]");
  });
});
