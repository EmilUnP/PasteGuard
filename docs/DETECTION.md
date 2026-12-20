# Detection engine

The detection engine scans paste text locally and returns matches with category, offsets, confidence, and a short reason. It is pattern-based. It can miss secrets and can occasionally flag harmless text.

Public entry point: `detectSensitiveInfo()` in `src/detection/engine.ts`.

## Pipeline

1. Reject non-text or empty input.
2. Honor enabled categories.
3. Truncate very large pastes.
4. Run the prefilter. If no cheap signal is present, return no matches.
5. Run each enabled detector.
6. Resolve overlapping matches, preferring longer and higher-priority categories.
7. Cap the result and compute a risk level.

## Categories

| Category | What it looks for | Extra checks |
| --- | --- | --- |
| Email | Common `local@domain` addresses, including `user@localhost` | Rejects malformed dots and invalid domain labels |
| Phone | International, formatted, labeled, and UK mobile numbers | Requires 8 to 15 digits; ignores unlabeled compact digit strings and IBAN-shaped values |
| Payment card | 13 to 19 digit card-like numbers | Luhn checksum; known brand, card formatting, or nearby card wording |
| IBAN | International bank account numbers | Country code, length, and mod-97 checksum |
| SSN | US Social Security numbers in `123-45-6789` form | Rejects impossible area, group, and serial values |
| IP address | IPv4 and IPv6 addresses | Octet and IPv6 structure checks; ignores version strings, clock times, and MAC addresses |
| API key | Known provider formats, labeled secrets, bearer tokens, refresh tokens, authenticator secrets, Slack app tokens, and Telegram bot tokens | Placeholder values are ignored |
| Login token | JWT-like three-part tokens | Header must decode and include `alg` or `typ: JWT` |
| Private key | PEM, OpenSSH, PGP, and PuTTY private key markers | Complete blocks are preferred over header-only matches |
| Seed phrase | 12 to 24 word wallet recovery phrases | BIP39 English word list and checksum |
| Password | Assignments, prose, connection URLs, Basic auth headers, and Wi-Fi QR payloads | Placeholders such as `your_password` are ignored |
| Cloud key | AWS, Google OAuth, and Azure credential formats | AWS secrets are matched when labeled or next to an AWS access key |

## Accuracy choices

- Payment cards must pass Luhn. Unformatted numbers from unknown brands are ignored unless nearby text mentions a card. This avoids treating IMEI numbers as cards.
- Phone detection prefers formatted or labeled numbers. A bare 10-digit string is not treated as a phone number.
- IPv6 detection requires a valid address structure. Values such as `12:30:45` and `00:1A:2B:3C:4D:5E` are ignored.
- Password detection accepts quoted values, including spaces, unquoted assignment values with spaces, JSON fields such as `"password": "..."`, prose such as `password is ...`, connection URLs, and Basic auth headers. Connection-string values stop at `;`.
- Email detection ignores credentials inside connection URLs so a MongoDB URL is not treated as an email address.
- Labeled API keys accept JSON fields such as `"api_key": "..."`, `refresh_token` assignments, and `otpauth://` secrets. Bearer tokens are medium confidence. Known provider prefixes stay high confidence, including Slack app tokens and Telegram bot tokens.
- International phone numbers may use a `00` prefix, including a space after `00`. UK mobile numbers that start with `07` are also matched.
- IBAN detection requires a valid checksum. Phone detection ignores values that sit inside an IBAN-shaped string.
- Seed phrases must use BIP39 English words and pass the mnemonic checksum. Ordinary word lists stay quiet.
- A 40-character AWS secret is matched without a label only when an AWS access key is nearby.
- Overlapping matches keep one winner so a JWT is not also reported as a generic bearer token.

## Confidence and risk

- **High confidence** is used for well-known formats and checksum-backed cards.
- **Medium confidence** is used for labeled or reserved values that are plausible but less specific.
- **High risk** is used when a non-low-confidence card, IBAN, SSN, seed phrase, key, token, private key, password, or cloud key is present.
- Emails and phone numbers usually produce **medium** risk.

## Limits

- Analysis covers at most the first 400,000 characters.
- At most 100 matches are returned.
- Each regular expression stops after a bounded number of matches.
- Ordinary long strings are ignored unless they match a known format or a labeled secret assignment.
- New or private secret formats may not be recognized.

## Tests

Detection behavior is covered in:

- `tests/detection.test.ts`
- `tests/accuracy.test.ts`
- `tests/validators.test.ts`
- `tests/redaction.test.ts`
- `tests/masking.test.ts`
- `tests/hard-samples.test.ts`
- `tests/flow.test.ts`
- `tests/editable.test.ts`

When changing a detector, add both a sample that should match and a sample that should stay quiet.
