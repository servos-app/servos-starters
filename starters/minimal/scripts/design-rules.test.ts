import { describe, expect, it } from "vitest"

import { applyRewrites, checkSource } from "./design-rules.ts"

/** The rules each line of `code` breaks, as "rule: message". */
function rulesIn(code: string, path = "components/site/example.tsx") {
  return checkSource(path, code).problems.map((problem) => problem.rule)
}

describe("class rules", () => {
  it.each([
    ["text-size", '<p className="text-sm" />'],
    ["text-size", '<p className="md:text-[17px]" />'],
    ["font-weight", '<p className="font-semibold" />'],
    ["transition", '<p className="transition-all" />'],
    ["shadow", '<div className="shadow-md" />'],
    ["colour", '<p className="text-red-500" />'],
    ["colour", '<p className="bg-[#ff0000]" />'],
  ])("reports %s in %s", (rule, code) => {
    expect(rulesIn(code)).toContain(rule)
  })

  it.each([
    '<h1 className="text-display text-balance" />',
    '<p className="text-small text-muted-foreground" />',
    '<div className="shadow-none transition-[opacity,scale] duration-200" />',
    '<div className="bg-black/40 text-white" />',
  ])("accepts %s", (code) => {
    expect(rulesIn(code)).toEqual([])
  })

  it("leaves Studio files and the SERVOS kit core alone", () => {
    expect(rulesIn('const style = "text-sm font-bold"', "sanity/structure.ts")).toEqual([])
    expect(rulesIn('const style = "text-sm font-bold"', "lib/servos/widget.tsx")).toEqual([])
  })

  it("skips a line with a check-design-ignore comment, and the line under it", () => {
    const code = '// check-design-ignore: a test\nconst a = "text-sm"\nconst b = "text-sm"'
    expect(checkSource("components/site/example.tsx", code).problems.map((problem) => problem.line)).toEqual([3])
  })

  it("does not read classes in comments", () => {
    expect(rulesIn('/* "text-sm" */\n// "font-bold"\nconst a = 1')).toEqual([])
  })
})

describe("tailwind rule", () => {
  it("rewrites a class to its shorter form", () => {
    const code = '<div className="h-[2.625rem] w-[var(--x)]" />'
    const { problems, rewrites } = checkSource("components/site/example.tsx", code, { fix: true })

    expect(problems).toEqual([])
    expect(rewrites.map(({ from, to }) => [from, to])).toEqual([
      ["h-[2.625rem]", "h-10.5"],
      ["w-[var(--x)]", "w-(--x)"],
    ])
    expect(applyRewrites(code, rewrites)).toBe('<div className="h-10.5 w-(--x)" />')
  })

  it("reports the shorter form as a problem when it does not fix", () => {
    expect(checkSource("components/site/example.tsx", '<i className="h-[2.625rem]" />').problems).toEqual([
      { line: 1, column: 15, rule: "tailwind", message: '"h-[2.625rem]" can be written "h-10.5".' },
    ])
  })

  it("reports classes that one class can replace", () => {
    const [problem] = checkSource("components/site/example.tsx", '<i className="h-full w-full" />').problems
    expect(problem?.message).toContain("size-full")
  })

  it("reports two classes that set the same CSS", () => {
    expect(rulesIn('<i className="p-2 p-4" />')).toContain("tailwind")
  })

  it("allows the same property under different variants", () => {
    expect(rulesIn('<i className="p-2 md:p-4 data-[state=open]:p-6" />')).toEqual([])
  })
})

describe("button rule", () => {
  it("reports a size, padding, text role or uppercase on a Button", () => {
    const code = '<Button className="h-12 px-8 text-small uppercase" variant="outline">Book</Button>'
    expect(rulesIn(code)).toEqual(["button", "button", "button", "button"])
  })

  it("allows layout classes on a ButtonLink", () => {
    expect(rulesIn('<ButtonLink href="/" className="w-full md:w-auto">Book</ButtonLink>')).toEqual([])
  })
})

describe("import rule", () => {
  it("keeps ui parts generic", () => {
    expect(rulesIn('import { Faq } from "@/components/site/faq"', "components/ui/thing.tsx")).toEqual(["imports"])
    expect(rulesIn('import { cn } from "@/lib/utils"', "components/ui/thing.tsx")).toEqual([])
  })

  it("resolves relative imports to their folder", () => {
    expect(rulesIn('import { Hero } from "../../modules/hero/component"', "components/site/thing.tsx")).toEqual([
      "imports",
    ])
  })

  it("lets site parts import types, not code, from modules", () => {
    expect(rulesIn('import type { ModuleData } from "@/modules/types"', "components/site/thing.tsx")).toEqual([])
    expect(rulesIn('import { Modules } from "@/modules/render"', "components/site/thing.tsx")).toEqual(["imports"])
  })

  it("keeps booking pages out of routes", () => {
    expect(rulesIn('import { Route } from "@/routes/__root"', "components/booking/thing.tsx")).toEqual(["imports"])
  })
})
