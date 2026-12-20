import { CATEGORY_META } from "../shared/categories";
import { maskValue } from "../detection/utils";
import type { DetectionMatch } from "../types";

export function createMatchRow(
  match: DetectionMatch,
  selected: Set<string>,
  onChange: () => void,
): HTMLElement {
  const row = document.createElement("label");
  row.className = "item";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = selected.has(match.id);
  checkbox.setAttribute("aria-label", `Clean ${CATEGORY_META[match.category].shortLabel}`);
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) selected.add(match.id);
    else selected.delete(match.id);
    onChange();
  });

  const details = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = CATEGORY_META[match.category].shortLabel;
  const masked = document.createElement("span");
  masked.textContent = maskValue(match.category, match.value);
  const reason = document.createElement("small");
  reason.textContent = `${match.reason} Confidence: ${match.confidence}.`;

  details.append(title, masked, reason);
  row.append(checkbox, details);
  return row;
}
