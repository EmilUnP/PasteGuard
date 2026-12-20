import { describe, expect, it } from "vitest";
import { detectSensitiveInfo } from "../src/detection";
import { luhnCheck } from "../src/detection/validators";
import { fakeAwsAccessKey, fakeGithubToken, fakeStripeTestKey } from "./fakeSecrets";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

const SAMPLE_PRIVATE_KEY = `-----BEGIN RSA PRIVATE KEY-----
MIIEowIBAAKCAQEAexamplekeymaterialthatisnotrealbutlongenough
-----END RSA PRIVATE KEY-----`;

describe("email detection", () => {
  it("detects a standard email address", () => {
    const result = detectSensitiveInfo("Contact me at jane.doe@example.com please.");
    expect(result.matches).toHaveLength(1);
    expect(result.matches[0]?.category).toBe("email");
    expect(result.matches[0]?.value).toBe("jane.doe@example.com");
  });

  it("detects multiple emails", () => {
    const result = detectSensitiveInfo("Send to a@example.com and b.team@company.org");
    expect(result.matches.filter((match) => match.category === "email")).toHaveLength(2);
  });
});

describe("phone detection", () => {
  it("detects formatted US numbers", () => {
    const result = detectSensitiveInfo("Call me at (415) 555-0134 tomorrow.");
    expect(result.matches.some((match) => match.category === "phone")).toBe(true);
  });

  it("detects international formats", () => {
    const result = detectSensitiveInfo("Office: +44 20 7946 0958");
    expect(result.matches.some((match) => match.category === "phone")).toBe(true);
  });

  it("does not flag short ordinary numbers", () => {
    const result = detectSensitiveInfo("Order 12345 shipped in 2024.");
    expect(result.matches.filter((match) => match.category === "phone")).toHaveLength(0);
  });
});

describe("credit card validation", () => {
  it("accepts a Luhn-valid Visa test number", () => {
    expect(luhnCheck("4111111111111111")).toBe(true);
    const result = detectSensitiveInfo("Card: 4111 1111 1111 1111");
    expect(result.matches.some((match) => match.category === "credit_card")).toBe(true);
  });

  it("rejects numbers that fail the checksum", () => {
    expect(luhnCheck("4111111111111112")).toBe(false);
    const result = detectSensitiveInfo("Card: 4111 1111 1111 1112");
    expect(result.matches.filter((match) => match.category === "credit_card")).toHaveLength(0);
  });
});

describe("API key detection", () => {
  it("detects a Stripe-style secret key", () => {
    const result = detectSensitiveInfo(`key=${fakeStripeTestKey}`);
    expect(result.matches.some((match) => match.category === "api_key")).toBe(true);
  });

  it("detects a GitHub personal access token", () => {
    const token = fakeGithubToken;
    const result = detectSensitiveInfo(`token ${token}`);
    expect(result.matches.some((match) => match.category === "api_key")).toBe(true);
  });
});

describe("JWT detection", () => {
  it("detects a JWT-like token with a valid header", () => {
    const result = detectSensitiveInfo(`Authorization: Bearer ${SAMPLE_JWT}`);
    expect(result.matches.some((match) => match.category === "jwt")).toBe(true);
  });

  it("ignores dotted strings that are not JWTs", () => {
    const result = detectSensitiveInfo("file.name.with.dots and aaa.bbb.ccc");
    expect(result.matches.filter((match) => match.category === "jwt")).toHaveLength(0);
  });
});

describe("private key detection", () => {
  it("detects a private key block", () => {
    const result = detectSensitiveInfo(SAMPLE_PRIVATE_KEY);
    expect(result.matches.some((match) => match.category === "private_key")).toBe(true);
  });
});

describe("password-like assignments", () => {
  it("detects password assignments", () => {
    const result = detectSensitiveInfo('password = "correct-horse-battery"');
    expect(result.matches.some((match) => match.category === "password")).toBe(true);
    expect(result.matches.find((match) => match.category === "password")?.value).toBe(
      "correct-horse-battery",
    );
  });

  it("ignores password placeholders", () => {
    const result = detectSensitiveInfo("password: your_password");
    expect(result.matches.filter((match) => match.category === "password")).toHaveLength(0);
  });
});

describe("cloud key detection", () => {
  it("detects an AWS access key id", () => {
    const result = detectSensitiveInfo(fakeAwsAccessKey);
    expect(result.matches.some((match) => match.category === "cloud_key")).toBe(true);
  });
});

describe("IPv4 detection", () => {
  it("detects a public IPv4 address", () => {
    const result = detectSensitiveInfo("Server is at 8.8.8.8");
    expect(result.matches.some((match) => match.category === "ipv4")).toBe(true);
  });

  it("ignores version-like dotted numbers", () => {
    const result = detectSensitiveInfo("Upgrade to version 1.2.3.4 today");
    expect(result.matches.filter((match) => match.category === "ipv4")).toHaveLength(0);
  });
});

describe("false positives and edge cases", () => {
  it("does not flag ordinary long strings as secrets", () => {
    const result = detectSensitiveInfo(
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 is just a long string.",
    );
    expect(result.matches).toHaveLength(0);
  });

  it("handles empty and malformed input", () => {
    expect(detectSensitiveInfo("").matches).toHaveLength(0);
    expect(detectSensitiveInfo("   ").matches).toHaveLength(0);
    expect(detectSensitiveInfo(null).error).toBeTruthy();
  });

  it("respects disabled detection categories", () => {
    const result = detectSensitiveInfo("Email jane.doe@example.com", {
      enabledCategories: { email: false },
    });
    expect(result.matches.filter((match) => match.category === "email")).toHaveLength(0);
  });

  it("finds multiple sensitive matches in one text", () => {
    const result = detectSensitiveInfo(
      `Email jane.doe@example.com, phone (415) 555-0134, card 4111 1111 1111 1111, ip 8.8.8.8, token ${SAMPLE_JWT}`,
    );
    const categories = new Set(result.matches.map((match) => match.category));
    expect(categories.has("email")).toBe(true);
    expect(categories.has("phone")).toBe(true);
    expect(categories.has("credit_card")).toBe(true);
    expect(categories.has("ipv4")).toBe(true);
    expect(categories.has("jwt")).toBe(true);
  });

  it("does not treat every code identifier as a secret", () => {
    const snippet = `
      const userId = "abc123xyz";
      const version = "1.2.3";
      function greet(name) { return "hello " + name; }
    `;
    const result = detectSensitiveInfo(snippet);
    expect(result.matches.filter((match) => match.category === "api_key")).toHaveLength(0);
    expect(result.matches.filter((match) => match.category === "jwt")).toHaveLength(0);
  });

  it("skips ordinary prose quickly", () => {
    const result = detectSensitiveInfo("The meeting is at noon in the main room.");
    expect(result.matches).toHaveLength(0);
  });

  it("finishes a large ordinary paste without hanging", () => {
    const started = Date.now();
    const result = detectSensitiveInfo("safe text ".repeat(20_000));
    expect(result.matches).toHaveLength(0);
    expect(Date.now() - started).toBeLessThan(250);
  });
});
