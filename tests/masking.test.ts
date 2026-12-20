import { describe, expect, it } from "vitest";
import { maskValue } from "../src/detection/utils";

describe("masking", () => {
  it("hides most of an email address", () => {
    expect(maskValue("email", "jane.doe@example.com")).toBe("j•••@•••.com");
  });

  it("shows only the last four card digits", () => {
    expect(maskValue("credit_card", "4111 1111 1111 1111")).toBe("•••• •••• •••• 1111");
  });

  it("hides most of an SSN and IBAN", () => {
    expect(maskValue("ssn", "123-45-6789")).toBe("•••-••-6789");
    expect(maskValue("iban", "DE89 3704 0044 0532 0130 00")).toBe("DE••••3000");
  });

  it("hides the middle of a seed phrase", () => {
    expect(
      maskValue(
        "seed_phrase",
        "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about",
      ),
    ).toBe("abandon •••• about");
  });
});
