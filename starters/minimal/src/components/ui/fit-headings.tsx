import { useEffect } from "react"

/** The headings that keep every word on one line. Their type roles read `--fit-word` (theme.css). */
const HEADINGS = ".text-display, .text-title"

/** A little room, so rounding never pushes the last letter onto the next line. */
const SLACK = 0.98

/**
 * Keeps every word of a text-display or text-title heading on one line, in any language.
 *
 * CSS sizes these headings to their column (`--fit`), which fits a word of about twelve capitals.
 * For a heading with a longer word ("Selskapslokaler", a long event name from SERVOS) this measures
 * the widest word and sets `--fit-word` on that heading: the size at which that word fills the line.
 * Other headings are left alone. Before this runs, a too-long word breaks (`overflow-wrap` on html, app.css).
 *
 * Render it once, in the root document.
 */
export function FitHeadings() {
  useEffect(() => {
    const observed = new Set<HTMLElement>()
    const resize = new ResizeObserver(schedule)
    // Booking pages draw their headings after their data loads, so watch for new ones.
    const changes = new MutationObserver(schedule)
    let frame = 0

    function schedule() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fitAll)
    }

    function fitAll() {
      for (const heading of observed) {
        if (heading.isConnected) continue
        resize.unobserve(heading)
        observed.delete(heading)
      }
      for (const heading of document.querySelectorAll<HTMLElement>(HEADINGS)) {
        if (!observed.has(heading)) {
          observed.add(heading)
          resize.observe(heading)
        }
        fit(heading)
      }
    }

    changes.observe(document.body, { childList: true, subtree: true, characterData: true })
    // Widths are only right once Lateral has loaded.
    void document.fonts.ready.then(schedule)
    schedule()

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      changes.disconnect()
    }
  }, [])

  return null
}

/**
 * The parts of a text that a line may break between: words, and the parts of a hyphenated word
 * ("Stand-up" is "Stand-" and "up"). `start` and `end` are positions in the text.
 */
export function breakUnits(text: string) {
  return [...text.matchAll(/[^\s\-‐–—]+[-‐–—]?/g)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }))
}

/**
 * The largest font size at which a part `widest` px wide at `fontSize` fits in `width`.
 * A word grows in step with its font size, so the answer is `fontSize × width / widest`, less the slack.
 */
export function fittedSize({ fontSize, width, widest }: { fontSize: number; width: number; widest: number }) {
  return widest > 0 ? (fontSize * width * SLACK) / widest : Number.POSITIVE_INFINITY
}

/** Sets `--fit-word` when the widest word does not fit, and keeps an existing one up to date. */
function fit(heading: HTMLElement) {
  const style = getComputedStyle(heading)
  const fontSize = Number.parseFloat(style.fontSize)
  const width = heading.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight)
  if (!fontSize || width <= 0) return

  const widest = widestUnit(heading)
  const current = heading.style.getPropertyValue("--fit-word")
  if (!current && widest <= width) return

  const size = fittedSize({ fontSize, width, widest })
  if (Math.abs(size - Number.parseFloat(current || "0")) > 0.5) heading.style.setProperty("--fit-word", `${size}px`)
}

/** The drawn width of the widest word or word part in the heading. */
function widestUnit(heading: HTMLElement) {
  const range = document.createRange()
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
  let widest = 0
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    for (const { start, end } of breakUnits(node.textContent ?? "")) {
      range.setStart(node, start)
      range.setEnd(node, end)
      // A word that breaks today covers two lines: add up its pieces.
      let width = 0
      for (const rect of range.getClientRects()) width += rect.width
      widest = Math.max(widest, width)
    }
  }
  return widest
}
