/**
 * The plain text of the first rich-text block, for a preview in Studio.
 * Studio hands preview values over untyped, so this checks their shape instead of trusting it.
 */
export function firstBlockText(blocks: unknown): string | undefined {
  if (!Array.isArray(blocks)) return undefined
  const first: unknown = blocks[0]
  if (typeof first !== "object" || first === null || !("children" in first) || !Array.isArray(first.children)) {
    return undefined
  }
  return first.children
    .map((child: unknown) =>
      typeof child === "object" && child !== null && "text" in child && typeof child.text === "string"
        ? child.text
        : "",
    )
    .join("")
}
