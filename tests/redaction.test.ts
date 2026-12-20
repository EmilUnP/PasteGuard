import { describe, expect, it } from "vitest";
import { detectSensitiveInfo } from "../src/detection";
import { redactText } from "../src/redaction";

describe("redaction", () => {
  it("replaces detected values with numbered placeholders", () => {
    const text = "Email jane.doe@example.com or john@example.org";
    const detection = detectSensitiveInfo(text);
    const redaction = redactText(text, detection.matches);

    expect(redaction.redactedText).toBe("Email [EMAIL_1] or [EMAIL_2]");
    expect(redaction.items).toHaveLength(2);
  });

  it("preserves surrounding text and structure", () => {
    const text = "Line 1\npassword: hunter2-secret\nLine 3";
    const detection = detectSensitiveInfo(text);
    const redaction = redactText(text, detection.matches);

    expect(redaction.redactedText).toContain("Line 1\npassword: [PASSWORD_1]\nLine 3");
  });

  it("can redact only selected matches", () => {
    const text = "Email jane.doe@example.com and phone (415) 555-0134";
    const detection = detectSensitiveInfo(text);
    const emailMatch = detection.matches.find((match) => match.category === "email");
    expect(emailMatch).toBeTruthy();

    const redaction = redactText(text, detection.matches, {
      selectedMatchIds: emailMatch ? [emailMatch.id] : [],
    });

    expect(redaction.redactedText).toContain("[EMAIL_1]");
    expect(redaction.redactedText).toContain("(415) 555-0134");
  });

  it("uses the expected placeholder names", () => {
    const text = "Card 4111 1111 1111 1111 at 8.8.8.8";
    const detection = detectSensitiveInfo(text);
    const redaction = redactText(text, detection.matches);

    expect(redaction.redactedText).toContain("[CARD_1]");
    expect(redaction.redactedText).toContain("[IP_ADDRESS_1]");
  });

  it("redacts SSNs and IBANs with dedicated placeholders", () => {
    const text = "SSN 123-45-6789 IBAN DE89 3704 0044 0532 0130 00";
    const detection = detectSensitiveInfo(text);
    const redaction = redactText(text, detection.matches);

    expect(redaction.redactedText).toContain("[SSN_1]");
    expect(redaction.redactedText).toContain("[IBAN_1]");
  });
});
