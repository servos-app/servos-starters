/**
 * Runs the design rules (`scripts/design-rules.ts`) on every file in src.
 * Each problem prints as `file:line:column  rule  message`.
 *
 * Run: npm run check:design
 * Fix: npm run fix (rewrites each class to its shorter form, then formats the code)
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"

import { applyRewrites, checkSource } from "./design-rules.ts"

const src = join(import.meta.dirname, "..", "src")
const fix = process.argv.includes("--fix")

const problems: string[] = []
let fileCount = 0
let fixedCount = 0

for (const file of sourceFiles(src)) {
  fileCount += 1
  const path = relative(src, file)
  const original = readFileSync(file, "utf8")
  const result = checkSource(path, original, { fix })
  for (const { line, column, rule, message } of result.problems) {
    problems.push(`src/${path}:${line}:${column}  ${rule}  ${message}`)
  }
  if (result.rewrites.length > 0) {
    writeFileSync(file, applyRewrites(original, result.rewrites))
    fixedCount += result.rewrites.length
  }
}

if (fix) console.log(`Rewrote ${fixedCount} class${fixedCount === 1 ? "" : "es"} to the shorter form.`)

if (problems.length > 0) {
  console.error(`Design check failed: ${problems.length} problem${problems.length === 1 ? "" : "s"}.\n`)
  console.error(problems.map((problem) => `  ${problem}`).join("\n"))
  console.error(
    `\nThe rules are at the top of scripts/design-rules.ts. \`npm run fix\` rewrites the "can be written" classes.` +
      `\nTo skip one line: // check-design-ignore: <reason>`,
  )
  process.exit(1)
}
console.log(`Design check passed: ${fileCount} files.`)

function sourceFiles(directory: string) {
  return readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name) && !/\.(gen|d)\.ts$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .toSorted()
}
