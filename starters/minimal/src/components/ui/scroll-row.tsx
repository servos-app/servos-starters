import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * A row of cards that scrolls sideways, with thin arrows in the page gutter.
 * The row measures its own width (`@container`) to choose how many cards show at once.
 * The browser does the scrolling (scroll snap), so touch, trackpad and keyboard all work.
 * `perView` is how many cards fit on a wide screen.
 *
 * ```tsx
 * <ScrollRow perView={4} previousLabel="Previous" nextLabel="Next">
 *   {rooms.map((room) => <Card key={room.id} … />)}
 * </ScrollRow>
 * ```
 */
export function ScrollRow({
  children,
  perView = 3,
  previousLabel,
  nextLabel,
  className,
}: {
  children: ReactNode[]
  perView?: 3 | 4
  previousLabel: string
  nextLabel: string
  className?: string
}) {
  const track = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  useEffect(() => {
    const element = track.current
    if (!element) return
    const update = () =>
      setEdges({
        start: element.scrollLeft <= 1,
        end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 1,
      })
    update()
    // A new width or new cards move the end of the row.
    const resize = new ResizeObserver(update)
    resize.observe(element)
    const cards = new MutationObserver(update)
    cards.observe(element, { childList: true })
    element.addEventListener("scroll", update, { passive: true })
    return () => {
      resize.disconnect()
      cards.disconnect()
      element.removeEventListener("scroll", update)
    }
  }, [])

  function move(direction: -1 | 1) {
    const element = track.current
    if (!element) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    element.scrollBy({ left: direction * element.clientWidth * 0.9, behavior: reduce ? "auto" : "smooth" })
  }

  // Each arrow fills the page gutter exactly, so it never sticks out past the edge of the screen.
  const arrow =
    "absolute top-[38%] z-10 hidden w-(--gutter) -translate-y-1/2 justify-center py-2 transition-opacity duration-200 md:flex disabled:pointer-events-none disabled:opacity-0 hover:opacity-60"

  return (
    <div className={cn("@container relative", className)}>
      <div
        ref={track}
        className={cn(
          "flex snap-x snap-mandatory scroll-px-gutter scrollbar-none gap-grid overflow-x-auto overscroll-x-contain px-gutter [&::-webkit-scrollbar]:hidden",
          "*:shrink-0 *:basis-[80%] *:snap-start @2xl:*:basis-[calc((100%-var(--gap))/2)]",
          perView === 3 ? "@5xl:*:basis-[calc((100%-2*var(--gap))/3)]" : "@5xl:*:basis-[calc((100%-3*var(--gap))/4)]",
        )}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label={previousLabel}
        disabled={edges.start}
        onClick={() => move(-1)}
        className={cn(arrow, "left-0")}
      >
        <ChevronLeft aria-hidden className="size-6 stroke-1" />
      </button>
      <button
        type="button"
        aria-label={nextLabel}
        disabled={edges.end}
        onClick={() => move(1)}
        className={cn(arrow, "right-0")}
      >
        <ChevronRight aria-hidden className="size-6 stroke-1" />
      </button>
    </div>
  )
}
