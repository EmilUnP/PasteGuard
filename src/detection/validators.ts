export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function luhnCheck(value: string): boolean {
  const digits = digitsOnly(value);
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function isKnownCardBrand(digits: string): boolean {
  if (/^4\d{12}(\d{3}|\d{6})?$/.test(digits)) return true;
  if (/^5[1-5]\d{14}$/.test(digits)) return true;
  if (/^2(2[2-9]\d{2}|[3-6]\d{3}|7[01]\d{2}|720\d{2})\d{12}$/.test(digits)) return true;
  if (/^3[47]\d{13}$/.test(digits)) return true;
  if (/^3(0[0-5]|[68]\d)\d{11}$/.test(digits)) return true;
  if (/^6(?:011|5\d{2}|4[4-9]\d)\d{12,15}$/.test(digits)) return true;
  if (/^35(2[89]|[3-8]\d)\d{12,15}$/.test(digits)) return true;
  if (/^62\d{14,17}$/.test(digits)) return true;
  return false;
}

export function isValidIpv4(value: string): boolean {
  const parts = value.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    if (part.length > 1 && part.startsWith("0")) return false;
    const numeric = Number(part);
    return numeric >= 0 && numeric <= 255;
  });
}

export function isPrivateOrReservedIpv4(value: string): boolean {
  const [a, b] = value.split(".").map(Number);
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 169 && b === 254) return true;
  if (a >= 224) return true;
  return false;
}

function parseIpv6Groups(side: string): string[] | null {
  if (side === "") return [];
  const groups = side.split(":");
  if (groups.some((group) => group === "")) return null;
  return groups;
}

export function isValidIpv6(value: string): boolean {
  const candidate = value.trim().toLowerCase();
  if (!candidate.includes(":") || candidate.includes(":::")) return false;
  if (!/^[0-9a-f:.]+$/.test(candidate)) return false;

  const halves = candidate.split("::");
  if (halves.length > 2) return false;

  const left = parseIpv6Groups(halves[0] ?? "");
  const right = halves.length === 2 ? parseIpv6Groups(halves[1] ?? "") : [];
  if (!left || !right) return false;

  const groups = [...left, ...right];
  if (groups.length === 0) return false;

  const last = groups.at(-1) ?? "";
  const hasIpv4Tail = last.includes(".");
  if (hasIpv4Tail) {
    if (!isValidIpv4(last)) return false;
    groups.pop();
  }

  if (groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) return false;

  const consumed = groups.length + (hasIpv4Tail ? 2 : 0);
  if (halves.length === 1) return consumed === 8;
  return consumed < 8;
}

export function isPrivateOrReservedIpv6(value: string): boolean {
  const candidate = value.trim().toLowerCase();
  if (candidate === "::1" || candidate === "::") return true;
  if (candidate.startsWith("fc") || candidate.startsWith("fd")) return true;
  if (candidate.startsWith("fe8") || candidate.startsWith("fe9") || candidate.startsWith("fea") || candidate.startsWith("feb")) {
    return true;
  }
  if (candidate.startsWith("ff")) return true;
  return false;
}

export function nearbyText(text: string, start: number, end: number, radius = 28): string {
  return text.slice(Math.max(0, start - radius), Math.min(text.length, end + radius)).toLowerCase();
}

export const IBAN_CANDIDATE_PATTERN = String.raw`\b[A-Z]{2}\d{2}(?:[\s]?[A-Z0-9]){11,30}\b`;

export function isValidIban(value: string): boolean {
  const compact = value.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(compact)) return false;

  const rearranged = `${compact.slice(4)}${compact.slice(0, 4)}`;
  const expanded = rearranged.replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));

  let remainder = 0;
  for (const digit of expanded) {
    remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1;
}

export function rangeOverlapsIbanCandidate(text: string, start: number, end: number): boolean {
  const windowStart = Math.max(0, start - 42);
  const window = text.slice(windowStart, Math.min(text.length, end + 42));
  const pattern = new RegExp(IBAN_CANDIDATE_PATTERN, "gi");
  let match = pattern.exec(window);

  while (match) {
    const ibanStart = windowStart + match.index;
    const ibanEnd = ibanStart + match[0].length;
    if (start < ibanEnd && end > ibanStart) {
      return true;
    }
    match = pattern.exec(window);
  }

  return false;
}

export function isValidSsn(value: string): boolean {
  const match = /^(\d{3})-(\d{2})-(\d{4})$/.exec(value);
  if (!match) return false;
  const area = Number(match[1]);
  const group = Number(match[2]);
  const serial = Number(match[3]);
  if (area === 0 || area === 666 || area >= 900) return false;
  if (group === 0 || serial === 0) return false;
  return true;
}

export function decodeBasicAuth(token: string): string | null {
  try {
    const decoded = atob(token);
    return decoded.includes(":") ? decoded : null;
  } catch {
    return null;
  }
}

export function decodeBase64Url(value: string): string | null {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    return atob(padded);
  } catch {
    return null;
  }
}

export function parseJwtHeader(token: string): Record<string, unknown> | null {
  const [headerPart] = token.split(".");
  if (!headerPart) return null;
  const decoded = decodeBase64Url(headerPart);
  if (!decoded) return null;

  try {
    const parsed: unknown = JSON.parse(decoded);
    if (typeof parsed === "object" && parsed !== null) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

const PASSWORD_PLACEHOLDERS = new Set([
  "password",
  "passwd",
  "pass",
  "secret",
  "changeme",
  "change_me",
  "example",
  "your_password",
  "your-password",
  "yourpassword",
  "placeholder",
  "null",
  "undefined",
  "none",
  "empty",
  "todo",
  "replace_me",
  "insert_password",
  "********",
  "******",
  "xxxx",
  "xxxxx",
  "required",
  "wrong",
  "incorrect",
  "missing",
  "needed",
  "here",
  "below",
  "reset",
  "changed",
  "invalid",
]);

export function isPasswordPlaceholder(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (PASSWORD_PLACEHOLDERS.has(trimmed.toLowerCase())) return true;
  if (/^[*x•·]+$/i.test(trimmed)) return true;
  if (/^<[^>]+>$/.test(trimmed)) return true;
  if (/^\$\{.+\}$/.test(trimmed)) return true;
  if (/^\{\{.+\}\}$/.test(trimmed)) return true;
  if (/^(process\.env|os\.environ|ENV\[)/i.test(trimmed)) return true;
  return false;
}
