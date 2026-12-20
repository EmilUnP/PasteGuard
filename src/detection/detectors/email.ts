import { createRawMatch } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";

const EMAIL_REGEX = /\b[A-Z0-9._%+-]+@(?:[A-Z0-9.-]+\.[A-Z]{2,}|localhost)\b/gi;

function isPlausibleEmail(value: string): boolean {
  if (value.includes("..") || value.startsWith(".") || value.includes("@.")) return false;
  const [local, domain] = value.split("@");
  if (!local || !domain) return false;
  if (local.length > 64 || domain.length > 253) return false;
  if (domain === "localhost") return true;
  if (domain.startsWith("-") || domain.endsWith("-") || domain.endsWith(".")) return false;
  return domain.split(".").every((label) => label.length > 0 && label.length <= 63 && !label.startsWith("-") && !label.endsWith("-"));
}

export function detectEmails(text: string): RawMatch[] {
  return collectRegexMatches(text, EMAIL_REGEX, (match) => {
    const value = match[0];
    if (!isPlausibleEmail(value)) return null;
    const prefix = text.slice(Math.max(0, match.index - 80), match.index);
    if (/:\/\/[^/\s]*:[^/\s]*$/.test(prefix)) return null;

    return createRawMatch({
      category: "email",
      label: "Email address",
      value,
      start: match.index,
      confidence: "high",
      reason: "This looks like an email address.",
      placeholderKey: "EMAIL",
    });
  });
}
