import { createRawMatch } from "../matchFactory";
import { collectRegexMatches, type RawMatch } from "../utils";
import {
  isPrivateOrReservedIpv4,
  isPrivateOrReservedIpv6,
  isValidIpv4,
  isValidIpv6,
} from "../validators";

const IPV4_REGEX = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const IPV6_REGEX =
  /(?<![0-9A-Fa-f:])(?:[0-9A-Fa-f]{0,4}:){2,7}(?:(?:\d{1,3}\.){3}\d{1,3}|[0-9A-Fa-f]{0,4})(?![0-9A-Fa-f:])/g;

function detectIpv4Addresses(text: string): RawMatch[] {
  return collectRegexMatches(text, IPV4_REGEX, (match) => {
    const value = match[0];
    if (!isValidIpv4(value)) return null;

    const prefix = text.slice(Math.max(0, match.index - 12), match.index).toLowerCase();
    if (/(?:^|[^a-z])v(?:ersion)?\s*$/.test(prefix) || /version\s*[:=]?\s*$/.test(prefix)) {
      return null;
    }

    const reserved = isPrivateOrReservedIpv4(value);
    return createRawMatch({
      category: "ipv4",
      label: "IP address",
      value,
      start: match.index,
      confidence: reserved ? "medium" : "high",
      reason: reserved
        ? "This looks like a local or reserved IP address."
        : "This looks like an IP address.",
      placeholderKey: "IP_ADDRESS",
    });
  });
}

function detectIpv6Addresses(text: string): RawMatch[] {
  return collectRegexMatches(text, IPV6_REGEX, (match) => {
    const value = match[0];
    if (!isValidIpv6(value)) return null;
    if (!value.includes("::") && value.split(":").length !== 8) return null;

    const reserved = isPrivateOrReservedIpv6(value);
    return createRawMatch({
      category: "ipv4",
      label: "IP address",
      value,
      start: match.index,
      confidence: reserved ? "medium" : "high",
      reason: reserved
        ? "This looks like a local or reserved IPv6 address."
        : "This looks like an IPv6 address.",
      placeholderKey: "IP_ADDRESS",
    });
  });
}

export function detectIpv4(text: string): RawMatch[] {
  return [...detectIpv4Addresses(text), ...detectIpv6Addresses(text)];
}
