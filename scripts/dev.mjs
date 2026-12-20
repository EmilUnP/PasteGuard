import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { resolve } from "node:path";

function runBuild() {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, ["scripts/build.mjs"], {
      stdio: "inherit",
      cwd: resolve("."),
    });
    child.on("exit", (code) => {
      if (code === 0) resolvePromise();
      else reject(new Error(`Build failed with code ${code}`));
    });
  });
}

await runBuild();
console.log("Watching src/ and public/ for changes. Reload the unpacked extension after each rebuild.");

let timer;
watch(resolve("src"), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    void runBuild().catch((error) => console.error(error));
  }, 200);
});
watch(resolve("public"), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    void runBuild().catch((error) => console.error(error));
  }, 200);
});
