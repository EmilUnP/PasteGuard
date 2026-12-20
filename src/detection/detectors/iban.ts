import { createRawMatch } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";
import { IBAN_CANDIDATE_PATTERN, isValidIban } from "../validators";

const IBAN_REGEX = new RegExp(IBAN_CANDIDATE_PATTERN, "gi");

export function detectIbans(text: string): RawMatch[] {
  return collectRegexMatches(text, IBAN_REGEX, (match) => {
    const value = match[0].trim();
    if (!isValidIban(value)) return null;

    return createRawMatch({
      category: "iban",
      label: "IBAN",
      value,
      start: match.index,
      confidence: "high",
      reason: "This looks like a bank account number and passes a checksum check.",
      placeholderKey: "IBAN",
    });
  });
}
