import { createRawMatch } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";
import { isValidSsn } from "../validators";

const SSN_REGEX = /\b\d{3}-\d{2}-\d{4}\b/g;

export function detectSsns(text: string): RawMatch[] {
  return collectRegexMatches(text, SSN_REGEX, (match) => {
    const value = match[0];
    if (!isValidSsn(value)) return null;

    return createRawMatch({
      category: "ssn",
      label: "SSN",
      value,
      start: match.index,
      confidence: "high",
      reason: "This looks like a Social Security number.",
      placeholderKey: "SSN",
    });
  });
}
