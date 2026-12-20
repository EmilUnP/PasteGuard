import { createRawMatch } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";
import { parseJwtHeader } from "../validators";

const JWT_REGEX = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;

export function detectJwts(text: string): RawMatch[] {
  return collectRegexMatches(text, JWT_REGEX, (match) => {
    const value = match[0];
    const header = parseJwtHeader(value);
    if (!header) return null;
    if (!("alg" in header) && header.typ !== "JWT") return null;

    return createRawMatch({
      category: "jwt",
      label: "Login token",
      value,
      start: match.index,
      confidence: "high",
      reason: "This looks like a signed login token (JWT).",
      placeholderKey: "TOKEN",
    });
  });
}
