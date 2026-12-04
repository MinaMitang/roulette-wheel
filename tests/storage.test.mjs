import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_SETTINGS, parseWheelSettings } from "../src/lib/storage.ts";

test("invalid or unsupported storage falls back to an empty wheel", () => {
  for (const raw of [null, "{", "null", '{"version":2,"entries":[]}', '{"version":1}']) {
    assert.deepEqual(parseWheelSettings(raw), DEFAULT_SETTINGS);
  }
});

test("restores entries and eligibility, including records with a legacy mode", () => {
  const entries = [
    { id: "1", label: "Maria", eligible: true },
    { id: "2", label: "Maria", eligible: false },
  ];
  for (const mode of ["fair", "controlled", undefined]) {
    const raw = JSON.stringify({ version: 1, entries, mode });
    assert.deepEqual(parseWheelSettings(raw), { entries });
  }
});

test("skips invalid entries and duplicate IDs while preserving valid entries", () => {
  const raw = JSON.stringify({
    version: 1,
    entries: [
      null,
      { id: "0", label: "  ", eligible: true },
      { id: "1", label: " Maria ", eligible: true },
      { id: "1", label: "Jose", eligible: false },
      { id: "2", label: "Ana" },
    ],
    mode: "unknown",
  });

  assert.deepEqual(parseWheelSettings(raw), {
    entries: [{ id: "1", label: "Maria", eligible: true }],
  });
});
