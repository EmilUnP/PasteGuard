import { CATEGORY_META } from "../shared/categories";
import { redactText } from "../redaction";
import type { DetectionResult, RiskLevel } from "../types";
import { createBadge } from "./badge";
import { createMatchRow } from "./matchRow";
import { WARNING_STYLES } from "./warningStyles";

export type WarningDecision =
  | { action: "cancel" }
  | { action: "paste-original" }
  | { action: "paste-redacted"; text: string };

interface WarningOptions {
  originalText: string;
  result: DetectionResult;
}

const MAX_VISIBLE_MATCHES = 25;

function riskCopy(level: RiskLevel): string {
  if (level === "high") return "Higher chance this should stay private";
  if (level === "medium") return "Some of this may be private";
  return "A few items might be private";
}

function previewText(text: string): string {
  return text.length > 600 ? `${text.slice(0, 600)}…` : text;
}

export function showPasteWarning(options: WarningOptions): Promise<WarningDecision> {
  return new Promise((resolve) => {
    document.getElementById("pasteguard-warning-root")?.remove();

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const host = document.createElement("div");
    host.id = "pasteguard-warning-root";
    const shadow = host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = WARNING_STYLES;
    shadow.append(style);

    const selected = new Set(options.result.matches.map((match) => match.id));
    const dialog = document.createElement("dialog");
    dialog.className = "card";
    dialog.setAttribute("aria-labelledby", "pasteguard-title");
    dialog.setAttribute("aria-describedby", "pasteguard-subtitle");

    let settled = false;
    let confirmOriginal = false;

    const finish = (decision: WarningDecision) => {
      if (settled) return;
      settled = true;
      observer.disconnect();
      if (dialog.open) dialog.close();
      host.remove();
      previouslyFocused?.focus();
      resolve(decision);
    };

    const observer = new MutationObserver(() => {
      if (!host.isConnected && !settled) {
        document.documentElement.append(host);
        if (!dialog.open) dialog.showModal();
      }
    });

    const header = document.createElement("div");
    header.className = "header";
    const headingWrap = document.createElement("div");
    const brand = document.createElement("p");
    brand.className = "brand-line";
    brand.textContent = "PasteGuard";
    const title = document.createElement("h1");
    title.id = "pasteguard-title";
    title.textContent = "This paste may contain private information";
    const subtitle = document.createElement("p");
    subtitle.id = "pasteguard-subtitle";
    subtitle.className = "subtitle";
    subtitle.textContent = "Uncheck any item you want to keep in the cleaned text.";
    headingWrap.append(brand, title, subtitle);
    header.append(createBadge(), headingWrap);

    const meta = document.createElement("div");
    meta.className = "meta";

    const list = document.createElement("div");
    list.className = "list";
    const visibleMatches = options.result.matches.slice(0, MAX_VISIBLE_MATCHES);
    for (const match of visibleMatches) {
      list.append(createMatchRow(match, selected, updateSummary));
    }
    if (options.result.matches.length > MAX_VISIBLE_MATCHES) {
      const more = document.createElement("p");
      more.className = "hint";
      more.textContent = `${options.result.matches.length - MAX_VISIBLE_MATCHES} more items were found and will also be cleaned.`;
      list.append(more);
    }

    const previewLabel = document.createElement("div");
    previewLabel.className = "preview-label";
    previewLabel.textContent = "Preview of cleaned text";

    const preview = document.createElement("div");
    preview.className = "preview";

    const confirm = document.createElement("p");
    confirm.className = "confirm";
    confirm.hidden = true;
    confirm.setAttribute("role", "status");
    confirm.textContent =
      "Paste the original only if you trust this website with the unredacted text.";

    const note = document.createElement("p");
    note.className = "note";
    note.textContent = "Pattern checks can miss secrets or flag harmless text.";

    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Esc cancels. Enter pastes the cleaned text.";

    const actions = document.createElement("div");
    actions.className = "actions";

    const cancelButton = document.createElement("button");
    cancelButton.className = "ghost";
    cancelButton.type = "button";
    cancelButton.textContent = "Cancel";

    const originalButton = document.createElement("button");
    originalButton.className = "secondary";
    originalButton.type = "button";
    originalButton.textContent = "Paste original text";

    const redactButton = document.createElement("button");
    redactButton.className = "primary";
    redactButton.type = "button";
    redactButton.textContent = "Paste cleaned text";

    function currentRedaction() {
      return redactText(options.originalText, options.result.matches, {
        selectedMatchIds: [...selected],
      });
    }

    function updateSummary() {
      const selectedMatches = options.result.matches.filter((match) => selected.has(match.id));
      const categories = [
        ...new Set(selectedMatches.map((match) => CATEGORY_META[match.category].shortLabel)),
      ];
      meta.replaceChildren();

      const countPill = document.createElement("span");
      countPill.className = "pill";
      countPill.textContent = `${selectedMatches.length} item${selectedMatches.length === 1 ? "" : "s"} selected`;
      meta.append(countPill);

      const riskPill = document.createElement("span");
      riskPill.className = `pill risk-${options.result.riskLevel}`;
      riskPill.textContent = riskCopy(options.result.riskLevel);
      meta.append(riskPill);

      for (const category of categories) {
        const pill = document.createElement("span");
        pill.className = "pill";
        pill.textContent = category;
        meta.append(pill);
      }

      preview.textContent = previewText(currentRedaction().redactedText);
    }

    cancelButton.addEventListener("click", () => finish({ action: "cancel" }));
    originalButton.addEventListener("click", () => {
      if (options.result.riskLevel === "high" && !confirmOriginal) {
        confirmOriginal = true;
        confirm.hidden = false;
        originalButton.textContent = "Yes, paste original";
        confirm.scrollIntoView({ block: "nearest" });
        redactButton.focus();
        return;
      }
      finish({ action: "paste-original" });
    });
    redactButton.addEventListener("click", () =>
      finish({ action: "paste-redacted", text: currentRedaction().redactedText }),
    );

    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish({ action: "cancel" });
    });

    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.target === redactButton) return;
      if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement) && !(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
        finish({ action: "paste-redacted", text: currentRedaction().redactedText });
      }
    });

    actions.append(cancelButton, originalButton, redactButton);

    const body = document.createElement("div");
    body.className = "body";
    body.append(header, meta, list, previewLabel, preview, confirm, note, hint);
    dialog.append(body, actions);
    shadow.append(dialog);
    document.documentElement.append(host);
    observer.observe(document.documentElement, { childList: true });
    updateSummary();
    dialog.showModal();
    redactButton.focus();
  });
}
