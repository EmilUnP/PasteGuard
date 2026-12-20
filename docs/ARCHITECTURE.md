# PasteGuard architecture

PasteGuard is a Manifest V3 Chrome extension. All paste analysis happens in the content script. The extension has no backend, account system, or remote detection API.

## Runtime pieces

| Piece | Location | Role |
| --- | --- | --- |
| Content script | `src/content` | Intercepts paste and text-drop events, runs detection, shows the warning, inserts the chosen text |
| Detection engine | `src/detection` | Finds sensitive patterns and returns match metadata |
| Redaction | `src/redaction` | Replaces selected matches with numbered placeholders |
| Background worker | `src/background` | Initializes and normalizes stored settings |
| Popup | `src/popup` | Toggles protection and trusts the current website |
| Settings | `src/settings` | Category toggles, trusted sites, privacy, and about |

The detection engine does not import popup, settings, or content-script helpers. That keeps it testable in Node and reusable later.

Popup and settings pages are plain TypeScript and CSS. They are built separately from the content script.

## Paste flow

1. A trusted `paste` or `drop` event fires on an editable field. PasteGuard also watches paste-like `beforeinput` events for editors that do not surface a normal paste.
2. The content script walks the event path, including open shadow roots, and reads `text/plain` from that event only.
3. If protection is off or the hostname is trusted, the paste continues unchanged.
4. Otherwise the detection engine scans the text.
5. If nothing is found, the paste continues.
6. If matches are found, the original paste is cancelled and the warning dialog opens.
7. The user can cancel, paste the original text, or paste a cleaned version.
8. High-risk original pastes require a second confirmation.

If settings have not finished loading, PasteGuard uses the default protected settings rather than skipping the check. If analysis throws, the original paste is allowed and a short notice is shown.

## Data stored

`chrome.storage.local` stores only:

- Whether protection is enabled
- Which categories are enabled
- Trusted website hostnames

Pasted text, clipboard contents, and detected values are not stored.

## Security boundaries

- Content scripts run on `http` and `https` pages at `document_start`, including frames.
- Paste handling ignores events where `event.isTrusted` is false.
- The warning dialog is rendered in a closed shadow root and shown as a native modal dialog.
- Warning content is built with DOM APIs. Match values are masked in the list.
- Extension pages use a strict content security policy.
- Trusted hostnames are normalized, validated, and capped before they are saved.
- Permissions are limited to `storage` and `activeTab`.

## Performance boundaries

- A cheap prefilter skips the full detector pass when the text has no sensitive-looking signals.
- Analysis is limited to the first 400,000 characters.
- Each pattern and the final result have match caps.
- Ordinary prose should return quickly without running every detector.

## Build output

`npm run build` writes an unpacked extension to `dist/`:

- `popup.html` and `settings.html` for the extension pages
- `content.js` and `background.js` as IIFE bundles
- `manifest.json` and icons copied from `public/`
