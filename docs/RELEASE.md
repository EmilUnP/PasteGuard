# Release checklist

## Before a public build

1. Keep `package.json`, `package-lock.json`, `public/manifest.json`, and `src/shared/version.ts` on the same version.
2. Record user-facing changes in [the changelog](../CHANGELOG.md).
3. Run `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
4. Load `dist/` unpacked and re-check paste, drop, cleaned insert, popup, and settings.
5. Confirm pasted text is still never stored or sent off the device.

## GitHub Release

1. Push the version commit to `main`.
2. Tag the same commit as `v` plus the package version, for example `v0.7.1`.
3. Push the tag. The [release workflow](../.github/workflows/release.yml) tests, builds, and attaches `pasteguard-<version>.zip`.
4. Confirm the release zip unpacks to a folder with `manifest.json` at the top level.
5. Confirm [INSTALL.md](./INSTALL.md) still matches the published zip.

`v0.7.1` is published with `pasteguard-0.7.1.zip`.

The public source is [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard). The privacy policy is [PRIVACY.md](https://github.com/EmilUnP/PasteGuard/blob/main/PRIVACY.md).

## Store install path

Store screenshots and listing copy are in [STORE.md](./STORE.md) and [`docs/store/`](./store/).

Still needed:

- A Chrome Web Store developer account and item upload
- A store review of the current permissions and privacy practices

Until that listing is published, install still needs Developer mode.
