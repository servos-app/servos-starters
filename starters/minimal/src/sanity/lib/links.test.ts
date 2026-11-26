import { describe, expect, it } from "vitest"

import { isExternal, resolveHref } from "./links"

describe("resolveHref", () => {
  it("returns an outside address as it is", () => {
    expect(resolveHref({ kind: "url", url: "https://example.com" }, "en")).toBe("https://example.com")
  })

  it("links a page in its own language", () => {
    expect(resolveHref({ kind: "page", page: { _type: "page", language: "nb", slug: "om" } }, "en")).toBe("/nb/om")
  })

  it("links the front page when the page has no slug", () => {
    expect(resolveHref({ kind: "page", page: { _type: "home", language: "en" } }, "nb")).toBe("/en")
  })

  it("links a page without a language in the current language", () => {
    expect(resolveHref({ kind: "page", page: { _type: "page", slug: "contact" } }, "en")).toBe("/en/contact")
  })

  it("links one offering, a whole section or the booking start", () => {
    expect(resolveHref({ kind: "booking", booking: { section: "stays", id: "abc" } }, "en")).toBe("/en/book/stays/abc")
    expect(resolveHref({ kind: "booking", booking: { section: "events" } }, "nb")).toBe("/nb/book/events")
    expect(resolveHref({ kind: "booking", booking: { section: "not-a-section" } }, "en")).toBe("/en/book")
  })

  it("returns nothing for a link without a kind", () => {
    expect(resolveHref({}, "en")).toBeUndefined()
  })
})

describe("isExternal", () => {
  it.each([
    "https://example.com",
    "http://example.com",
    "//cdn.example.com/a.jpg",
    "mailto:a@example.com",
    "tel:+4700000000",
  ])("treats %s as outside the site", (href) => expect(isExternal(href)).toBe(true))

  it.each(["/en", "/nb/book/stays", "#content"])("treats %s as inside the site", (href) =>
    expect(isExternal(href)).toBe(false),
  )
})
