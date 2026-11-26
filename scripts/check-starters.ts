/**
 * Checks that every starter can be copied out of this repo on its own
 * (this is what `create-servos-app` will do):
 * - it has starter.json, .env.example, .gitignore and README.md
 * - no dependency points into the monorepo (`workspace:` or `file:`)
 *
 * Run: npm run check
 */
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const startersDir = join(import.meta.dirname, "..", "starters")
const problems: string[] = []

const starters = readdirSync(startersDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

for (const starter of starters) {
  const dir = join(startersDir, starter)
  for (const file of ["starter.json", ".env.example", ".gitignore", "README.md", "package.json"]) {
    if (!existsSync(join(dir, file))) problems.push(`${starter}: ${file} is missing`)
  }

  const pkgFile = join(dir, "package.json")
  if (!existsSync(pkgFile)) continue
  const pkg = JSON.parse(readFileSync(pkgFile, "utf8"))
  for (const field of ["dependencies", "devDependencies"]) {
    for (const [name, version] of Object.entries<string>(pkg[field] ?? {})) {
      if (/^(workspace|file|link):/.test(version)) {
        problems.push(`${starter}: ${name} uses "${version}". Starters must install from npm.`)
      }
    }
  }
}

if (problems.length > 0) {
  console.error(`Starter check failed:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`)
  process.exit(1)
}
console.log(`Starter check passed: ${starters.join(", ")}.`)
