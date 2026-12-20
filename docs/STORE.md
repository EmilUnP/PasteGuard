# Chrome Web Store listing

PasteGuard is not on the Chrome Web Store yet. A store listing is the install path that does not need Developer mode. This file is the submission pack for that listing.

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

PasteGuard does not request clipboard, history, or tabs permissions.

## Host permission justification

Content scripts run on `http://*/*` and `https://*/*` so PasteGuard can see a paste or drop in a text field on the page the person is using. The scripts read only the text being pasted or dropped. They do not read the page in the background, and they do not send page content off the device.

## Privacy practices

- Does not collect or transmit user data.
- Does not sell user data.
- Does not use pasted content for advertising or credit decisions.
- Settings stay in `chrome.storage.local`.
- Select **I do not collect any user data** if that checkbox is available.
- Privacy policy URL: [https://github.com/EmilUnP/PasteGuard/blob/main/PRIVACY.md](https://github.com/EmilUnP/PasteGuard/blob/main/PRIVACY.md)

Source: [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard).

## Graphic assets

Upload these files from [`docs/store/`](./store/):

| Asset | File | Size |
| --- | --- | --- |
| Screenshot 1 | `01-warning.png` | 1280×800 |
| Screenshot 2 | `02-cleaned.png` | 1280×800 |
| Screenshot 3 | `03-popup.png` | 1280×800 |
| Screenshot 4 | `04-settings.png` | 1280×800 |
| Screenshot 5 | `05-trusted.png` | 1280×800 |
| Small promo tile | `promo-small-440x280.png` | 440×280 |
| Marquee promo tile | `promo-marquee-1400x560.png` | 1400×560 |

The store icon comes from the extension zip: `icons/icon-128.png`.

Screenshots use fake sample text only.

## Package to upload

Upload `pasteguard-0.7.1.zip` from the [v0.7.1 release](https://github.com/EmilUnP/PasteGuard/releases/tag/v0.7.1). The zip must contain `manifest.json` at the top level.

## Submit

1. Sign in to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) with the publisher Google account.
2. Pay the one-time developer registration fee if the account is new.
3. Create a new item and upload the release zip.
4. Paste the listing copy, justifications, and privacy policy URL from this file.
5. Upload the screenshots and promo tiles.
6. Submit for review.

A published listing is what lets people install PasteGuard with **Add to Chrome**, without Developer mode. Until that listing is live, GitHub zip and `dist/` installs still need Developer mode.

## Before submitting

Follow the [release checklist](./RELEASE.md) and confirm the privacy policy matches the built extension.
