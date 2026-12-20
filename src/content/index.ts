import { detectSensitiveInfo } from "../detection";
import { DEFAULT_SETTINGS } from "../shared/defaults";
import { isTrustedSite, loadSettings, subscribeToSettings } from "../shared/storage";
import type { PasteGuardSettings } from "../types";
import { getPasteText } from "./editable";
import { findEditableTarget, isPasteLikeInput, planSensitivePaste } from "./flow";
import { insertTextIntoTarget } from "./insertText";
import { showAnalysisNotice } from "./notice";
import { showPasteWarning } from "./warning";

let settings: PasteGuardSettings = DEFAULT_SETTINGS;
let settingsReady = false;
let warningOpen = false;

async function refreshSettings(): Promise<void> {
  try {
    settings = await loadSettings();
    settingsReady = true;
  } catch {
    settings = DEFAULT_SETTINGS;
    settingsReady = true;
  }
}

function shouldSkipProtection(): boolean {
  if (!settings.enabled) return true;
  return isTrustedSite(location.hostname, settings.trustedSites);
}

let suppressFallback = false;

function getDropText(event: DragEvent): string | null {
  const transfer = event.dataTransfer;
  if (!transfer) return null;
  const text = transfer.getData("text/plain");
  return text.length > 0 ? text : null;
}

function editableTarget(event: Event): HTMLElement | null {
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  return findEditableTarget(path.length > 0 ? path : event.target ? [event.target] : []);
}

function handleSensitiveText(event: Event, text: string | null): void {
  const target = editableTarget(event);
  if (!settingsReady) void refreshSettings();

  const plan = planSensitivePaste({
    isTrusted: event.isTrusted,
    warningOpen,
    target,
    text,
    settingsReady,
    skipProtection: shouldSkipProtection(),
    analyze: (value) => detectSensitiveInfo(value, { enabledCategories: settings.categories }),
  });

  if (plan.kind === "ignore") return;
  if (plan.kind === "fail-open") {
    showAnalysisNotice(plan.notice);
    return;
  }
  if (plan.kind === "allow") {
    if (plan.notice) showAnalysisNotice(plan.notice);
    return;
  }

  if (!target) return;
  event.preventDefault();
  event.stopPropagation();
  warningOpen = true;
  const result = plan.result;

  void showPasteWarning({ originalText: text ?? "", result })
    .then((decision) => {
      if (decision.action === "cancel") return;
      if (!target.isConnected) {
        showAnalysisNotice("The original field is no longer available. Please paste again.");
        return;
      }
      const nextText = decision.action === "paste-redacted" ? decision.text : text ?? "";
      insertTextIntoTarget(target, nextText);
      if (result.truncated) {
        showAnalysisNotice("PasteGuard checked as much of this text as it safely could.");
      }
    })
    .catch(() => {
      showAnalysisNotice("PasteGuard could not finish this action. Please try again if needed.");
    })
    .finally(() => {
      warningOpen = false;
    });
}

function markDirectPaste(): void {
  suppressFallback = true;
  window.setTimeout(() => {
    suppressFallback = false;
  }, 0);
}

function handlePaste(event: ClipboardEvent): void {
  const text = getPasteText(event);
  if (text) markDirectPaste();
  handleSensitiveText(event, text);
}

function handleDrop(event: DragEvent): void {
  const text = getDropText(event);
  if (text) markDirectPaste();
  handleSensitiveText(event, text);
}

function handleBeforeInput(event: InputEvent): void {
  if (suppressFallback || !isPasteLikeInput(event.inputType)) return;
  handleSensitiveText(event, event.data);
}

void refreshSettings();
subscribeToSettings((nextSettings) => {
  settings = nextSettings;
  settingsReady = true;
});

window.addEventListener("paste", handlePaste, true);
window.addEventListener("drop", handleDrop, true);
window.addEventListener("beforeinput", handleBeforeInput, true);
