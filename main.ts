// The Sunday Record — front-page image for 6 December 2026 (version 2).
// Copies the pre-rendered entry.png into the output directory given by
// MAKEFUN_OUTPUT_DIR, after re-checking the PNG signature and the 1 MiB cap.
// Node builtins only. Never removes or recreates the output directory.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  console.error("MAKEFUN_OUTPUT_DIR is not set");
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");

const buf = readFileSync(src);
if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
  console.error("entry.png is not a valid PNG");
  process.exit(1);
}
if (buf.length > MAX_BYTES) {
  console.error(`entry.png is ${buf.length} bytes, over the 1 MiB cap`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(src, dest);

// Read the copy back and compare bytes, not just size: a partial or
// corrupted copy must fail loudly instead of being graded silently.
const copied = readFileSync(dest);
if (!copied.equals(buf)) {
  console.error("entry.png copy does not match the source bytes");
  process.exit(1);
}
console.log(`Wrote ${dest} (${copied.length} bytes)`);
