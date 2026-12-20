import { createRawMatch } from "../matchFactory";
import { collectNamedPatternMatches, type NamedPattern } from "../namedPatterns";
import { collectRegexMatches, type RawMatch } from "../utils";

const CLOUD_PATTERNS: NamedPattern[] = [
  {
    name: "AWS access key",
    regex: /\b(?:AKIA|ASIA|AIDA|AROA|AIPA|ANPA|ANVA|APKA)[0-9A-Z]{16}\b/g,
    confidence: "high",
    category: "cloud_key",
    placeholderKey: "CLOUD_KEY",
  },
  {
    name: "AWS secret key",
    regex: /\b(?:aws_secret_access_key|AWS_SECRET_ACCESS_KEY)\b\s*[:=]\s*['"]?([A-Za-z0-9/+=]{40})['"]?/g,
    confidence: "high",
    category: "cloud_key",
    placeholderKey: "CLOUD_KEY",
    valueGroup: 1,
  },
  {
    name: "Google OAuth client secret",
    regex: /\bGOCSPX-[A-Za-z0-9_-]{20,}\b/g,
    confidence: "high",
    category: "cloud_key",
    placeholderKey: "CLOUD_KEY",
  },
  {
    name: "Azure storage account key",
    regex: /\bAccountKey=([A-Za-z0-9+/=]{40,})/g,
    confidence: "high",
    category: "cloud_key",
    placeholderKey: "CLOUD_KEY",
    valueGroup: 1,
  },
  {
    name: "Azure client secret",
    regex: /\b(?:azure_client_secret|AZURE_CLIENT_SECRET)\b\s*[:=]\s*['"]?([A-Za-z0-9._~-]{16,})['"]?/gi,
    confidence: "medium",
    category: "cloud_key",
    placeholderKey: "CLOUD_KEY",
    valueGroup: 1,
  },
];

const AWS_ACCESS_KEY_REGEX = /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g;
const AWS_SECRET_CANDIDATE_REGEX = /\b[A-Za-z0-9/+=]{40}\b/g;

function findAwsAccessKeys(text: string): Array<{ value: string; start: number }> {
  const matches: Array<{ value: string; start: number }> = [];
  const pattern = new RegExp(AWS_ACCESS_KEY_REGEX.source, AWS_ACCESS_KEY_REGEX.flags);
  let match = pattern.exec(text);
  while (match) {
    matches.push({ value: match[0], start: match.index });
    match = pattern.exec(text);
  }
  return matches;
}

function detectNearbyAwsSecrets(text: string): RawMatch[] {
  const accessKeys = findAwsAccessKeys(text);
  if (accessKeys.length === 0) return [];

  return collectRegexMatches(text, AWS_SECRET_CANDIDATE_REGEX, (match) => {
    const value = match[0];
    if (accessKeys.some((key) => value.includes(key.value) || key.value.includes(value))) return null;
    const nearAccessKey = accessKeys.some((key) => Math.abs(match.index - key.start) <= 240);
    if (!nearAccessKey) return null;

    return createRawMatch({
      category: "cloud_key",
      label: "AWS secret key",
      value,
      start: match.index,
      confidence: "medium",
      reason: "A 40-character secret appears next to an AWS access key.",
      placeholderKey: "CLOUD_KEY",
    });
  });
}

export function detectCloudKeys(text: string): RawMatch[] {
  return [...collectNamedPatternMatches(text, CLOUD_PATTERNS), ...detectNearbyAwsSecrets(text)];
}
