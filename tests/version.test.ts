import { expect, it } from "vitest";
import packageJson from "../package.json";
import packageLock from "../package-lock.json";
import manifest from "../public/manifest.json";
import { APP_VERSION } from "../src/shared/version";

it("keeps the PasteGuard version in sync across release metadata", () => {
  expect(APP_VERSION).toBe(packageJson.version);
  expect(manifest.version).toBe(packageJson.version);
  expect(packageLock.version).toBe(packageJson.version);
  expect(packageLock.packages[""].version).toBe(packageJson.version);
});
