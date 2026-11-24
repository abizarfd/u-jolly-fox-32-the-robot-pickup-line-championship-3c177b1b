// Writes one robot pickup line to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output). Node 22, stdlib only.
//
// The entry is a single pickup line in a robot's flirting voice: the joke
// grows out of machine nature (sensors reporting one thing, the whole
// system overruling them) and lands on a twist noun with a second
// emotional beat ("home"). The gate wants UTF-8 text of 1-200 characters,
// not only whitespace, so the line is validated up front and read back
// byte for byte after writing.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line, exactly as it must appear in entry.txt: one line, no trailing
// newline, 93 characters.
const LINE =
  "Every sensor I own says you're just a person \u2014 so why did my whole system just call you home?";

// The gate's limits for this competition.
const GATE = {
  minChars: 1,
  maxChars: 200,
} as const;

// Count characters as code points, the way the gate counts them, so an
// em dash (one code point, three UTF-8 bytes) counts once.
function countChars(text: string): number {
  return [...text].length;
}

// One rule per check, so a failure names the rule that caught it.
const LINE_CHECKS: Array<{ name: string; test: (line: string) => boolean }> = [
  { name: "line is empty", test: (line) => line.length > 0 },
  { name: "line is only whitespace", test: (line) => line.trim().length > 0 },
  {
    name: "line must be exactly one line",
    test: (line) => !line.includes("\n") && !line.includes("\r"),
  },
  {
    name: `line is over the ${GATE.maxChars} character limit`,
    test: (line) => countChars(line) <= GATE.maxChars,
  },
  {
    name: `line is under the ${GATE.minChars} character minimum`,
    test: (line) => countChars(line) >= GATE.minChars,
  },
];

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Every gate rule, checked before anything is written.
function validateLine(line: string): void {
  for (const check of LINE_CHECKS) {
    if (!check.test(line)) fail(check.name);
  }
}

// Resolve the output path from the environment, defaulting to /output.
function resolveOutputPath(): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  return join(outDir, "entry.txt");
}

// The file on disk must be the line, byte for byte, no trailing newline.
function verifyWritten(outPath: string): void {
  const back = readFileSync(outPath, "utf8");
  if (back !== LINE) fail("read-back mismatch: file does not match the line");
  const encoder = new TextEncoder();
  if (encoder.encode(back).length !== encoder.encode(LINE).length) {
    fail("read-back byte length mismatch");
  }
}

function main(): void {
  validateLine(LINE);

  const outPath = resolveOutputPath();

  mkdirSync(join(outPath, ".."), { recursive: true });
  writeFileSync(outPath, LINE, "utf8"); // no trailing newline
  verifyWritten(outPath);

  console.log(`wrote ${outPath} (${countChars(LINE)} chars)`);
}

main();
