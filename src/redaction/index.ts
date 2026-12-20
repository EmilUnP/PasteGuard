import { CATEGORY_META } from "../shared/categories";
import type { DetectionMatch, RedactOptions, RedactionResult } from "../types";

export function redactText(
  originalText: string,
  matches: DetectionMatch[],
  options: RedactOptions = {},
): RedactionResult {
  const selectedIds = options.selectedMatchIds ? new Set(options.selectedMatchIds) : null;
  const selectedMatches = matches
    .filter((match) => (selectedIds ? selectedIds.has(match.id) : true))
    .slice()
    .sort((left, right) => left.start - right.start);

  const counters = new Map<string, number>();
  const items = selectedMatches.map((match) => {
    const prefix = CATEGORY_META[match.category].placeholderPrefix;
    const nextCount = (counters.get(prefix) ?? 0) + 1;
    counters.set(prefix, nextCount);
    return {
      matchId: match.id,
      category: match.category,
      placeholder: `[${prefix}_${nextCount}]`,
      originalStart: match.start,
      originalEnd: match.end,
    };
  });

  let redactedText = originalText;
  for (let index = items.length - 1; index >= 0; index -= 1) {
    const item = items[index];
    redactedText =
      redactedText.slice(0, item.originalStart) +
      item.placeholder +
      redactedText.slice(item.originalEnd);
  }

  return { redactedText, items };
}
