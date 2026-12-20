import type { DetectionCategory } from "../types";

export interface CategoryMeta {
  id: DetectionCategory;
  label: string;
  shortLabel: string;
  description: string;
  placeholderPrefix: string;
}

export const CATEGORY_META: Record<DetectionCategory, CategoryMeta> = {
  email: {
    id: "email",
    label: "Email addresses",
    shortLabel: "Email",
    description: "Addresses that can identify a person or account.",
    placeholderPrefix: "EMAIL",
  },
  phone: {
    id: "phone",
    label: "Phone numbers",
    shortLabel: "Phone",
    description: "Personal or business phone numbers in common formats.",
    placeholderPrefix: "PHONE",
  },
  credit_card: {
    id: "credit_card",
    label: "Payment card numbers",
    shortLabel: "Card",
    description: "Card-like numbers that pass a standard checksum check.",
    placeholderPrefix: "CARD",
  },
  ipv4: {
    id: "ipv4",
    label: "IP addresses",
    shortLabel: "IP address",
    description: "IPv4 and IPv6 addresses that may reveal a device or network.",
    placeholderPrefix: "IP_ADDRESS",
  },
  api_key: {
    id: "api_key",
    label: "API keys",
    shortLabel: "API key",
    description: "Keys and tokens that follow well-known provider formats or labeled secret assignments.",
    placeholderPrefix: "API_KEY",
  },
  jwt: {
    id: "jwt",
    label: "Login tokens",
    shortLabel: "Token",
    description: "JWT-like tokens that can grant access to an account.",
    placeholderPrefix: "TOKEN",
  },
  private_key: {
    id: "private_key",
    label: "Private keys",
    shortLabel: "Private key",
    description: "Private key blocks used for servers, SSH, or certificates.",
    placeholderPrefix: "PRIVATE_KEY",
  },
  password: {
    id: "password",
    label: "Passwords",
    shortLabel: "Password",
    description: "Password values in assignments, prose, connection URLs, Basic auth headers, and Wi-Fi QR codes.",
    placeholderPrefix: "PASSWORD",
  },
  cloud_key: {
    id: "cloud_key",
    label: "Cloud access keys",
    shortLabel: "Cloud key",
    description: "Cloud provider access keys and similar credentials.",
    placeholderPrefix: "CLOUD_KEY",
  },
  ssn: {
    id: "ssn",
    label: "Social Security numbers",
    shortLabel: "SSN",
    description: "US Social Security numbers in the common 123-45-6789 format.",
    placeholderPrefix: "SSN",
  },
  iban: {
    id: "iban",
    label: "Bank account numbers",
    shortLabel: "IBAN",
    description: "International bank account numbers that pass a checksum check.",
    placeholderPrefix: "IBAN",
  },
  seed_phrase: {
    id: "seed_phrase",
    label: "Seed phrases",
    shortLabel: "Seed phrase",
    description: "Wallet recovery phrases that pass a BIP39 checksum check.",
    placeholderPrefix: "SEED_PHRASE",
  },
};

export const ALL_CATEGORIES = Object.keys(CATEGORY_META) as DetectionCategory[];
