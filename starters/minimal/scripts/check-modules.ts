/**
 * Checks that every folder in src/modules is a complete module:
 * - it has schema.ts, query.ts and component.tsx
 * - its schema type is `module.<folder name in camelCase>`
 * - it is registered in src/modules/studio.ts and src/modules/index.tsx
 *
 * Run: npm run check:modules
 */
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dirname, "..", "src", "modules")
const studio = readFileSync(join(root, "studio.ts"), "utf8")
const site = readFileSync(join(root, "index.tsx"), "utf8")
const problems: string[] = []

const folders = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

for (const folder of folders) {
  const type = `module.${folder.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase())}`

  for (const file of ["schema.ts", "query.ts", "component.tsx"]) {
    if (!existsSync(join(root, folder, file))) problems.push(`${folder}: ${file} is missing`)
  }

  const schemaFile = join(root, folder, "schema.ts")
  if (existsSync(schemaFile) && !readFileSync(schemaFile, "utf8").includes(`name: "${type}"`)) {
    problems.push(`${folder}: the schema name must be "${type}"`)
  }
  if (!studio.includes(`"./${folder}/schema"`)) {
    problems.push(`${folder}: import its schema in src/modules/studio.ts`)
  }
  if (!site.includes(`"./${folder}/query"`) || !site.includes(`"./${folder}/component"`)) {
    problems.push(`${folder}: import its query and component in src/modules/index.tsx`)
  }
  if (!site.includes(`_type == "${type}"`)) {
    problems.push(`${folder}: add a "${type}" line to MODULES in src/modules/index.tsx`)
  }
}

if (problems.length > 0) {
  console.error(`Module check failed:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`)
  process.exit(1)
}
console.log(`Module check passed: ${folders.length} modules.`)
