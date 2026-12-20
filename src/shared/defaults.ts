import type { CategorySettings, PasteGuardSettings } from "../types";
import { ALL_CATEGORIES } from "./categories";

export const STORAGE_KEY = "pasteguard.settings";

export const DEFAULT_CATEGORIES: CategorySettings = ALL_CATEGORIES.reduce(
  (accumulator, category) => {
    accumulator[category] = true;
    return accumulator;
  },
  {} as CategorySettings,
);

export const DEFAULT_SETTINGS: PasteGuardSettings = {
  enabled: true,
  categories: { ...DEFAULT_CATEGORIES },
  trustedSites: [],
};

export const MAX_ANALYZE_LENGTH = 400_000;

export const MAX_MATCHES = 100;

export const MAX_MATCHES_PER_PATTERN = 150;

export const MAX_TRUSTED_SITES = 200;
