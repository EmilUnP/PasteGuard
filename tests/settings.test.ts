import { describe, expect, it } from "vitest";
import {
  isTrustedSite,
  isValidHostname,
  mergeSettings,
  normalizeHostname,
} from "../src/shared/storage";

describe("settings helpers", () => {
  it("fills missing settings with defaults", () => {
    const settings = mergeSettings({ enabled: false });
    expect(settings.enabled).toBe(false);
    expect(settings.categories.email).toBe(true);
    expect(settings.categories.ssn).toBe(true);
    expect(settings.categories.iban).toBe(true);
    expect(settings.categories.seed_phrase).toBe(true);
    expect(settings.trustedSites).toEqual([]);
  });

  it("normalizes trusted hostnames", () => {
    expect(normalizeHostname(" Example.COM. ")).toBe("example.com");
    expect(isTrustedSite("mail.example.com", ["example.com"])).toBe(true);
    expect(isTrustedSite("example.net", ["example.com"])).toBe(false);
  });

  it("accepts only valid trusted hostnames", () => {
    expect(isValidHostname("mail.example.com")).toBe(true);
    expect(isValidHostname("localhost")).toBe(true);
    expect(isValidHostname("not a host")).toBe(false);
    expect(isValidHostname("javascript:alert(1)")).toBe(false);
    expect(mergeSettings({ trustedSites: ["example.com", "???", "https://docs.example.com/path"] }).trustedSites).toEqual([
      "example.com",
      "docs.example.com",
    ]);
  });
});
