import { describe, expect, it } from "vitest"

import { defaultLocale } from "./config"
import { pickLocale } from "./detect"

describe("pickLocale", () => {
  it("picks the first site language the visitor accepts", () => {
    expect(pickLocale("nb-NO,nb;q=0.9,en;q=0.8")).toBe("nb")
    expect(pickLocale("en-GB,en;q=0.9")).toBe("en")
  })

  it("follows the quality values, not the order", () => {
    expect(pickLocale("en;q=0.5,nb;q=0.9")).toBe("nb")
  })

  it("matches a regional tag by its main language", () => {
    expect(pickLocale("en-US")).toBe("en")
  })

  it("skips languages the site does not have", () => {
    expect(pickLocale("de-DE,de;q=0.9,en;q=0.5")).toBe("en")
  })

  it("skips languages with quality 0", () => {
    expect(pickLocale("en;q=0,nb;q=0.1")).toBe("nb")
  })

  it.each([undefined, null, "", "de,fr", "*"])("falls back to the default language for %j", (header) =>
    expect(pickLocale(header)).toBe(defaultLocale),
  )
})
