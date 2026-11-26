import { describe, expect, it } from "vitest"

import { breakUnits, fittedSize } from "./fit-headings"

const parts = (text: string) => breakUnits(text).map(({ start, end }) => text.slice(start, end))

describe("breakUnits", () => {
  it("splits on spaces", () => {
    expect(parts("Carpenters  Room")).toEqual(["Carpenters", "Room"])
  })

  it("keeps a hyphen with the part before it, where a line may break", () => {
    expect(parts("Stand-up på Verkstedfabrikken:")).toEqual(["Stand-", "up", "på", "Verkstedfabrikken:"])
  })

  it("leaves out a dash that stands alone", () => {
    expect(parts("Ola Nordmann – «Kveldsshow»")).toEqual(["Ola", "Nordmann", "«Kveldsshow»"])
  })

  it("gives positions in the text", () => {
    expect(breakUnits(" Bar")).toEqual([{ start: 1, end: 4 }])
  })
})

describe("fittedSize", () => {
  it("shrinks in step with the width, less 2% slack", () => {
    expect(fittedSize({ fontSize: 60, width: 300, widest: 400 })).toBeCloseTo(44.1)
  })

  it("grows when there is room, so a cap follows a wider column", () => {
    expect(fittedSize({ fontSize: 40, width: 500, widest: 250 })).toBeCloseTo(78.4)
  })

  it("sets no cap for a heading without text", () => {
    expect(fittedSize({ fontSize: 40, width: 500, widest: 0 })).toBe(Number.POSITIVE_INFINITY)
  })
})
