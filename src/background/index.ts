import { DEFAULT_SETTINGS, STORAGE_KEY } from "../shared/defaults";
import { mergeSettings } from "../shared/storage";

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  if (!stored[STORAGE_KEY]) {
    await chrome.storage.local.set({ [STORAGE_KEY]: DEFAULT_SETTINGS });
    return;
  }

  await chrome.storage.local.set({
    [STORAGE_KEY]: mergeSettings(stored[STORAGE_KEY]),
  });
});
