// Writes one robot pickup line to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output). Node 22, stdlib only.
// The gate wants UTF-8 text of 1-200 characters, not only whitespace, so
// the line is validated up front and read back byte for byte after writing.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Every sensor I own says you're just a person \u2014 so why did my whole system just call you home?";

const MAX_CHARS = 200;

// Count characters as code points, the way the gate counts them.
const charCount = [...LINE].length;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Every gate rule, checked before anything is written.
function validateLine(line: string): void {
  if (line.length === 0) fail("line is empty");
  if (line.trim().length === 0) fail("line is only whitespace");
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be exactly one line");
  }
  if (charCount > MAX_CHARS) {
    fail(`line is ${charCount} chars, over the ${MAX_CHARS} limit`);
  }
}

// The file on disk must be the line, byte for byte, no trailing newline.
function verifyWritten(outPath: string): void {
  const back = readFileSync(outPath, "utf8");
  if (back !== LINE) fail("read-back mismatch: file does not match the line");
  if (Buffer.byteLength(back, "utf8") !== Buffer.byteLength(LINE, "utf8")) {
    fail("read-back byte length mismatch");
  }
}

function main(): void {
  validateLine(LINE);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const outPath = join(outDir, "entry.txt");

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, LINE, "utf8"); // no trailing newline
  verifyWritten(outPath);

  console.log(`wrote ${outPath} (${charCount} chars)`);
}

main();
