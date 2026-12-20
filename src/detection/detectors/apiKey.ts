import { createRawMatch, indexOfCapturedValue } from "../matchFactory";
import { collectNamedPatternMatches, type NamedPattern } from "../namedPatterns";
import { collectRegexMatches, type RawMatch } from "../utils";
import { isPasswordPlaceholder } from "../validators";

const API_KEY_PATTERNS: NamedPattern[] = [
  { name: "Stripe secret key", regex: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Stripe publishable key", regex: /\bpk_(?:live|test)_[A-Za-z0-9]{16,}\b/g, confidence: "medium", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Stripe webhook secret", regex: /\bwhsec_[A-Za-z0-9]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "GitHub token", regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "GitHub fine-grained token", regex: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "GitLab token", regex: /\bglpat-[A-Za-z0-9_-]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Slack token", regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Slack app token", regex: /\bxapp-\d-[A-Z0-9]{8,}-[0-9]{8,}-[a-z0-9]{16,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Telegram bot token", regex: /\b\d{8,10}:[A-Za-z0-9_-]{35}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Slack webhook", regex: /https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_+-]+/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Anthropic API key", regex: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "OpenAI API key", regex: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Google API key", regex: /\bAIza[0-9A-Za-z_-]{35}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "npm token", regex: /\bnpm_[A-Za-z0-9]{36}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "SendGrid API key", regex: /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Hugging Face token", regex: /\bhf_[A-Za-z0-9]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Shopify token", regex: /\bshp(?:at|ca|pa|ss)_[A-Za-z0-9]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Square token", regex: /\bsq0(?:atp|csp)-[A-Za-z0-9_-]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "DigitalOcean token", regex: /\bdop_v1_[a-f0-9]{64}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Groq API key", regex: /\bgsk_[A-Za-z0-9]{20,}\b/g, confidence: "high", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Discord bot token", regex: /\b[MNO][A-Za-z\d_-]{23,28}\.[A-Za-z\d_-]{6}\.[A-Za-z\d_-]{27,}\b/g, confidence: "medium", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Twilio API key", regex: /\bSK[0-9a-fA-F]{32}\b/g, confidence: "medium", category: "api_key", placeholderKey: "API_KEY" },
  { name: "Mailgun API key", regex: /\bkey-[a-f0-9]{32}\b/g, confidence: "medium", category: "api_key", placeholderKey: "API_KEY" },
];

const LABELED_SECRET_REGEX =
  /\b(?:api[_-]?key|api[_-]?token|access[_-]?token|auth[_-]?token|refresh[_-]?token|secret[_-]?key|app[_-]?secret)\b["']?\s*[:=]\s*(['"]?)([A-Za-z0-9_\-./+=]{8,200})\1/gi;

const OTP_SECRET_REGEX = /\botpauth:\/\/[^\s]*[?&]secret=([A-Za-z2-7]{16,64})/gi;

const BEARER_REGEX = /\bbearer\s+([A-Za-z0-9\-._~+/]+=*)/gi;

function isLikelySecretValue(value: string): boolean {
  if (isPasswordPlaceholder(value)) return false;
  if (value.length < 8) return false;
  if (/^[A-Za-z]+$/.test(value) && value.length < 16) return false;
  return true;
}

export function detectApiKeys(text: string): RawMatch[] {
  const known = collectNamedPatternMatches(text, API_KEY_PATTERNS);

  const labeled = collectRegexMatches(text, LABELED_SECRET_REGEX, (match) => {
    const value = match[2];
    if (!value || !isLikelySecretValue(value)) return null;
    return createRawMatch({
      category: "api_key",
      label: "API key",
      value,
      start: indexOfCapturedValue(match[0], match.index, value),
      confidence: "medium",
      reason: "A secret-like value appears next to an API key or token label.",
      placeholderKey: "API_KEY",
    });
  });

  const bearer = collectRegexMatches(text, BEARER_REGEX, (match) => {
    const value = match[1];
    if (!value || value.length < 20 || !isLikelySecretValue(value)) return null;
    return createRawMatch({
      category: "api_key",
      label: "Bearer token",
      value,
      start: indexOfCapturedValue(match[0], match.index, value),
      confidence: "medium",
      reason: "This looks like a bearer access token.",
      placeholderKey: "API_KEY",
    });
  });

  const otpSecrets = collectRegexMatches(text, OTP_SECRET_REGEX, (match) => {
    const value = match[1];
    if (!value) return null;
    return createRawMatch({
      category: "api_key",
      label: "Authenticator secret",
      value,
      start: indexOfCapturedValue(match[0], match.index, value),
      confidence: "high",
      reason: "This looks like a one-time authenticator secret.",
      placeholderKey: "API_KEY",
    });
  });

  return [...known, ...labeled, ...bearer, ...otpSecrets];
}
