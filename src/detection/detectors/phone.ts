import { createRawMatch, indexOfCapturedValue } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";
import { digitsOnly, rangeOverlapsIbanCandidate } from "../validators";

const PHONE_PATTERNS: Array<{ regex: RegExp; confidence: "medium" | "high"; reason: string }> = [
  {
    regex: /\+[1-9][\d\s().-]{6,20}\d/g,
    confidence: "high",
    reason: "This looks like an international phone number.",
  },
  {
    regex: /(?:\+?1[\s.-]?)?\(\d{3}\)[\s.-]?\d{3}[\s.-]\d{4}\b/g,
    confidence: "high",
    reason: "This looks like a phone number with an area code.",
  },
  {
    regex: /(?:\+?1[\s.-])?\d{3}[\s.-]\d{3}[\s.-]\d{4}\b/g,
    confidence: "high",
    reason: "This looks like a formatted phone number.",
  },
  {
    regex: /\b00[\s.-]*[1-9][\d\s().-]{7,20}\d/g,
    confidence: "medium",
    reason: "This looks like an international phone number using a 00 prefix.",
  },
  {
    regex: /\b(?:phone(?:\s+number)?|tel|telephone|mobile|cell|fax|call)\b\s*[:.#-]?\s*(\+?[\d().\s-]{8,22}\d)/gi,
    confidence: "medium",
    reason: "A phone number appears next to a phone label.",
  },
  {
    regex: /\b07\d{3}[\s.-]?\d{6}\b/g,
    confidence: "medium",
    reason: "This looks like a UK mobile number.",
  },
];

function isPlausiblePhone(value: string): boolean {
  const digits = digitsOnly(value);
  if (digits.length < 8 || digits.length > 15) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

export function detectPhones(text: string): RawMatch[] {
  const matches: RawMatch[] = [];

  for (const pattern of PHONE_PATTERNS) {
    matches.push(
      ...collectRegexMatches(text, pattern.regex, (match) => {
        const captured = match[1] ?? match[0];
        const value = captured.trim();
        if (!isPlausiblePhone(value)) return null;
        const start = match[1] ? indexOfCapturedValue(match[0], match.index, match[1]) : match.index;
        if (rangeOverlapsIbanCandidate(text, start, start + value.length)) return null;

        return createRawMatch({
          category: "phone",
          label: "Phone number",
          value,
          start,
          confidence: pattern.confidence,
          reason: pattern.reason,
          placeholderKey: "PHONE",
        });
      }),
    );
  }

  return matches;
}
