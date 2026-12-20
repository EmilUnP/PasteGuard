import { ALL_CATEGORIES, CATEGORY_META } from "../shared/categories";
import { DEFAULT_SETTINGS } from "../shared/defaults";
import { isValidHostname, loadSettings, normalizeHostname, saveSettings } from "../shared/storage";
import { APP_VERSION } from "../shared/version";
import type { PasteGuardSettings } from "../types";
import { el } from "../ui/dom";
import { createLogo } from "../ui/logo";
import "../ui/page.css";

type SettingsTab = "settings" | "privacy" | "about";

function getRoot(): HTMLElement {
  const element = document.querySelector<HTMLElement>("#root");
  if (!element) throw new Error("Settings root is missing.");
  return element;
}

const root = getRoot();

let settings: PasteGuardSettings = DEFAULT_SETTINGS;
let tab: SettingsTab = "settings";
let siteInput = "";
let siteError = "";
let savedMessage = "";

async function persist(next: PasteGuardSettings): Promise<void> {
  settings = next;
  try {
    await saveSettings(next);
    savedMessage = "Saved";
  } catch {
    savedMessage = "Could not save";
  }
  render();
  window.setTimeout(() => {
    savedMessage = "";
    render();
  }, 1400);
}

function renderSettings(): HTMLElement {
  const panel = document.createElement("div");
  panel.className = "stack";
  const enabledCount = ALL_CATEGORIES.filter((category) => settings.categories[category]).length;

  const protection = document.createElement("section");
  protection.className = "card row";
  const protectionCopy = document.createElement("div");
  protectionCopy.append(
    el("h2", undefined, "Protection"),
    el("p", "muted", "Check text for sensitive information when you paste or drop it."),
  );
  const toggle = document.createElement("button");
  toggle.className = "button primary";
  toggle.type = "button";
  toggle.textContent = settings.enabled ? "On" : "Off";
  if (!settings.enabled) toggle.className = "button quiet";
  toggle.addEventListener("click", () => void persist({ ...settings, enabled: !settings.enabled }));
  protection.append(protectionCopy, toggle);

  const categories = document.createElement("section");
  categories.className = "card stack";
  categories.append(
    el("h2", undefined, "What to check for"),
    el("p", "muted", `${enabledCount} of ${ALL_CATEGORIES.length} checks are enabled.`),
  );
  for (const category of ALL_CATEGORIES) {
    const meta = CATEGORY_META[category];
    const label = document.createElement("label");
    label.className = "check";
    const copy = document.createElement("span");
    copy.append(el("strong", undefined, meta.label), el("span", "muted", meta.description));
    label.append(copy);
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = settings.categories[category];
    input.addEventListener("change", () => {
      void persist({
        ...settings,
        categories: { ...settings.categories, [category]: input.checked },
      });
    });
    label.append(input);
    categories.append(label);
  }

  const sites = document.createElement("section");
  sites.className = "card";
  sites.append(
    el("h2", undefined, "Trusted websites"),
    el("p", "muted", "Paste checks are skipped on trusted websites and their subdomains."),
  );
  const field = document.createElement("div");
  field.className = "field";
  const input = document.createElement("input");
  input.value = siteInput;
  input.placeholder = "example.com";
  input.setAttribute("aria-invalid", String(Boolean(siteError)));
  input.addEventListener("input", () => {
    siteInput = input.value;
    if (!siteError) return;
    siteError = "";
    input.setAttribute("aria-invalid", "false");
    sites.querySelector(".error")?.remove();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSite();
    }
  });
  const add = document.createElement("button");
  add.className = "button primary";
  add.type = "button";
  add.textContent = "Add";
  add.addEventListener("click", addSite);
  field.append(input, add);
  sites.append(field);
  if (siteError) {
    const error = document.createElement("p");
    error.className = "error";
    error.textContent = siteError;
    sites.append(error);
  }
  const list = document.createElement("div");
  list.className = "stack";
  if (settings.trustedSites.length === 0) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = "No trusted websites yet.";
    list.append(empty);
  }
  for (const site of settings.trustedSites) {
    const row = document.createElement("div");
    row.className = "site";
    row.append(document.createTextNode(site));
    const remove = document.createElement("button");
    remove.className = "button quiet";
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => {
      void persist({ ...settings, trustedSites: settings.trustedSites.filter((item) => item !== site) });
    });
    row.append(remove);
    list.append(row);
  }
  sites.append(list);

  const reset = document.createElement("section");
  reset.className = "card";
  reset.append(
    el("h2", undefined, "Reset"),
    el("p", "muted", "Restore default protection settings and clear the trusted website list."),
  );
  const resetButton = document.createElement("button");
  resetButton.className = "button quiet";
  resetButton.type = "button";
  resetButton.textContent = "Reset to defaults";
  resetButton.addEventListener("click", () => {
    void persist({ ...DEFAULT_SETTINGS, categories: { ...DEFAULT_SETTINGS.categories }, trustedSites: [] });
  });
  reset.append(resetButton);

  panel.append(protection, categories, sites, reset);
  return panel;
}

function addSite(): void {
  const hostname = normalizeHostname(siteInput);
  if (!isValidHostname(hostname)) {
    siteError = "Enter a valid website name, such as mail.example.com.";
    render();
    return;
  }
  siteInput = "";
  siteError = "";
  if (settings.trustedSites.includes(hostname)) {
    render();
    return;
  }
  void persist({ ...settings, trustedSites: [...settings.trustedSites, hostname] });
}

function renderStatic(title: string, paragraphs: string[]): HTMLElement {
  const section = el("section", "card stack");
  section.append(el("h2", undefined, title));
  for (const paragraph of paragraphs) {
    section.append(el("p", undefined, paragraph));
  }
  return section;
}

function render(): void {
  root.replaceChildren();
  root.className = "page";

  const header = document.createElement("header");
  header.className = "hero";
  const brand = document.createElement("div");
  brand.className = "brand";
  const titles = document.createElement("div");
  titles.append(el("h1", undefined, "PasteGuard"), el("p", "tagline", "Check before you paste"));
  brand.append(createLogo(40), titles);
  header.append(brand);
  if (savedMessage) {
    const saved = document.createElement("span");
    saved.className = "saved";
    saved.textContent = savedMessage;
    header.append(saved);
  }

  const nav = document.createElement("nav");
  nav.className = "tabs";
  nav.setAttribute("aria-label", "Settings sections");
  for (const item of [
    ["settings", "Settings"],
    ["privacy", "Privacy"],
    ["about", "About"],
  ] as const) {
    const button = document.createElement("button");
    button.className = "tab";
    button.type = "button";
    button.textContent = item[1];
    if (tab === item[0]) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => {
      tab = item[0];
      render();
    });
    nav.append(button);
  }

  const content =
    tab === "settings"
      ? renderSettings()
      : tab === "privacy"
        ? renderStatic("Privacy", [
            "Text is checked on your device when you paste or drop it. PasteGuard does not send pasted text or store clipboard contents or detected values.",
            "Only extension settings are saved in Chrome’s local storage.",
            "Pattern checks can miss secrets or flag harmless text.",
            "Privacy policy: https://github.com/EmilUnP/PasteGuard/blob/main/PRIVACY.md",
          ])
        : renderStatic("About PasteGuard", [
            `Version ${APP_VERSION}`,
            "Checks pasted and dropped text for sensitive information.",
            "Developed by Emil Talıbov.",
            "Source: https://github.com/EmilUnP/PasteGuard",
          ]);

  const body = document.createElement("div");
  body.className = "page-body";
  body.append(nav, content);
  root.append(header, body);
}

void loadSettings()
  .then((loaded) => {
    settings = loaded;
    render();
  })
  .catch(() => {
    savedMessage = "Settings could not be loaded.";
    render();
  });
