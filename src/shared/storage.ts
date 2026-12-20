import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  MAX_TRUSTED_SITES,
  STORAGE_KEY,
} from "./defaults";
import type { CategorySettings, PasteGuardSettings } from "../types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function normalizeHostname(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    ?.split(":")[0]
    ?.replace(/^\.+/, "")
    .replace(/\.+$/, "") ?? "";
}

export function isValidHostname(value: string): boolean {
  const host = normalizeHostname(value);
  if (!host || host.length > 253) return false;
  if (host === "localhost") return true;
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    return host.split(".").every((part) => Number(part) <= 255);
  }
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(host);
}

export function mergeSettings(raw: unknown): PasteGuardSettings {
  if (!isRecord(raw)) {
    return {
      ...DEFAULT_SETTINGS,
      categories: { ...DEFAULT_CATEGORIES },
      trustedSites: [],
    };
  }

  const categories = { ...DEFAULT_CATEGORIES };
  if (isRecord(raw.categories)) {
    for (const key of Object.keys(DEFAULT_CATEGORIES) as Array<keyof CategorySettings>) {
      if (typeof raw.categories[key] === "boolean") {
        categories[key] = raw.categories[key];
      }
    }
  }

  const trustedSites = Array.isArray(raw.trustedSites)
    ? [
        ...new Set(
          raw.trustedSites
            .filter((site): site is string => typeof site === "string")
            .map(normalizeHostname)
            .filter(isValidHostname),
        ),
      ].slice(0, MAX_TRUSTED_SITES)
    : [];

  return {
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_SETTINGS.enabled,
    categories,
    trustedSites,
  };
}

export function isTrustedSite(hostname: string, trustedSites: string[]): boolean {
  const host = normalizeHostname(hostname);
  return trustedSites.some((site) => host === site || host.endsWith(`.${site}`));
}

export async function loadSettings(): Promise<PasteGuardSettings> {
  if (typeof chrome === "undefined" || !chrome.storage?.local) {
    return mergeSettings(undefined);
  }

  const stored = await chrome.storage.local.get(STORAGE_KEY);
  return mergeSettings(stored[STORAGE_KEY]);
}

export async function saveSettings(settings: PasteGuardSettings): Promise<void> {
  const normalized = mergeSettings(settings);
  if (typeof chrome === "undefined" || !chrome.storage?.local) return;
  await chrome.storage.local.set({ [STORAGE_KEY]: normalized });
}

export function subscribeToSettings(
  listener: (settings: PasteGuardSettings) => void,
): () => void {
  const handleChange = (
    changes: { [key: string]: chrome.storage.StorageChange },
    areaName: string,
  ) => {
    if (areaName !== "local" || !changes[STORAGE_KEY]) return;
    listener(mergeSettings(changes[STORAGE_KEY].newValue));
  };

  if (typeof chrome === "undefined" || !chrome.storage?.onChanged) {
    return () => undefined;
  }

  chrome.storage.onChanged.addListener(handleChange);
  return () => chrome.storage.onChanged.removeListener(handleChange);
}
