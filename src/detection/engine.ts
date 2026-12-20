import { ALL_CATEGORIES } from "../shared/categories";
import { MAX_ANALYZE_LENGTH, MAX_MATCHES } from "../shared/defaults";
import { mightContainSensitiveInfo } from "./prefilter";
import type { DetectOptions, DetectionCategory, DetectionResult } from "../types";
import { detectApiKeys } from "./detectors/apiKey";
import { detectCloudKeys } from "./detectors/cloudKey";
import { detectCreditCards } from "./detectors/creditCard";
import { detectEmails } from "./detectors/email";
import { detectIpv4 } from "./detectors/ipv4";
import { detectJwts } from "./detectors/jwt";
import { detectPasswords } from "./detectors/password";
import { detectPhones } from "./detectors/phone";
import { detectIbans } from "./detectors/iban";
import { detectPrivateKeys } from "./detectors/privateKey";
import { detectSeedPhrases } from "./detectors/seedPhrase";
import { detectSsns } from "./detectors/ssn";
import { assignMatchIds, computeRiskLevel, resolveOverlaps, type RawMatch } from "./utils";

const DETECTORS: Record<DetectionCategory, (text: string) => RawMatch[]> = {
  email: detectEmails,
  phone: detectPhones,
  credit_card: detectCreditCards,
  ipv4: detectIpv4,
  api_key: detectApiKeys,
  jwt: detectJwts,
  private_key: detectPrivateKeys,
  password: detectPasswords,
  cloud_key: detectCloudKeys,
  ssn: detectSsns,
  iban: detectIbans,
  seed_phrase: detectSeedPhrases,
};

function isCategoryEnabled(
  category: DetectionCategory,
  enabledCategories?: DetectOptions["enabledCategories"],
): boolean {
  if (!enabledCategories) return true;
  return enabledCategories[category] !== false;
}

function emptyResult(analyzedLength: number, error?: string): DetectionResult {
  return {
    matches: [],
    riskLevel: "none",
    categories: [],
    analyzedLength,
    truncated: false,
    ...(error ? { error } : {}),
  };
}

/** Analysis failures are reported through `DetectionResult.error`. */
export function detectSensitiveInfo(text: unknown, options: DetectOptions = {}): DetectionResult {
  try {
    if (typeof text !== "string") {
      return emptyResult(0, "PasteGuard could not read this paste as text.");
    }

    if (text.trim().length === 0) {
      return emptyResult(text.length);
    }

    const enabledCategories = ALL_CATEGORIES.filter((category) =>
      isCategoryEnabled(category, options.enabledCategories),
    );
    if (enabledCategories.length === 0) {
      return emptyResult(text.length);
    }

    const maxLength = options.maxLength ?? MAX_ANALYZE_LENGTH;
    const truncated = text.length > maxLength;
    const analyzedText = truncated ? text.slice(0, maxLength) : text;

    if (!mightContainSensitiveInfo(analyzedText)) {
      return {
        ...emptyResult(analyzedText.length),
        truncated,
      };
    }

    const rawMatches: RawMatch[] = [];

    for (const category of enabledCategories) {
      rawMatches.push(...DETECTORS[category](analyzedText));
    }

    const resolved = assignMatchIds(resolveOverlaps(rawMatches));
    const matches = resolved.slice(0, MAX_MATCHES);
    const categories = [...new Set(matches.map((match) => match.category))];

    return {
      matches,
      riskLevel: computeRiskLevel(matches),
      categories,
      analyzedLength: analyzedText.length,
      truncated: truncated || resolved.length > MAX_MATCHES,
    };
  } catch {
    return emptyResult(0, "PasteGuard could not analyze this paste.");
  }
}
