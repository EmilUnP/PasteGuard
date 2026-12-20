# Publishing the public Git repository

The public source repository is [github.com/EmilUnP/PasteGuard](https://github.com/EmilUnP/PasteGuard).

## Before a public push

1. Confirm `package.json`, `package-lock.json`, `public/manifest.json`, and `src/shared/version.ts` all say the same version.
2. Run `npm ci`, `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
3. Confirm `.gitignore` excludes `node_modules/` and `dist/`.
4. Confirm no `.env` file, API key, or real secret is in the tree.

## After the public repository exists

1. Keep the real repository URL in the README, About page, privacy policy, security notes, and store listing.
2. Add a public contact for privacy and security reports if one is published.
3. Enable private vulnerability reporting on the Git host if it is available.
4. Keep the Chrome Web Store listing unpublished until a developer account uploads the item and the store review is ready. Screenshots and listing copy are in [STORE.md](./STORE.md).

## What this publish does not do

A public Git repository is not a Chrome Web Store listing. People can read the source, download a GitHub Release zip when one is published, and load the unpacked build. That unpacked install still needs Developer mode. Store install comes later.
