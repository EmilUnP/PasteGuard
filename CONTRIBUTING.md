# Contributing to PasteGuard

Thank you for helping improve PasteGuard. Detection must stay local. Do not add features that send pasted text, clipboard contents, or match values off the device.

## Development workflow

1. Follow the [README](./README.md#install-and-try) to install and load the unpacked extension.
2. Update the tests for detector, validator, redaction, or paste-flow changes.
3. Run `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build`.
4. Reload the unpacked extension and verify the paste flow on an HTTP or HTTPS page.

`npm run dev` rebuilds when `src/` or `public/` changes.

## Project conventions

- Use TypeScript with strict mode.
- Keep detector modules in `src/detection/` with no UI imports.
- Keep regular expressions bounded. Avoid nested unbounded repeats.
- Fail open if analysis throws: allow the original paste and show a short notice.
- Store only settings in `chrome.storage.local`.
- Do not log or transmit pasted text, clipboard data, or detected values.
- Build warning UI with DOM APIs. Do not inject pasted text as HTML.
- Use fake sample values in tests, demos, issues, and pull requests.

## Adding a detector

1. Add or extend a module in `src/detection/detectors/`.
2. Return `RawMatch` objects with stable category, offsets, confidence, and placeholder key.
3. Update the prefilter in `src/detection/prefilter.ts` if the new pattern needs a new cheap signal.
4. Document the rule in `docs/DETECTION.md`.
5. Add positive and negative tests.

## Pull requests

Describe the user-facing change, the accuracy trade-off if detection rules changed, and how you tested it. Include sample pastes that should match and sample pastes that should stay quiet.

Do not commit `node_modules/` or `dist/`.
