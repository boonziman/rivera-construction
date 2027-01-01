#!/usr/bin/env node
/**
 * The production server bundle looks for PGLite's wasm next to itself.
 * Nitro does not copy those files, so a boot without Neon crashes and
 * the publish check reports a failed deployment. Pack them into the
 * function output after every build.
 */
import { copyFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "node_modules/@electric-sql/pglite/dist");
const destDir = join(root, ".vercel/output/functions/__server.func/_libs");
const files = ["pglite.data", "pglite.wasm", "initdb.wasm"];

await mkdir(destDir, { recursive: true }).catch((err) => {
  console.warn(`[pglite] could not prepare ${destDir}: ${err?.message || err}`);
  process.exit(0);
});
for (const name of files) {
  const dest = join(destDir, name);
  try {
    await rm(dest, { force: true });
    await copyFile(join(srcDir, name), dest);
    console.log(`[pglite] packed ${name}`);
  } catch (err) {
    console.warn(`[pglite] skipped ${name}: ${err?.message || err}`);
  }
}
