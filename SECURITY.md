# Security

PasteGuard is a local-only Chrome extension. Pasted text is checked in the browser and is not sent to a PasteGuard server.

## What to report

Please report issues that could:

- Send pasted text, clipboard contents, or detected values off the device
- Store clipboard contents or match values
- Bypass the warning in a way that pastes private text without the user noticing
- Weaken the extension content security policy or permissions

## What not to include

Do not paste real secrets, live credentials, seed phrases, or personal data into a report. Use fake sample values.

## How to report

Report security issues on [GitHub](https://github.com/EmilUnP/PasteGuard/security) or in a [GitHub issue](https://github.com/EmilUnP/PasteGuard/issues).

1. Prefer GitHub private vulnerability reporting if it is enabled on the repository.
2. If private reporting is not available, open a public issue only with fake sample text and no live secrets.
3. Include the PasteGuard version, browser and version, steps to reproduce, and whether the issue happens on paste, drop, popup, or settings.

## Supported versions

Security fixes are made against the current `0.7.x` source in this repository.
