import type { DetectionResult } from "../types";
import { isEditableElement } from "./editable";

export type PastePlan =
  | { kind: "ignore" }
  | { kind: "allow"; notice?: string }
  | { kind: "fail-open"; notice: string }
  | { kind: "warn"; result: DetectionResult };

const PASTE_INPUT_TYPES = new Set(["insertFromPaste", "insertFromDrop"]);

export function isPasteLikeInput(inputType: string): boolean {
  return PASTE_INPUT_TYPES.has(inputType);
}

export function findEditableTarget(path: readonly EventTarget[]): HTMLElement | null {
  for (const node of path) {
    if (isEditableElement(node)) return node;
  }
  return null;
}

export function planSensitivePaste(options: {
  isTrusted: boolean;
  warningOpen: boolean;
  target: EventTarget | null;
  text: string | null;
  settingsReady: boolean;
  skipProtection: boolean;
  analyze: (text: string) => DetectionResult;
}): PastePlan {
  if (options.warningOpen || !options.isTrusted) return { kind: "ignore" };
  if (!isEditableElement(options.target) || !options.text) return { kind: "ignore" };
  if (options.settingsReady && options.skipProtection) return { kind: "ignore" };

  let result: DetectionResult;
  try {
    result = options.analyze(options.text);
  } catch {
    return {
      kind: "fail-open",
      notice: "PasteGuard could not check this text, so the original text was allowed.",
    };
  }

  if (result.error) {
    return { kind: "fail-open", notice: `${result.error} The original text was allowed.` };
  }

  if (result.matches.length === 0) {
    return result.truncated
      ? { kind: "allow", notice: "This text was very long, so PasteGuard only checked the first part." }
      : { kind: "allow" };
  }

  return { kind: "warn", result };
}
