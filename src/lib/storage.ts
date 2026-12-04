import type { Entry } from "./wheel";

export type WheelSettings = {
  entries: Entry[];
};

export const DEFAULT_SETTINGS: WheelSettings = { entries: [] };
const STORAGE_KEY = "pamasko-wheel";
const STORAGE_VERSION = 1;

export function parseWheelSettings(raw: string | null): WheelSettings {
  if (raw === null) return DEFAULT_SETTINGS;

  try {
    const saved = JSON.parse(raw);
    if (saved?.version !== STORAGE_VERSION || !Array.isArray(saved.entries)) {
      return DEFAULT_SETTINGS;
    }

    const entries: Entry[] = [];
    const seenIds = new Set<string>();

    for (const entry of saved.entries) {
      if (
        typeof entry?.id !== "string" ||
        !entry.id.trim() ||
        seenIds.has(entry.id) ||
        typeof entry.label !== "string" ||
        !entry.label.trim() ||
        typeof entry.eligible !== "boolean"
      ) {
        continue;
      }

      seenIds.add(entry.id);
      entries.push({
        id: entry.id,
        label: entry.label.trim(),
        eligible: entry.eligible,
      });
    }

    return { entries };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function loadWheelSettings() {
  try {
    return {
      settings: parseWheelSettings(window.localStorage.getItem(STORAGE_KEY)),
      available: true,
    };
  } catch {
    return { settings: DEFAULT_SETTINGS, available: false };
  }
}

export function saveWheelSettings(settings: WheelSettings): boolean {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: STORAGE_VERSION, entries: settings.entries }),
    );
    return true;
  } catch {
    return false;
  }
}
