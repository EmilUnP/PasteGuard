import { describe, expect, it } from "vitest";
import { detectSensitiveInfo } from "../src/detection";
import {
  fakeAwsAccessKey,
  fakeAwsSecretKey,
  fakeGithubToken,
  fakeOpenaiKey,
  fakeOpenaiProjectKey,
  fakeOpensshKey,
  fakeSlackAppToken,
  fakeSlackWebhook,
  fakeStripeWebhook,
  fakeTelegramToken,
} from "./fakeSecrets";

const SHOULD_WARN = [
  "Please write to jane.doe@example.com",
  "Call (415) 555-0134 after lunch",
  "Use 4111 1111 1111 1111 for the test payment",
  "Email jane.doe@example.com, server 8.8.8.8, password: hunter2-secret",
  '{"db":{"password":"hunter2-secret"},"api_key":"abcd1234efgh5678"}',
  'password: "my secret pass"',
  "Server=db.internal;Password=Sup3rSecret!;Uid=app;",
  "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
  `token ${fakeGithubToken}`,
  `openai ${fakeOpenaiProjectKey}`,
  fakeSlackWebhook,
  fakeStripeWebhook,
  `${fakeAwsAccessKey}\nAWS_SECRET_ACCESS_KEY=${fakeAwsSecretKey}`,
  "AccountKey=abcdefghijklmnopqrstuvwxyz0123456789ABCD==",
  fakeOpensshKey,
  "Hi team,\nPlease contact Jane.Doe+ops@sub.example.co.uk or call +1 (415) 555-0134.\nThe staging box is 10.0.0.8.\nThanks",
  `OPENAI_API_KEY=${fakeOpenaiKey}\nDATABASE_URL=Server=db.internal;Password=Sup3rSecret!;Uid=app;\nAWS_ACCESS_KEY_ID=${fakeAwsAccessKey}`,
  "DEBUG user=jane.doe@example.com ip=10.0.0.8 card=4111111111111111 status=ok",
  "service: billing\npassword: hunter2-secret\napi_key: abcd1234efgh5678\nlisten: 2001:db8::1",
  "Dial 00 44 20 7946 0958 from the hotel.",
  "Contact <jane.doe@example.com>, then call +1 (415) 555-0134.",
  "Please write to Jane.Doe+ops@sub.example.co.uk.",
  "mailto:jane.doe@example.com?subject=Hello",
  "Use 3782 822463 10005 for the Amex test payment",
  "Card 4111-1111-1111-1111",
  "Primary 2001:db8::1\nLink-local fe80::1ff:fe23:4567:890a\nMapped ::ffff:192.0.2.10",
  "Notes from the review meeting. Temporary admin password: hunter2-secret.",
  "password = my secret",
  "My password is hunter2-secret",
  "postgres://user:Sup3rSecret@localhost:5432/app",
  "mongodb+srv://admin:Sup3rSecret@cluster.example.net/app",
  "Authorization: Basic dXNlcjpwYXNz",
  "refresh_token=abcd1234efgh5678",
  "otpauth://totp/Example:alice?secret=JBSWY3DPEHPK3PXP&issuer=Example",
  "Call 07911 123456 after lunch",
  "SSN 123-45-6789",
  "IBAN DE89 3704 0044 0532 0130 00",
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about",
  "WIFI:T:WPA;S:HomeNet;P:SuperSecretWifi;;",
  `${fakeAwsAccessKey}\n${fakeAwsSecretKey}`,
  "Contact user@localhost for the local API",
  fakeSlackAppToken,
  `Bot token ${fakeTelegramToken}`,
];

const SHOULD_STAY_QUIET = [
  "The meeting is at noon in room 4.",
  "Upgrade to version 1.2.3.4 today",
  "IMEI 490154203237518",
  "Standup is at 12:30:45",
  "Adapter 00:1A:2B:3C:4D:5E",
  "ISBN 978-3-16-148410-0",
  "password: your_password",
  "Reference 4155550134 is internal",
  "id 550e8400-e29b-41d4-a716-446655440000",
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  "2024-12-19T12:30:45Z See https://example.com/docs/v1.2.3 for details",
  "The quarterly planning notes are ready for review. Please read the agenda, add comments, and bring questions to Friday's meeting. No credentials are included in this message.",
  "The password is required before you continue.",
  "SSN 000-12-3456",
  "IBAN DE00 3704 0044 0532 0130 00",
  "abandon ability able about above absent absorb abstract absurd abuse access accident",
  "Reference 123456:notes stays a normal note",
];

describe("demo hard samples", () => {
  it.each(SHOULD_WARN)("warns for %s", (sample) => {
    expect(detectSensitiveInfo(sample).matches.length).toBeGreaterThan(0);
  });

  it.each(SHOULD_STAY_QUIET)("stays quiet for %s", (sample) => {
    expect(detectSensitiveInfo(sample).matches).toHaveLength(0);
  });

  it("finds both the JSON password and the JSON API key", () => {
    const result = detectSensitiveInfo('{"db":{"password":"hunter2-secret"},"api_key":"abcd1234efgh5678"}');
    const categories = new Set(result.matches.map((match) => match.category));
    expect(categories.has("password")).toBe(true);
    expect(categories.has("api_key")).toBe(true);
  });
});
