export type DetectionCategory =
  | "email"
  | "phone"
  | "credit_card"
  | "ipv4"
  | "api_key"
  | "jwt"
  | "private_key"
  | "password"
  | "cloud_key"
  | "ssn"
  | "iban"
  | "seed_phrase";

export type ConfidenceLevel = "low" | "medium" | "high";

export type RiskLevel = "none" | "low" | "medium" | "high";

export interface DetectionMatch {
  id: string;
  category: DetectionCategory;
  label: string;
  value: string;
  start: number;
  end: number;
  confidence: ConfidenceLevel;
  reason: string;
  placeholderKey: string;
}

export interface DetectionResult {
  matches: DetectionMatch[];
  riskLevel: RiskLevel;
  categories: DetectionCategory[];
  analyzedLength: number;
  truncated: boolean;
  error?: string;
}

export interface DetectOptions {
  enabledCategories?: Partial<Record<DetectionCategory, boolean>>;
  maxLength?: number;
}

export interface CategorySettings {
  email: boolean;
  phone: boolean;
  credit_card: boolean;
  ipv4: boolean;
  api_key: boolean;
  jwt: boolean;
  private_key: boolean;
  password: boolean;
  cloud_key: boolean;
  ssn: boolean;
  iban: boolean;
  seed_phrase: boolean;
}

export interface PasteGuardSettings {
  enabled: boolean;
  categories: CategorySettings;
  trustedSites: string[];
}

export interface RedactionItem {
  matchId: string;
  category: DetectionCategory;
  placeholder: string;
  originalStart: number;
  originalEnd: number;
}

export interface RedactionResult {
  redactedText: string;
  items: RedactionItem[];
}

export interface RedactOptions {
  selectedMatchIds?: string[];
}
