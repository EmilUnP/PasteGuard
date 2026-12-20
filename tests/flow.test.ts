/**
 * @vitest-environment happy-dom
 */
import { describe, expect, it } from "vitest";
import { detectSensitiveInfo } from "../src/detection";
import { isPasteLikeInput, planSensitivePaste } from "../src/content/flow";

const input = document.createElement("input");
input.type = "text";

function plan(overrides: Partial<Parameters<typeof planSensitivePaste>[0]> = {}) {
  return planSensitivePaste({
    isTrusted: true,
    warningOpen: false,
    target: input,
    text: "Contact jane.doe@example.com",
    settingsReady: true,
    skipProtection: false,
    analyze: (text) => detectSensitiveInfo(text),
    ...overrides,
  });
}

describe("paste decision flow", () => {
  it("warns for a trusted paste with an email", () => {
    expect(plan().kind).toBe("warn");
  });

  it("ignores untrusted events, open warnings, and empty text", () => {
    expect(plan({ isTrusted: false }).kind).toBe("ignore");
    expect(plan({ warningOpen: true }).kind).toBe("ignore");
    expect(plan({ text: "" }).kind).toBe("ignore");
  });

  it("ignores password fields and trusted sites", () => {
    const password = document.createElement("input");
    password.type = "password";
    expect(plan({ target: password }).kind).toBe("ignore");
    expect(plan({ skipProtection: true }).kind).toBe("ignore");
  });

  it("allows ordinary text and fails open when analysis throws", () => {
    expect(plan({ text: "The meeting is at noon in room 4." }).kind).toBe("allow");
    expect(
      plan({
        analyze: () => {
          throw new Error("boom");
        },
      }).kind,
    ).toBe("fail-open");
  });

  it("recognizes paste-like beforeinput types", () => {
    expect(isPasteLikeInput("insertFromPaste")).toBe(true);
    expect(isPasteLikeInput("insertFromDrop")).toBe(true);
    expect(isPasteLikeInput("insertText")).toBe(false);
  });
});
