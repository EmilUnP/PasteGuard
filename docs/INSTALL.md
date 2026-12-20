# Install PasteGuard

Chrome can install PasteGuard without Developer mode only from the Chrome Web Store. That listing is not published yet.

Until the store listing is live, install the unpacked build. Chrome still requires Developer mode for a GitHub zip or a local `dist/` folder.

## Why Developer mode is required

Chrome treats a GitHub zip, an unzipped folder, and a local `dist/` build as unpacked extensions. Those installs need Developer mode. A published Chrome Web Store listing is the consumer install that uses **Add to Chrome** instead.

The store submission pack is in [STORE.md](./STORE.md). Publishing it needs the Chrome Web Store developer account and a store review.

## Install from a GitHub Release

Use this path if you only want to try the extension.

1. Open [GitHub Releases](https://github.com/EmilUnP/PasteGuard/releases).
2. Download `pasteguard-0.7.1.zip` from the [v0.7.1 release](https://github.com/EmilUnP/PasteGuard/releases/tag/v0.7.1).
3. Unzip it to a folder you will keep. The folder must contain `manifest.json`.
4. Open `chrome://extensions`.
5. Enable **Developer mode**.
6. Click **Load unpacked**.
7. Select the unzipped folder.

## Build from source

Requirements: Node.js 20 or newer, npm, and a Chromium browser with Manifest V3.

```bash
npm ci
npm test
npm run build
```

Then load the `dist` folder unpacked, using the same Chrome steps above.

## After install

1. Pin PasteGuard if you want the popup nearby.
2. Open an `http` or `https` page. Content scripts do not run on `chrome://` pages.
3. Paste a fake sample such as `Contact jane.doe@example.com`.
4. Confirm the warning appears, then try cleaned paste, original paste, and cancel.

Read the [privacy policy](https://github.com/EmilUnP/PasteGuard/blob/main/PRIVACY.md) before sharing the extension with other people.
