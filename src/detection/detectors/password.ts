import { createRawMatch, indexOfCapturedValue } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";
import { decodeBasicAuth, isPasswordPlaceholder } from "../validators";

const PASSWORD_ASSIGNMENT_REGEX =
  /(?:^|[\s,{;])["']?(password|passwd|pwd|passphrase|client_secret|api_secret)["']?\s*[:=]\s*(?:"([^"]{3,200})"|'([^']{3,200})'|([^\s'",;&|)}\]]{4,200})|([^\n'",;&|)}\]]{4,200}))/gi;

const PROSE_PASSWORD_REGEX =
  /\b(?:my\s+)?(?:password|passwd|passphrase)\s+is\s+(?:"([^"]{4,200})"|'([^']{4,200})'|([^\s'"]{4,200}))/gi;

const CONNECTION_PASSWORD_REGEX = /\b(?:Password|Pwd)\s*=\s*([^;"'\s]{4,200})/g;

const URL_CREDENTIAL_REGEX = /\b[a-z][a-z0-9+.-]{1,20}:\/\/([^:/?#\s@]+):([^@/?#\s]+)@/gi;

const BASIC_AUTH_REGEX = /\bauthorization\s*[:=]\s*basic\s+([A-Za-z0-9+/=]{8,})/gi;

const WIFI_PASSWORD_REGEX = /\bWIFI:(?:[^;]*;)*P:([^;]+);/gi;

function trimSecret(value: string): string {
  return value.trim().replace(/[.,;:?]+$/g, "");
}

function wordCount(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function looksLikeProseSecret(value: string): boolean {
  if (value.includes(" ")) return false;
  return /\d/.test(value) || value.length >= 8;
}

function passwordMatch(
  match: RegExpExecArray,
  value: string,
  confidence: "medium" | "high",
  reason: string,
): RawMatch | null {
  const trimmed = trimSecret(value);
  if (!trimmed || isPasswordPlaceholder(trimmed)) return null;
  const start = match[0].includes(trimmed)
    ? indexOfCapturedValue(match[0], match.index, trimmed)
    : indexOfCapturedValue(match[0], match.index, value.trim());
  return createRawMatch({
    category: "password",
    label: "Password",
    value: trimmed,
    start,
    confidence,
    reason,
    placeholderKey: "PASSWORD",
  });
}

export function detectPasswords(text: string): RawMatch[] {
  const assignmentMatches = collectRegexMatches(text, PASSWORD_ASSIGNMENT_REGEX, (match) => {
    const value = match[2] ?? match[3] ?? match[4] ?? match[5];
    if (!value) return null;
    if (match[5] && wordCount(value) > 4) return null;
    return passwordMatch(match, value, "high", "A password-like value appears next to a password label.");
  });

  const proseMatches = collectRegexMatches(text, PROSE_PASSWORD_REGEX, (match) => {
    const quoted = match[1] ?? match[2];
    if (quoted) {
      return passwordMatch(match, quoted, "medium", "A password appears in a sentence such as password is.");
    }
    const unquoted = match[3];
    if (!unquoted || !looksLikeProseSecret(trimSecret(unquoted))) return null;
    return passwordMatch(match, unquoted, "medium", "A password appears in a sentence such as password is.");
  });

  const connectionMatches = collectRegexMatches(text, CONNECTION_PASSWORD_REGEX, (match) => {
    const value = match[1];
    if (!value) return null;
    return passwordMatch(match, value, "medium", "A password appears inside a connection-style setting.");
  });

  const urlMatches = collectRegexMatches(text, URL_CREDENTIAL_REGEX, (match) => {
    const value = match[2];
    if (!value) return null;
    return passwordMatch(match, value, "high", "A password appears inside a connection URL.");
  });

  const basicMatches = collectRegexMatches(text, BASIC_AUTH_REGEX, (match) => {
    const value = match[1];
    if (!value || !decodeBasicAuth(value)) return null;
    return passwordMatch(match, value, "high", "This looks like a Basic auth credential.");
  });

  const wifiMatches = collectRegexMatches(text, WIFI_PASSWORD_REGEX, (match) => {
    const value = match[1];
    if (!value) return null;
    return passwordMatch(match, value, "high", "A Wi-Fi password appears in a shared network QR payload.");
  });

  return [...assignmentMatches, ...proseMatches, ...connectionMatches, ...urlMatches, ...basicMatches, ...wifiMatches];
}
