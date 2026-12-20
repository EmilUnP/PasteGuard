const TEXT_INPUT_TYPES = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "number",
]);

export function isEditableElement(target: EventTarget | null): target is HTMLElement {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLInputElement) {
    if (target.disabled || target.readOnly) return false;
    return TEXT_INPUT_TYPES.has(target.type);
  }
  if (target instanceof HTMLTextAreaElement) {
    return !target.disabled && !target.readOnly;
  }
  return target.isContentEditable;
}

export function getPasteText(event: ClipboardEvent): string | null {
  const clipboard = event.clipboardData;
  if (!clipboard) return null;
  const text = clipboard.getData("text/plain");
  return text.length > 0 ? text : null;
}
