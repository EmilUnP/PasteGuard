import { hasSeedPhraseSignal } from "./detectors/seedPhrase";

const SIGNAL_PATTERN =
  /[@\d]|::|(?:[0-9a-f]{1,4}:){2,}|\b[A-Z]{2}\d{2}|BEGIN |PRIVATE KEY|PuTTY-User-Key-File|password|passwd|\bpwd\b|passphrase|secret|api[_-]?key|access[_-]?token|auth[_-]?token|refresh[_-]?token|bearer|basic |otpauth|WIFI:|AccountKey|AKIA|ASIA|AIza|ghp_|gho_|ghu_|ghs_|ghr_|github_pat_|sk-|sk_|rk_|pk_|whsec_|eyJ|xox[baprs]-|xapp-|npm_|glpat-|hf_|SG\.|GOCSPX|hooks\.slack|dop_v1_|gsk_/i;

export function mightContainSensitiveInfo(text: string): boolean {
  if (text.length < 4) return false;
  if (SIGNAL_PATTERN.test(text)) return true;
  return hasSeedPhraseSignal(text);
}
