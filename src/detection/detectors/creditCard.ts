import { createRawMatch } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";
import { digitsOnly, isKnownCardBrand, luhnCheck, nearbyText } from "../validators";

const CARD_REGEX = /\b(?:\d[ -]?){12,18}\d\b/g;
const CARD_CONTEXT = /\b(?:card|visa|mastercard|amex|american express|discover|jcb|unionpay|payment|cvv|cvc|pan)\b/;
const IMEI_CONTEXT = /\bimei\b/;

export function detectCreditCards(text: string): RawMatch[] {
  return collectRegexMatches(text, CARD_REGEX, (match) => {
    const value = match[0].trim();
    const digits = digitsOnly(value);
    if (!luhnCheck(digits)) return null;

    const start = match.index;
    const end = match.index + match[0].length;
    const context = nearbyText(text, start, end);
    if (IMEI_CONTEXT.test(context)) return null;

    const formatted = /[ -]/.test(value);
    const knownBrand = isKnownCardBrand(digits);
    if (!knownBrand && !formatted && !CARD_CONTEXT.test(context)) {
      return null;
    }

    return createRawMatch({
      category: "credit_card",
      label: "Payment card number",
      value,
      start,
      confidence: knownBrand || formatted ? "high" : "medium",
      reason: knownBrand
        ? "This looks like a payment card number and passes a checksum check."
        : formatted
          ? "This formatted number passes a payment-card checksum check."
          : "This number passes a payment-card checksum and appears next to card wording.",
      placeholderKey: "CARD",
    });
  });
}
