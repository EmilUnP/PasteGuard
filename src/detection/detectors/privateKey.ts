import { createRawMatch } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";

const COMPLETE_KEY_REGEX =
  /-----BEGIN(?: [A-Z0-9]+)* PRIVATE KEY(?: BLOCK)?-----[\s\S]{1,16384}?-----END(?: [A-Z0-9]+)* PRIVATE KEY(?: BLOCK)?-----/g;

const HEADER_ONLY_REGEX =
  /-----BEGIN(?: [A-Z0-9]+)* PRIVATE KEY(?: BLOCK)?-----|PuTTY-User-Key-File-\d:|\bBEGIN (?:RSA |OPENSSH |EC |DSA |ENCRYPTED )?PRIVATE KEY\b/g;

export function detectPrivateKeys(text: string): RawMatch[] {
  const complete = collectRegexMatches(text, COMPLETE_KEY_REGEX, (match) =>
    createRawMatch({
      category: "private_key",
      label: "Private key",
      value: match[0],
      start: match.index,
      confidence: "high",
      reason: "This contains a private key block.",
      placeholderKey: "PRIVATE_KEY",
    }),
  );

  if (complete.length > 0) {
    return complete;
  }

  return collectRegexMatches(text, HEADER_ONLY_REGEX, (match) =>
    createRawMatch({
      category: "private_key",
      label: "Private key",
      value: match[0],
      start: match.index,
      confidence: "medium",
      reason: "This contains the start of a private key block.",
      placeholderKey: "PRIVATE_KEY",
    }),
  );
}
