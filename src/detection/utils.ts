import { MAX_MATCHES_PER_PATTERN } from "../shared/defaults";
import type { ConfidenceLevel, DetectionCategory, DetectionMatch, RiskLevel } from "../types";

export interface RawMatch {
  category: DetectionCategory;
  label: string;
  value: string;
  start: number;
  end: number;
  confidence: ConfidenceLevel;
  reason: string;
  placeholderKey: string;
}

const CATEGORY_PRIORITY: Record<DetectionCategory, number> = {
  private_key: 90,
  seed_phrase: 85,
  credit_card: 80,
  jwt: 70,
  cloud_key: 65,
  api_key: 60,
  password: 50,
  iban: 45,
  email: 40,
  ssn: 35,
  phone: 30,
  ipv4: 20,
};

const CONFIDENCE_SCORE: Record<ConfidenceLevel, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function collectRegexMatches(
  text: string,
  regex: RegExp,
  mapper: (match: RegExpExecArray) => RawMatch | null,
): RawMatch[] {
  const flags = regex.flags.includes("g") ? regex.flags : `${regex.flags}g`;
  const pattern = new RegExp(regex.source, flags);
  const matches: RawMatch[] = [];
  let current = pattern.exec(text);
  let iterations = 0;

  while (current && iterations < MAX_MATCHES_PER_PATTERN * 4) {
    iterations += 1;
    const mapped = mapper(current);
    if (mapped && mapped.end > mapped.start) {
      matches.push(mapped);
      if (matches.length >= MAX_MATCHES_PER_PATTERN) break;
    }
    if (current[0].length === 0) {
      pattern.lastIndex += 1;
    }
    current = pattern.exec(text);
  }

  return matches;
}

export function resolveOverlaps(matches: RawMatch[]): RawMatch[] {
  const sorted = [...matches].sort((left, right) => {
    if (left.start !== right.start) return left.start - right.start;
    const lengthDelta = right.end - right.start - (left.end - left.start);
    if (lengthDelta !== 0) return lengthDelta;
    const priorityDelta = CATEGORY_PRIORITY[right.category] - CATEGORY_PRIORITY[left.category];
    if (priorityDelta !== 0) return priorityDelta;
    return CONFIDENCE_SCORE[right.confidence] - CONFIDENCE_SCORE[left.confidence];
  });

  const kept: RawMatch[] = [];

  for (const candidate of sorted) {
    const overlaps = kept.some(
      (existing) => candidate.start < existing.end && candidate.end > existing.start,
    );
    if (!overlaps) {
      kept.push(candidate);
    }
  }

  return kept.sort((left, right) => left.start - right.start);
}

export function assignMatchIds(matches: RawMatch[]): DetectionMatch[] {
  return matches.map((match, index) => ({
    ...match,
    id: `${match.category}-${index + 1}-${match.start}`,
  }));
}

export function computeRiskLevel(matches: DetectionMatch[]): RiskLevel {
  if (matches.length === 0) return "none";

  const highRisk = new Set<DetectionCategory>([
    "credit_card",
    "api_key",
    "jwt",
    "private_key",
    "password",
    "cloud_key",
    "ssn",
    "iban",
    "seed_phrase",
  ]);

  if (matches.some((match) => highRisk.has(match.category) && match.confidence !== "low")) {
    return "high";
  }

  if (matches.some((match) => match.confidence === "high" || match.category === "phone" || match.category === "email")) {
    return "medium";
  }

  return "low";
}

export function maskValue(category: DetectionCategory, value: string): string {
  const compact = value.replace(/\s+/g, " ").trim();
  if (category === "email") {
    const [local, domain] = compact.split("@");
    if (!local || !domain) return "••••@••••";
    const visible = local.slice(0, 1);
    const domainParts = domain.split(".");
    const tld = domainParts.at(-1) ?? "•••";
    return `${visible}•••@•••.${tld}`;
  }

  if (category === "credit_card") {
    const digits = compact.replace(/\D/g, "");
    return `•••• •••• •••• ${digits.slice(-4)}`;
  }

  if (category === "ssn") {
    const digits = compact.replace(/\D/g, "");
    return `•••-••-${digits.slice(-4)}`;
  }

  if (category === "iban") {
    const compactIban = compact.replace(/\s+/g, "").toUpperCase();
    return `${compactIban.slice(0, 2)}••••${compactIban.slice(-4)}`;
  }

  if (category === "seed_phrase") {
    const words = compact.split(" ");
    if (words.length < 2) return "•••• ••••";
    return `${words[0]} •••• ${words.at(-1)}`;
  }

  if (category === "private_key") {
    return "-----BEGIN PRIVATE KEY----- …";
  }

  if (compact.length <= 6) {
    return "•".repeat(Math.max(compact.length, 4));
  }

  return `${compact.slice(0, 2)}••••${compact.slice(-2)}`;
}
