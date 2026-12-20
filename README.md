<p align="center">
  <img src="./docs/brand/banner.svg" alt="PasteGuard — check before you paste" width="100%" />
</p>

# PasteGuard

[![CI](https://github.com/EmilUnP/PasteGuard/actions/workflows/ci.yml/badge.svg)](https://github.com/EmilUnP/PasteGuard/actions/workflows/ci.yml)

**Check before you paste.** PasteGuard is a free Chrome extension that checks text on your device when you paste or drop it into a supported field. If the text looks private, it warns you before the paste goes through.

PasteGuard has no account and no backend. It does not promise complete protection. Pattern checks can miss secrets and can occasionally flag harmless text.

Developed by Emil Talıbov. Source: [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard).

## What happens when you paste

If PasteGuard finds a match, it stops the paste and shows a warning with the matches masked. You can:

- **Paste cleaned text:** Replace selected matches with placeholders such as `[EMAIL_1]`.
- **Paste original text:** Keep the text unchanged. High-risk pastes require a second confirmation.
- **Cancel:** Insert nothing.

You can turn protection off, choose detection categories, or skip checks on trusted websites.

## What it looks for

Emails, phone numbers, payment cards, IBANs, Social Security numbers, seed phrases, IPv4 and IPv6 addresses, API keys, bearer tokens, JWTs, private keys, passwords, Wi-Fi QR passwords, and cloud access keys.

Cards, IBANs, and seed phrases use checksum checks. IP addresses, JWTs, and SSNs use structural checks.

## Privacy

- Checks run on your device.
- Pasted text is not sent to a server.
- Clipboard contents and detected values are not stored or logged.
- The clipboard is not read in the background.
- Only settings are stored in `chrome.storage.local`.
- The extension requests `storage` and `activeTab`.

Read the [privacy policy](./PRIVACY.md). Public URL: [PRIVACY.md](https://github.com/EmilUnP/PasteGuard/blob/main/PRIVACY.md).

## Install and try

Chrome can install PasteGuard without Developer mode only from the Chrome Web Store. That listing is not published yet. Until then, install the unpacked build. Chrome still requires Developer mode for this path.

Download `pasteguard-0.7.1.zip` from the [GitHub Release](https://github.com/EmilUnP/PasteGuard/releases/tag/v0.7.1), unzip it, and load the folder that contains `manifest.json`. Full steps are in [INSTALL.md](./docs/INSTALL.md). The store submission pack is in [STORE.md](./docs/STORE.md).

To build from source:

Requirements: Node.js 20 or newer, npm, and a Chromium browser with Manifest V3.

```bash
npm ci
npm test
npm run build
```

Then in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `dist` folder

Serve the project and open the demo pages:

```bash
npx serve .
```

Open `http://localhost:3000/demo/` or the port the server prints. Copy a sample and paste it into a demo field. Use fake values only. Content scripts do not run on `chrome://` pages.

A first sample to try:

```text
Contact jane.doe@example.com or call (415) 555-0134
```

## Documentation

- [Architecture](./docs/ARCHITECTURE.md) — modules, paste flow, and security boundaries
- [Detection](./docs/DETECTION.md) — categories, validators, and accuracy limits
- [Brand](./docs/brand/identity.md) — mark, color, and voice
- [Changelog](./CHANGELOG.md) — release notes
- [Contributing](./CONTRIBUTING.md) — local setup, tests, and project conventions
- [Security](./SECURITY.md) — how to report a privacy or security issue
- [Install](./docs/INSTALL.md) — GitHub Release and source install steps
- [Publishing](./docs/PUBLISHING.md) — steps for the public Git repository
- [Release checklist](./docs/RELEASE.md) — what a public install still needs
- [Privacy](./PRIVACY.md) — what is processed and stored
- [Store listing](./docs/STORE.md) — Chrome Web Store copy, screenshots, and submission checklist
- [Code of conduct](./CODE_OF_CONDUCT.md) — expected behavior in this project

## Local development

```bash
npm ci
npm test
npm run typecheck
npm run lint
npm run build
```

`npm run dev` rebuilds when `src/` or `public/` changes. Reload the unpacked extension after each rebuild. `dist/` is build output and is not meant to be committed.

## Project structure

```text
src/detection/   Local detection engine and validators
src/redaction/   Placeholder redaction
src/content/     Paste interception and warning UI
src/popup/       Extension popup
src/settings/    Settings, privacy, and about pages
src/shared/      Settings storage, version, and category metadata
src/ui/          Shared logo and page styles
docs/            Architecture, detection notes, brand assets, and publish notes
demo/            Local paste test pages
tests/           Automated tests
```

## Known limitations

- Pattern checks can miss sensitive information or flag harmless text. See the [detection notes](./docs/DETECTION.md).
- Password fields are skipped so normal login pastes are not interrupted.
- Some rich-text editors use custom paste handling; cleaned paste is inserted as plain text.
- Very large pastes are checked up to the first 400,000 characters.
- The extension cannot run on restricted browser pages such as `chrome://` pages.
- Trusted websites are matched by hostname, including subdomains of a trusted host.
- If analysis fails, PasteGuard allows the original paste and shows a short notice.
- There is no Chrome Web Store listing yet. Install is unpacked from a release zip or from `dist/`, and Chrome still requires Developer mode for that path.

## Developer

PasteGuard is developed by Emil Talıbov.

## License

MIT. See [LICENSE](./LICENSE).
