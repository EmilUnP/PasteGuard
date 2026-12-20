# Release checklist

## Before a public build

1. Keep `package.json`, `package-lock.json`, `public/manifest.json`, and `src/shared/version.ts` on the same version.
2. Record user-facing changes in [the changelog](../CHANGELOG.md).
3. Run `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
4. Load `dist/` unpacked and re-check paste, drop, cleaned insert, popup, and settings.
5. Confirm pasted text is still never stored or sent off the device.

## Public Git publish

Follow [PUBLISHING.md](./PUBLISHING.md). The public source is [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard).

## Still needed for a public install path

- A published privacy policy URL and contact
- Chrome Web Store screenshots and listing
- A store review of the current permissions and privacy practices
