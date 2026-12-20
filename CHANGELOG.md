# Changelog

## 0.7.1

### Ship

- Published the privacy policy at [PRIVACY.md](https://github.com/EmilUnP/PasteGuard/blob/main/PRIVACY.md).
- Added install steps for a GitHub Release zip, so a build from source is no longer the only path.
- Added a tag workflow that tests, builds, and attaches `pasteguard-<version>.zip` to the GitHub Release.
- Published [v0.7.1](https://github.com/EmilUnP/PasteGuard/releases/tag/v0.7.1) with `pasteguard-0.7.1.zip`.

## 0.7.0

Public source is at [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard). Not yet published as a Chrome Web Store listing.

Developed by Emil Talıbov.

### Paste protection

- Walks the event path, including open shadow roots, so more editable fields can be checked.
- Also watches paste-like `beforeinput` events for editors that do not surface a normal paste.
- Detects Slack app tokens and Telegram bot tokens.

### Privacy and controls

- Trusted sites and their subdomains skip paste checks.
- Popup, settings, and warning copy were shortened.
- About lists the developer and the public source repository.

### Quality

- Added ESLint and a release checklist.
- Added tests for paste decisions and editable-field insert.

## 0.6.0

First documented pre-1.0 release.

### Paste protection

- Checks pasted or dropped plain text in supported fields on HTTP and HTTPS pages. Ordinary text goes through without a prompt when nothing is detected.
- Shows masked matches and a preview. Choose which matches to replace with numbered placeholders, paste the original, or cancel. High-risk pastes require a second confirmation before pasting the original.
- Checks 12 categories, covering contact details, payment cards, IBANs, US Social Security numbers, IP addresses, passwords, API keys, login tokens, private keys, cloud credentials, and wallet recovery phrases.

### Privacy and controls

- Checks run on-device, without an account, backend, or background clipboard access. Only extension settings are stored; pasted text and detected values are not stored or sent by PasteGuard.
- Turn protection off in the popup or settings, choose which categories to check, or skip checks on trusted websites and their subdomains.

### Known limits

- Pattern checks can miss sensitive text or flag harmless text. Password fields and restricted browser pages are not checked.
- Checks cover the first 400,000 characters and return up to 100 matches. If analysis fails, the original text is allowed and a notice is shown.

See the [README](./README.md) for installation and demo instructions.
