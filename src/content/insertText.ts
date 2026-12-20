function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const prototype =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");
  descriptor?.set?.call(element, value);
}

function insertIntoField(element: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  const start = element.selectionStart ?? element.value.length;
  const end = element.selectionEnd ?? element.value.length;
  const nextValue = `${element.value.slice(0, start)}${text}${element.value.slice(end)}`;
  setNativeValue(element, nextValue);
  const caret = start + text.length;
  try {
    element.setSelectionRange(caret, caret);
  } catch {
    // Some input types, such as number, do not support text selection.
  }
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

function insertIntoContentEditable(element: HTMLElement, text: string): void {
  element.focus();
  const selection = window.getSelection();
  if (!selection) {
    element.textContent = `${element.textContent ?? ""}${text}`;
    element.dispatchEvent(new InputEvent("input", { bubbles: true, data: text, inputType: "insertFromPaste" }));
    return;
  }

  if (selection.rangeCount === 0) {
    const range = document.createRange();
    range.selectNodeContents(element);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  const inserted = document.execCommand("insertText", false, text);
  if (!inserted) {
    const range = selection.getRangeAt(0);
    range.deleteContents();
    const node = document.createTextNode(text);
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }

  element.dispatchEvent(
    new InputEvent("input", { bubbles: true, data: text, inputType: "insertFromPaste" }),
  );
}

export function insertTextIntoTarget(target: HTMLElement, text: string): void {
  if (!target.isConnected) {
    throw new Error("Paste target is no longer available.");
  }
  target.focus();
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    insertIntoField(target, text);
    return;
  }
  insertIntoContentEditable(target, text);
}
