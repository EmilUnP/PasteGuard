# Install PasteGuard

PasteGuard is not on the Chrome Web Store yet. Chrome still requires Developer mode for an unpacked install.

## Install from a GitHub Release

Use this path if you only want to try the extension.

1. Open [GitHub Releases](https://github.com/EmilUnP/PasteGuard/releases).
2. Download `pasteguard-<version>.zip` from the latest release.
3. Unzip it to a folder you will keep. The folder must contain `manifest.json`.
4. Open `chrome://extensions`.
5. Enable **Developer mode**.
6. Click **Load unpacked**.
7. Select the unzipped folder.

If no release zip is published yet, build from source instead.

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
