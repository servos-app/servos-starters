/**
 * The design-system rules that TypeScript cannot see. `scripts/check-design.ts` runs them on every file
 * in src; `scripts/design-rules.test.ts` shows each rule at work.
 *
 * Class rules (Tailwind classes in src, not in src/sanity or src/lib/servos):
 *   text-size     Use a type role (text-display … text-micro), not text-sm, text-lg or text-[17px].
 *   font-weight   Nothing on this site is bold: no font-medium, font-semibold or font-bold.
 *   transition    Name the properties, for example transition-[opacity,transform]. No transition-all.
 *   shadow        The look is flat. Use a line (border) or a grey band (tone-band).
 *   colour        Use a theme colour (foreground, muted-foreground, night, paper, band …).
 *                 black and white are allowed, for text and shades on photos.
 *   button        <Button> and <ButtonLink> take no height, padding, text role or uppercase.
 *                 Every button has the same size. Change src/components/ui/button.tsx instead.
 *   tailwind      The lints from the Tailwind editor extension, run by Tailwind itself:
 *                 - a class that has a shorter, supported form: h-[2.625rem] → h-10.5, w-[var(--x)] → w-(--x)
 *                 - classes that one class can replace: h-full w-full → size-full
 *                 - two classes in one list that set the same CSS
 *
 * Import rules (each folder may only import from the folders below it):
 *   components/ui       components/ui and lib/utils only
 *   lib/servos          lib/servos only
 *   components/servos   components/ui, components/servos, lib/servos and lib/utils only
 *   components/site     not components/booking, modules (types are allowed) or routes
 *   modules             not components/booking or routes
 *   components/booking  not routes
 *
 * To skip one line, write `check-design-ignore: <reason>` in a comment on that line or the line above.
 */
import { readFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { __unstable__loadDesignSystem } from "@tailwindcss/node"

const src = join(import.meta.dirname, "..", "src")
const stylesheet = join(src, "styles", "app.css")
const tailwind = await __unstable__loadDesignSystem(readFileSync(stylesheet, "utf8"), { base: dirname(stylesheet) })
const classCache = new Map<string, boolean>()
const canonicalCache = new Map<string, string>()

type Layer = { only?: string[]; not?: string[]; typesFrom?: string[]; why: string }

const LAYERS: Record<string, Layer> = {
  "components/ui": {
    only: ["components/ui", "lib/utils"],
    why: "ui parts are generic. Pass text, links and data in as props.",
  },
  "lib/servos": {
    only: ["lib/servos"],
    why: "The SERVOS kit core does not know about the site.",
  },
  "components/servos": {
    only: ["components/ui", "components/servos", "lib/servos", "lib/utils"],
    why: "Kit widgets use the kit and ui parts only. Pass site things in as props.",
  },
  "components/site": {
    not: ["components/booking", "modules", "routes"],
    typesFrom: ["modules"],
    why: "Booking pages and modules use site parts, not the other way round.",
  },
  modules: {
    not: ["components/booking", "routes"],
    why: "Booking pages use modules, not the other way round.",
  },
  "components/booking": {
    not: ["routes"],
    why: "Routes load the data and pass it to the page as props.",
  },
}

const TYPE_ROLES = "display|title|heading|subtitle|body|small|micro"
const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"

const CLASS_RULES: { rule: string; test: RegExp; message: (utility: string) => string }[] = [
  {
    rule: "text-size",
    test: /^text-((xs|sm|base|lg|xl|[2-9]xl)(\/.*)?|\[(\d|length:).*)$/,
    message: (utility) =>
      `"${utility}" is a raw text size. Use a type role: text-${TYPE_ROLES.replaceAll("|", ", text-")}.`,
  },
  {
    rule: "font-weight",
    test: /^font-(medium|semibold|bold|extrabold|black)$/,
    message: (utility) => `"${utility}": nothing on this site is bold.`,
  },
  {
    rule: "transition",
    test: /^transition-all$/,
    message: () => `"transition-all" animates layout too. Name the properties: transition-[opacity,transform].`,
  },
  {
    rule: "shadow",
    test: /^(drop-)?shadow(-(?!none$).+)?$/,
    message: (utility) => `"${utility}": the look is flat. Use a border or tone-band.`,
  },
  {
    rule: "colour",
    test: new RegExp(`^[a-z-]+-((${PALETTE})-\\d{2,3}|\\[(#|rgb|hsl|oklch|color:)).*$`),
    message: (utility) => `"${utility}" is a raw colour. Use a theme colour from src/styles/theme.css.`,
  },
]

/** Classes a <Button> or <ButtonLink> may not take: they change its size or its text. */
const BUTTON_SIZE = new RegExp(`^(-?(h|min-h|max-h|size|p|px|py|pt|pb|pl|pr|ps|pe)-.+|uppercase|text-(${TYPE_ROLES}))$`)

export type Rewrite = { index: number; from: string; to: string }
export type Problem = { line: number; column: number; rule: string; message: string }

/**
 * Checks one file. `path` is relative to src, for example "components/ui/button.tsx".
 * Returns the problems, and the classes that have a shorter form. With `fix`, those classes are
 * returned as rewrites only; without it, each one is also a problem.
 */
export function checkSource(path: string, original: string, { fix = false } = {}) {
  const code = blankComments(original)
  const lineStarts = [0, ...[...original.matchAll(/\n/g)].map((match) => match.index + 1)]
  const ignored = ignoredLines(original)
  const isIgnored = (index: number) => ignored.has(lineOf(lineStarts, index))
  const problems: Problem[] = []
  const rewrites: Rewrite[] = []

  const report = (index: number, rule: string, message: string) => {
    if (isIgnored(index)) return
    const line = lineOf(lineStarts, index)
    problems.push({ line, column: index - lineStarts[line - 1] + 1, rule, message })
  }

  checkImports(path, code, layerOf(path), report)

  if (!path.startsWith("sanity/") && !path.startsWith("lib/servos/")) {
    for (const words of literalWords(code, 0, code.length)) {
      for (const { word, index } of words) {
        const utility = withoutVariants(word)
        for (const { rule, test, message } of CLASS_RULES) {
          if (test.test(utility)) report(index, rule, message(utility))
        }
      }
      for (const rewrite of checkTailwind(words, report)) {
        if (fix && !isIgnored(rewrite.index)) rewrites.push(rewrite)
        else report(rewrite.index, "tailwind", `"${rewrite.from}" can be written "${rewrite.to}".`)
      }
    }
    checkButtons(code, report)
  }

  return { problems, rewrites }
}

/** The text with each rewrite applied. */
export function applyRewrites(text: string, rewrites: Rewrite[]) {
  let result = text
  for (const { index, from, to } of rewrites.toSorted((a, b) => b.index - a.index)) {
    result = result.slice(0, index) + to + result.slice(index + from.length)
  }
  return result
}

/** The folder a file belongs to: "components/ui", "lib/servos", "modules" … */
function layerOf(path: string) {
  const [first, second = ""] = path.replace(/\.tsx?$/, "").split("/")
  return first === "components" || first === "lib" ? `${first}/${second}` : first
}

/** Replaces comments with spaces. Every character keeps its place, so line and column numbers stay right. */
function blankComments(text: string) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`\w])\/\/.*$/gm, (comment, before: string) => before + " ".repeat(comment.length - before.length))
}

function ignoredLines(text: string) {
  const lines = new Set<number>()
  text.split("\n").forEach((line, index) => {
    if (line.includes("check-design-ignore")) lines.add(index + 1).add(index + 2)
  })
  return lines
}

function lineOf(lineStarts: number[], index: number) {
  let low = 0
  let high = lineStarts.length - 1
  while (low < high) {
    const middle = Math.ceil((low + high) / 2)
    if (lineStarts[middle] <= index) low = middle
    else high = middle - 1
  }
  return low + 1
}

/**
 * The words of each string literal between `start` and `end`, one list per literal, each with its index in the file.
 * Words that touch a `${…}` are left out: their final text is only known when the code runs.
 */
function* literalWords(code: string, start: number, end: number) {
  const strings = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g
  strings.lastIndex = start
  for (let literal = strings.exec(code); literal && literal.index < end; literal = strings.exec(code)) {
    const offset = literal.index + 1
    yield [...literal[0].slice(1, -1).matchAll(/\S+/g)]
      .filter((word) => !/[{}$`"]/.test(word[0]))
      .map((word) => ({ word: word[0], index: offset + word.index }))
  }
}

/**
 * The Tailwind editor lints for one class list. Returns the classes that have a shorter form, and reports
 * the classes that one class can replace and the classes that set the same CSS.
 */
function checkTailwind(
  words: { word: string; index: number }[],
  report: (index: number, rule: string, message: string) => void,
) {
  const classes = words.filter(({ word }) => isClass(word))
  const rewrites: Rewrite[] = []
  for (const { word, index } of classes) {
    const shorter = canonical(word)
    if (shorter !== word) rewrites.push({ index, from: word, to: shorter })
  }
  if (classes.length < 2) return rewrites

  const list = classes.map(({ word }) => canonical(word))
  const together = tailwind.canonicalizeCandidates(list, { rem: 16, collapse: true })
  if (together.length < new Set(list).size) {
    const replaced = list.filter((name) => !together.includes(name))
    const added = together.filter((name) => !list.includes(name))
    report(
      classes[list.indexOf(replaced[0])].index,
      "tailwind",
      added.length > 0
        ? `"${replaced.join(" ")}" can be written "${added.join(" ")}".`
        : `"${replaced.join(" ")}" does nothing here: another class in the list already sets it.`,
    )
  }

  const seen = new Map<string, string>()
  for (const { word, index } of classes) {
    const css = declarations(word)
    if (!css) continue
    const other = seen.get(css)
    if (other && other !== word) report(index, "tailwind", `"${other}" and "${word}" set the same CSS. Keep one.`)
    seen.set(css, word)
  }
  return rewrites
}

function isClass(word: string) {
  if (!classCache.has(word)) classCache.set(word, tailwind.parseCandidate(word).length > 0)
  return classCache.get(word)
}

function canonical(word: string) {
  if (!canonicalCache.has(word))
    canonicalCache.set(word, tailwind.canonicalizeCandidates([word], { rem: 16 })[0] ?? word)
  return canonicalCache.get(word) ?? word
}

/**
 * What a class sets: its variants plus the CSS properties it writes. Two classes with the same key fight,
 * like `flex hidden` or `md:p-4 md:p-6`. Empty for a class that sets no property.
 */
function declarations(word: string) {
  const [candidate] = tailwind.parseCandidate(word)
  if (!candidate) return ""
  const properties = new Set<string>()
  type Node = { kind: string; name?: string; property?: string; nodes?: Node[] }
  // Skip Tailwind's own `--tw-*` variables and the `@property` blocks that register them.
  const walk = (nodes: Node[]) => {
    for (const node of nodes) {
      if (node.kind === "declaration" && node.property && !node.property.startsWith("--tw-"))
        properties.add(node.property)
      else if (node.nodes && node.name !== "@property") walk(node.nodes)
    }
  }
  walk(tailwind.candidatesToAst([word])[0] ?? [])
  if (properties.size === 0) return ""
  const variants = candidate.variants.map((variant) => tailwind.printVariant(variant)).join(":")
  return `${variants}${candidate.important ? "!" : ""}|${[...properties].toSorted().join(",")}`
}

function withoutVariants(word: string) {
  let depth = 0
  let last = -1
  for (let index = 0; index < word.length; index += 1) {
    if (word[index] === "[") depth += 1
    else if (word[index] === "]") depth -= 1
    else if (word[index] === ":" && depth === 0) last = index
  }
  return word.slice(last + 1).replace(/^!|!$/g, "")
}

function checkImports(
  path: string,
  code: string,
  layer: string,
  report: (index: number, rule: string, message: string) => void,
) {
  const rules = LAYERS[layer]
  if (!rules) return
  const imports =
    /^\s*(?:import|export)\s+(type\s+)?(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/gm
  for (const match of code.matchAll(imports)) {
    const specifier = match[2] ?? match[3]
    const target = targetLayer(path, specifier)
    if (!target || target === layer) continue
    const typeOnly = Boolean(match[1])
    const allowed = rules.only
      ? rules.only.includes(target)
      : !rules.not?.includes(target) || (typeOnly && Boolean(rules.typesFrom?.includes(target)))
    if (!allowed) {
      report(
        match.index + match[0].indexOf(specifier),
        "imports",
        `${layer} may not import ${target} ("${specifier}"). ${rules.why}`,
      )
    }
  }
}

function targetLayer(path: string, specifier: string) {
  if (specifier.startsWith("@/")) return layerOf(specifier.slice(2))
  if (specifier.startsWith(".")) return layerOf(relative(src, resolve(dirname(join(src, path)), specifier)))
  return null
}

/** Finds each <Button …> and <ButtonLink …> tag and checks the classes in its className. */
function checkButtons(code: string, report: (index: number, rule: string, message: string) => void) {
  for (const tag of code.matchAll(/<(Button|ButtonLink)(?=[\s/>])/g)) {
    const end = tagEnd(code, tag.index)
    const className = /\sclassName=/g
    className.lastIndex = tag.index
    const attribute = className.exec(code)
    if (!attribute || attribute.index > end) continue
    const valueEnd = attributeEnd(code, attribute.index + attribute[0].length)
    for (const { word, index } of [...literalWords(code, attribute.index, valueEnd)].flat()) {
      const utility = withoutVariants(word)
      if (BUTTON_SIZE.test(utility)) {
        report(
          index,
          "button",
          `"${utility}" on <${tag[1]}>: every button has the same size and case. Change src/components/ui/button.tsx instead.`,
        )
      }
    }
  }
}

/** The index of the `>` that closes the JSX tag starting at `start`. Skips `>` inside `{…}` and strings. */
function tagEnd(code: string, start: number) {
  let depth = 0
  let quote = ""
  for (let index = start + 1; index < code.length; index += 1) {
    const char = code[index]
    if (quote) {
      if (char === "\\") index += 1
      else if (char === quote) quote = ""
    } else if (char === '"' || char === "'" || char === "`") quote = char
    else if (char === "{") depth += 1
    else if (char === "}") depth -= 1
    else if (char === ">" && depth === 0) return index
  }
  return code.length
}

/** The end of a JSX attribute value that starts at `start`: a string or a `{…}` block. */
function attributeEnd(code: string, start: number) {
  if (code[start] !== "{") return code.indexOf(code[start], start + 1) + 1
  let depth = 0
  for (let index = start; index < code.length; index += 1) {
    if (code[index] === "{") depth += 1
    else if (code[index] === "}" && --depth === 0) return index + 1
  }
  return code.length
}
