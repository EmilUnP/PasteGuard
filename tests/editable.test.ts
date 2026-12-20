/**
 * @vitest-environment happy-dom
 */
import { describe, expect, it } from "vitest";
import { isEditableElement } from "../src/content/editable";
import { findEditableTarget } from "../src/content/flow";
import { insertTextIntoTarget } from "../src/content/insertText";

describe("editable paste targets", () => {
  it("finds a contenteditable field through a child in the event path", () => {
    const editor = document.createElement("div");
    editor.contentEditable = "true";
    const child = document.createElement("span");
    child.textContent = "note";
    editor.append(child);
    document.body.append(editor);

    expect(findEditableTarget([child, editor, document.body])).toBe(child);
    expect(isEditableElement(editor)).toBe(true);
    expect(isEditableElement(child)).toBe(true);
  });

  it("skips disabled, readonly, and password fields", () => {
    const password = document.createElement("input");
    password.type = "password";
    const readonly = document.createElement("textarea");
    readonly.readOnly = true;
    expect(isEditableElement(password)).toBe(false);
    expect(isEditableElement(readonly)).toBe(false);
  });

  it("inserts cleaned text into an input as plain text", () => {
    const field = document.createElement("input");
    field.type = "text";
    field.value = "Hello ";
    document.body.append(field);
    field.setSelectionRange(field.value.length, field.value.length);
    insertTextIntoTarget(field, "<b>[EMAIL_1]</b>");
    expect(field.value).toBe("Hello <b>[EMAIL_1]</b>");
  });
});
