import type { ConfidenceLevel, DetectionCategory } from "../types";
import { createRawMatch, indexOfCapturedValue } from "./matchFactory";
import { collectRegexMatches, type RawMatch } from "./utils";

export interface NamedPattern {
  name: string;
  regex: RegExp;
  confidence: ConfidenceLevel;
  category: DetectionCategory;
  placeholderKey: string;
  valueGroup?: number;
}

export function collectNamedPatternMatches(text: string, patterns: NamedPattern[]): RawMatch[] {
  const matches: RawMatch[] = [];

  for (const pattern of patterns) {
    matches.push(
      ...collectRegexMatches(text, pattern.regex, (match) => {
        const value = pattern.valueGroup ? match[pattern.valueGroup] : match[0];
        if (!value) return null;

        const start = pattern.valueGroup
          ? indexOfCapturedValue(match[0], match.index, value)
          : match.index;

        return createRawMatch({
          category: pattern.category,
          label: pattern.name,
          value,
          start,
          confidence: pattern.confidence,
          reason: `This matches a known ${pattern.name} format.`,
          placeholderKey: pattern.placeholderKey,
        });
      }),
    );
  }

  return matches;
}
