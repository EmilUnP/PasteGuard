# Chrome Web Store listing draft

## Name

PasteGuard

## Short description

Check before you paste. Warns you locally if text looks private.

## Detailed description

PasteGuard checks pasted text on your device and warns you before potentially sensitive information is shared with a website, AI assistant, email app, or online form.

When you paste into a text field, PasteGuard looks for common private patterns such as emails, phone numbers, payment cards, bank account numbers, Social Security numbers, passwords, API keys, and private keys. If something looks sensitive, you can paste the original text, paste a cleaned version, or cancel.

PasteGuard does not send, store, or log pasted text. Pattern checks can miss sensitive text or flag harmless text.

## Category

Productivity

## Language

English

## Single purpose

Help people notice potentially sensitive information in text they are about to paste.

## Permissions justification

- `storage`: save protection settings, enabled categories, and trusted website hostnames on the device.
- `activeTab`: support the popup action for the current tab, including trusting the current website.

PasteGuard does not request clipboard, history, or host permissions beyond the content scripts needed to inspect paste events on `http` and `https` pages.

## Privacy practices

- Does not collect or transmit user data.
- Does not sell user data.
- Does not use pasted content for advertising or credit decisions.
- Settings stay in `chrome.storage.local`.

Source: [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard). Link the published privacy policy URL after it is public. Do not submit a placeholder URL.

## Screenshots to capture

1. Warning dialog after pasting a fake email and phone number.
2. Cleaned-text preview with placeholders.
3. Popup with protection on.
4. Settings page with category toggles and trusted websites.

Use fake sample values only.

## Before submitting

Follow the [release checklist](./RELEASE.md) and confirm the privacy policy matches the built extension.
