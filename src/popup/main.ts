import { ALL_CATEGORIES } from "../shared/categories";
import { DEFAULT_SETTINGS } from "../shared/defaults";
import { isTrustedSite, loadSettings, normalizeHostname, saveSettings } from "../shared/storage";
import type { PasteGuardSettings } from "../types";
import { el } from "../ui/dom";
import { createLogo } from "../ui/logo";
import "../ui/page.css";

function getRoot(): HTMLElement {
  const element = document.querySelector<HTMLElement>("#root");
  if (!element) throw new Error("Popup root is missing.");
  return element;
}

const root = getRoot();

let settings: PasteGuardSettings = DEFAULT_SETTINGS;
let hostname: string | null = null;
let status = "Loading…";

async function currentHostname(): Promise<string | null> {
  if (typeof chrome === "undefined" || !chrome.tabs?.query) return null;
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tabs[0]?.url;
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return normalizeHostname(parsed.hostname);
  } catch {
    return null;
  }
}

async function persist(next: PasteGuardSettings): Promise<void> {
  settings = next;
  try {
    await saveSettings(next);
    status = "";
  } catch {
    status = "Settings could not be saved.";
  }
  render();
}

function render(): void {
  const trusted = hostname ? isTrustedSite(hostname, settings.trustedSites) : false;
  const protectionOn = settings.enabled && !trusted;
  const enabledCount = ALL_CATEGORIES.filter((category) => settings.categories[category]).length;
  const detail = trusted
    ? "Paste checks are skipped on this trusted website."
    : settings.enabled
      ? `${enabledCount} of ${ALL_CATEGORIES.length} checks are enabled.`
      : "Paste checks are off.";

  root.replaceChildren();
  root.className = "popup";

  const hero = document.createElement("header");
  hero.className = "hero";
  const brand = document.createElement("div");
  brand.className = "brand";
  const titles = document.createElement("div");
  titles.append(el("h1", undefined, "PasteGuard"), el("p", "tagline", "Check before you paste"));
  brand.append(createLogo(36), titles);
  const statusPill = document.createElement("span");
  statusPill.className = protectionOn ? "status" : "status paused";
  statusPill.textContent = protectionOn ? "Guarding" : "Paused";
  hero.append(brand, statusPill);

  const protection = document.createElement("section");
  protection.className = "card row";
  const protectionCopy = document.createElement("div");
  protectionCopy.append(
    el("strong", undefined, "Protection"),
    el("p", "muted", detail),
  );
  const toggle = document.createElement("button");
  toggle.className = "switch";
  toggle.type = "button";
  toggle.setAttribute("aria-pressed", String(settings.enabled));
  toggle.setAttribute("aria-label", settings.enabled ? "Turn protection off" : "Turn protection on");
  toggle.append(document.createElement("span"));
  toggle.addEventListener("click", () => void persist({ ...settings, enabled: !settings.enabled }));
  protection.append(protectionCopy, toggle);

  const site = document.createElement("section");
  site.className = "card";
  const siteLabel = document.createElement("p");
  siteLabel.className = "hint";
  siteLabel.textContent = "Current website";
  const siteName = document.createElement("strong");
  siteName.textContent = hostname ?? "Unavailable on this page";
  const siteHint = document.createElement("p");
  siteHint.className = "muted";
  siteHint.textContent = "Trusting a website skips checks here and on its subdomains.";
  site.append(siteLabel, siteName, siteHint);
  const trust = document.createElement("button");
  trust.className = "button quiet";
  trust.type = "button";
  trust.disabled = !hostname;
  trust.textContent = trusted ? "Stop trusting this website" : "Trust this website";
  trust.addEventListener("click", () => {
    if (!hostname) return;
    const trustedSites = trusted
      ? settings.trustedSites.filter((item) => item !== hostname)
      : [...settings.trustedSites, hostname];
    void persist({ ...settings, trustedSites });
  });
  site.append(trust);

  const privacy = document.createElement("section");
  privacy.className = "card muted";
  privacy.textContent = "PasteGuard checks text on your device without storing or sending it.";

  const open = document.createElement("button");
  open.className = "button primary";
  open.type = "button";
  open.textContent = "Open settings";
  open.addEventListener("click", () => {
    if (typeof chrome !== "undefined" && chrome.runtime?.openOptionsPage) {
      void chrome.runtime.openOptionsPage();
      return;
    }
    window.open("./settings.html", "_blank");
  });

  const body = document.createElement("div");
  body.className = "popup-body stack";
  body.append(protection, site, privacy, open);
  if (status) {
    const note = document.createElement("p");
    note.className = "muted";
    note.textContent = status;
    body.append(note);
  }
  root.append(hero, body);
}

void Promise.all([loadSettings(), currentHostname()])
  .then(([loaded, current]) => {
    settings = loaded;
    hostname = current;
    status = "";
    render();
  })
  .catch(() => {
    status = "Settings could not be loaded. Default protection is still on.";
    render();
  });
