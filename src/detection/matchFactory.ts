import type { ConfidenceLevel, DetectionCategory } from "../types";
import type { RawMatch } from "./utils";

interface RawMatchInput {
  category: DetectionCategory;
  label: string;
  value: string;
  start: number;
  confidence: ConfidenceLevel;
  reason: string;
  placeholderKey: string;
}

export function createRawMatch(input: RawMatchInput): RawMatch {
  return {
    ...input,
    end: input.start + input.value.length,
  };
}

export function indexOfCapturedValue(fullMatch: string, matchIndex: number, value: string): number {
  return matchIndex + fullMatch.lastIndexOf(value);
}
