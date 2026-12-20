import { describe, expect, it } from "vitest";
import { detectSensitiveInfo } from "../src/detection";
import { fakeAwsAccessKey, fakeAwsSecretKey, fakeStripeWebhook } from "./fakeSecrets";
import { isValidIpv6 } from "../src/detection/validators";

describe("accuracy improvements", () => {
  it("detects JSON password fields", () => {
    const result = detectSensitiveInfo('{"password": "hunter2-secret"}');
    expect(result.matches.some((match) => match.category === "password" && match.value === "hunter2-secret")).toBe(true);
  });

  it("detects quoted passwords that contain spaces", () => {
    const result = detectSensitiveInfo('password: "my secret pass"');
    expect(result.matches.some((match) => match.category === "password" && match.value === "my secret pass")).toBe(true);
  });

  it("stops connection-string passwords at the next delimiter", () => {
    const result = detectSensitiveInfo("Server=db;Password=Sup3rSecret!;");
    expect(result.matches.find((match) => match.category === "password")?.value).toBe("Sup3rSecret!");
  });

  it("does not treat an IMEI as a payment card", () => {
    const result = detectSensitiveInfo("IMEI 490154203237518");
    expect(result.matches.filter((match) => match.category === "credit_card")).toHaveLength(0);
  });

  it("still detects an unlabeled Visa test number", () => {
    const result = detectSensitiveInfo("Card 4111111111111111");
    expect(result.matches.some((match) => match.category === "credit_card")).toBe(true);
  });

  it("detects IPv6 addresses", () => {
    expect(isValidIpv6("2001:db8::1")).toBe(true);
    expect(isValidIpv6("::1")).toBe(true);
    expect(isValidIpv6("12:30:45")).toBe(false);

    const documented = detectSensitiveInfo("Server is at 2001:db8::1");
    expect(documented.matches.some((match) => match.category === "ipv4" && match.value === "2001:db8::1")).toBe(true);

    const loopback = detectSensitiveInfo("Use loopback ::1 for local tests");
    expect(loopback.matches.some((match) => match.value === "::1")).toBe(true);
  });

  it("does not treat clock times or MAC addresses as IPv6", () => {
    expect(detectSensitiveInfo("Standup is at 12:30:45").matches.filter((match) => match.category === "ipv4")).toHaveLength(0);
    expect(detectSensitiveInfo("Adapter 00:1A:2B:3C:4D:5E").matches.filter((match) => match.category === "ipv4")).toHaveLength(0);
  });

  it("detects labeled API keys and bearer tokens", () => {
    const labeled = detectSensitiveInfo("api_key=abcd1234efgh5678");
    expect(labeled.matches.some((match) => match.category === "api_key")).toBe(true);

    const jsonLabeled = detectSensitiveInfo('{"api_key":"abcd1234efgh5678"}');
    expect(jsonLabeled.matches.some((match) => match.category === "api_key" && match.value === "abcd1234efgh5678")).toBe(true);

    const bearer = detectSensitiveInfo("Authorization: Bearer abcdefghijklmnopqrstuvwxyz123456");
    expect(bearer.matches.some((match) => match.category === "api_key")).toBe(true);
  });

  it("detects Stripe webhook secrets", () => {
    const result = detectSensitiveInfo(fakeStripeWebhook);
    expect(result.matches.some((match) => match.category === "api_key")).toBe(true);
  });

  it("detects PGP and OpenSSH private key headers", () => {
    expect(
      detectSensitiveInfo("-----BEGIN PGP PRIVATE KEY BLOCK-----").matches.some((match) => match.category === "private_key"),
    ).toBe(true);
    expect(
      detectSensitiveInfo("-----BEGIN OPENSSH PRIVATE KEY-----").matches.some((match) => match.category === "private_key"),
    ).toBe(true);
  });

  it("detects compact phone numbers when a phone label is present", () => {
    const result = detectSensitiveInfo("Call 4155550134 after lunch");
    expect(result.matches.some((match) => match.category === "phone")).toBe(true);
  });

  it("detects international numbers that use a spaced 00 prefix", () => {
    const result = detectSensitiveInfo("Dial 00 44 20 7946 0958 from the hotel.");
    expect(result.matches.some((match) => match.category === "phone")).toBe(true);
  });

  it("still ignores unlabeled compact digit strings", () => {
    const result = detectSensitiveInfo("Reference 4155550134 is internal");
    expect(result.matches.filter((match) => match.category === "phone")).toHaveLength(0);
  });

  it("detects unquoted passwords that contain spaces", () => {
    const result = detectSensitiveInfo("password = my secret");
    expect(result.matches.some((match) => match.category === "password" && match.value === "my secret")).toBe(true);
  });

  it("detects passwords written in prose", () => {
    const result = detectSensitiveInfo("My password is hunter2-secret");
    expect(result.matches.some((match) => match.category === "password" && match.value === "hunter2-secret")).toBe(true);
  });

  it("ignores ordinary password prose", () => {
    const result = detectSensitiveInfo("The password is required before you continue.");
    expect(result.matches.filter((match) => match.category === "password")).toHaveLength(0);
  });

  it("detects passwords inside connection URLs", () => {
    const postgres = detectSensitiveInfo("postgres://user:Sup3rSecret@localhost:5432/app");
    expect(postgres.matches.some((match) => match.category === "password" && match.value === "Sup3rSecret")).toBe(true);

    const mongo = detectSensitiveInfo("mongodb+srv://admin:Sup3rSecret@cluster.example.net/app");
    expect(mongo.matches.some((match) => match.category === "password" && match.value === "Sup3rSecret")).toBe(true);
    expect(mongo.matches.filter((match) => match.category === "email")).toHaveLength(0);
  });

  it("detects Basic auth credentials", () => {
    const result = detectSensitiveInfo("Authorization: Basic dXNlcjpwYXNz");
    expect(result.matches.some((match) => match.category === "password" && match.value === "dXNlcjpwYXNz")).toBe(true);
  });

  it("detects labeled refresh tokens and authenticator secrets", () => {
    const refresh = detectSensitiveInfo("refresh_token=abcd1234efgh5678");
    expect(refresh.matches.some((match) => match.category === "api_key")).toBe(true);

    const otp = detectSensitiveInfo("otpauth://totp/Example:alice?secret=JBSWY3DPEHPK3PXP&issuer=Example");
    expect(otp.matches.some((match) => match.category === "api_key" && match.value === "JBSWY3DPEHPK3PXP")).toBe(true);
  });

  it("detects UK mobile numbers and labeled phone numbers", () => {
    expect(detectSensitiveInfo("Call 07911 123456 after lunch").matches.some((match) => match.category === "phone")).toBe(
      true,
    );
    expect(
      detectSensitiveInfo("phone number 07911 123456").matches.some((match) => match.category === "phone"),
    ).toBe(true);
  });

  it("detects SSNs and IBANs", () => {
    const ssn = detectSensitiveInfo("SSN 123-45-6789");
    expect(ssn.matches.some((match) => match.category === "ssn" && match.value === "123-45-6789")).toBe(true);

    const iban = detectSensitiveInfo("IBAN DE89 3704 0044 0532 0130 00");
    expect(iban.matches.some((match) => match.category === "iban")).toBe(true);
    expect(iban.matches.filter((match) => match.category === "phone")).toHaveLength(0);
  });

  it("detects checksum-valid seed phrases, Wi-Fi QR passwords, and nearby AWS secrets", () => {
    const seed = detectSensitiveInfo(
      "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about",
    );
    expect(seed.matches.some((match) => match.category === "seed_phrase")).toBe(true);

    const wifi = detectSensitiveInfo("WIFI:T:WPA;S:HomeNet;P:SuperSecretWifi;;");
    expect(wifi.matches.some((match) => match.category === "password" && match.value === "SuperSecretWifi")).toBe(true);

    const aws = detectSensitiveInfo(`${fakeAwsAccessKey}\n${fakeAwsSecretKey}`);
    expect(aws.matches.some((match) => match.category === "cloud_key" && match.value.includes("wJalrXUtnFEMI"))).toBe(
      true,
    );

    expect(detectSensitiveInfo("BEGIN RSA PRIVATE KEY").matches.some((match) => match.category === "private_key")).toBe(
      true,
    );
    expect(detectSensitiveInfo("Contact user@localhost for the local API").matches.some((match) => match.category === "email")).toBe(
      true,
    );
  });

  it("ignores ordinary word lists that are not valid seed phrases", () => {
    const result = detectSensitiveInfo(
      "abandon ability able about above absent absorb abstract absurd abuse access accident",
    );
    expect(result.matches.filter((match) => match.category === "seed_phrase")).toHaveLength(0);
  });

  it("ignores invalid SSNs and IBANs", () => {
    expect(detectSensitiveInfo("SSN 000-12-3456").matches.filter((match) => match.category === "ssn")).toHaveLength(0);
    expect(
      detectSensitiveInfo("IBAN DE00 3704 0044 0532 0130 00").matches.filter((match) => match.category === "iban"),
    ).toHaveLength(0);
  });
});
