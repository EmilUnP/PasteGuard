import { describe, expect, it } from "vitest";
import { isValidSeedPhrase } from "../src/detection/detectors/seedPhrase";
import { decodeBasicAuth, isValidIban, isValidIpv4, isValidIpv6, isValidSsn, luhnCheck } from "../src/detection/validators";
import { sha256 } from "../src/detection/sha256";

describe("validators", () => {
  it("validates Luhn checksums", () => {
    expect(luhnCheck("4111111111111111")).toBe(true);
    expect(luhnCheck("4111111111111112")).toBe(false);
  });

  it("validates IPv4 addresses", () => {
    expect(isValidIpv4("8.8.8.8")).toBe(true);
    expect(isValidIpv4("999.1.1.1")).toBe(false);
    expect(isValidIpv4("01.2.3.4")).toBe(false);
  });

  it("validates IPv6 addresses", () => {
    expect(isValidIpv6("2001:db8::1")).toBe(true);
    expect(isValidIpv6("::1")).toBe(true);
    expect(isValidIpv6("fe80::1ff:fe23:4567:890a")).toBe(true);
    expect(isValidIpv6("12:30:45")).toBe(false);
    expect(isValidIpv6("00:1A:2B:3C:4D:5E")).toBe(false);
  });

  it("validates IBANs with a checksum", () => {
    expect(isValidIban("DE89 3704 0044 0532 0130 00")).toBe(true);
    expect(isValidIban("DE00 3704 0044 0532 0130 00")).toBe(false);
  });

  it("validates SSN structure", () => {
    expect(isValidSsn("123-45-6789")).toBe(true);
    expect(isValidSsn("000-12-3456")).toBe(false);
    expect(isValidSsn("666-12-3456")).toBe(false);
  });

  it("decodes Basic auth tokens that contain a colon", () => {
    expect(decodeBasicAuth("dXNlcjpwYXNz")).toBe("user:pass");
    expect(decodeBasicAuth("not-valid")).toBeNull();
  });

  it("hashes with SHA-256 and validates BIP39 seed phrases", () => {
    const digest = [...sha256(new TextEncoder().encode("abc"))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    expect(digest).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(
      isValidSeedPhrase("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about".split(" ")),
    ).toBe(true);
    expect(
      isValidSeedPhrase("abandon ability able about above absent absorb abstract absurd abuse access accident".split(" ")),
    ).toBe(false);
  });
});
