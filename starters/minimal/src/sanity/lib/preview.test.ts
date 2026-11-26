import { describe, expect, it } from "vitest"

import { firstBlockText } from "./preview"

describe("firstBlockText", () => {
  it("joins the text of the first block's spans", () => {
    const blocks = [
      { _type: "block", children: [{ text: "Rooms " }, { text: "by the sea" }] },
      { _type: "block", children: [{ text: "Second block" }] },
    ]
    expect(firstBlockText(blocks)).toBe("Rooms by the sea")
  })

  it("skips spans without text", () => {
    expect(firstBlockText([{ children: [{ text: "A" }, { _type: "image" }, { text: "B" }] }])).toBe("AB")
  })

  it.each([undefined, null, "text", [], [{}], [{ children: "no list" }]])("returns nothing for %j", (value) =>
    expect(firstBlockText(value)).toBeUndefined(),
  )
})
