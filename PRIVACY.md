# PasteGuard Privacy Policy Draft

Last updated: 20 December 2026

PasteGuard is a browser extension that helps people notice potentially sensitive information before they paste it into a website.

This draft is published with the public source repository at [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard).

## Summary

PasteGuard is designed to work locally. It does not operate a backend, does not require an account, and does not sell personal information.

## What PasteGuard processes

During an explicit paste or text drop, PasteGuard may read that text so it can check for patterns such as email addresses, phone numbers, payment card numbers, IBANs, Social Security numbers, seed phrases, IPv4 and IPv6 addresses, API keys, bearer tokens, login tokens, private keys, passwords, Wi-Fi QR passwords, and cloud access keys.

This processing happens in your browser. PasteGuard may also see paste-like input events from some rich-text editors so the same check can run.

## What PasteGuard stores

PasteGuard stores only extension settings in `chrome.storage.local`, including:

- Whether protection is enabled
- Which detection categories are enabled
- The list of trusted website hostnames

## What PasteGuard does not store

PasteGuard does not store:

- Clipboard contents
- Original pasted text
- Redacted text
- Detected values
- Browsing history
- Account credentials

## What PasteGuard does not do

- It does not transmit pasted content to an external server.
- It does not use third-party analytics that collect pasted content.
- It does not read the clipboard in the background.
- It does not request clipboard-read permission.
- It does not use a paid AI API for detection.

## Permissions

- `storage`: save your settings locally.
- `activeTab`: show the current website in the popup after you click the extension icon, so you can trust or untrust that site.

Content scripts run on `http` and `https` pages so paste and drop events can be checked. This is limited to pages you visit and does not grant background clipboard access.

## Limitations

PasteGuard uses pattern-based detection. It can miss sensitive information and can occasionally flag harmless text. It does not provide complete protection. You remain responsible for reviewing what you share.

## Changes

If this draft is updated, the revised version should be published with the extension and dated accordingly.

## Contact

Privacy questions can be opened as a GitHub issue on [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard/issues). Do not send real secrets in a privacy report.
