import { motion, MotionConfig } from "motion/react"
import { useEffect, useRef, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * One row in a list of choices (rooms, times, extras): no box, a 1px line under it. The parent
 * list draws the line on top (`border-t`). Put a radio or checkbox input (`sr-only`) in it: the row
 * is its label. The selected row gets `bg-secondary` and a filled dot. `fixed` is a row the guest
 * cannot change: no input, no dot. `detail` opens under the row while `open` is true.
 *
 * ```tsx
 * <div role="radiogroup" className="flex flex-col border-t border-border">
 *   <ChoiceCard>
 *     <input type="radio" name="room" className="sr-only" checked={picked} onChange={pick} />
 *     <span className="flex-1 text-body">Carpenters Room</span>
 *   </ChoiceCard>
 * </div>
 * ```
 */
export function ChoiceCard({
  children,
  detail,
  open = false,
  fixed = false,
}: {
  children: ReactNode
  detail?: ReactNode
  open?: boolean
  fixed?: boolean
}) {
  const Header = fixed ? "div" : "label"
  const detailRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (detailRef.current) detailRef.current.inert = !open
  }, [open])

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden border-b border-border",
        !fixed &&
          "transition-[background-color,opacity] duration-200 ease-out select-none has-checked:bg-secondary has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset has-disabled:opacity-50",
      )}
    >
      <Header
        className={cn(
          "group/choice flex items-center gap-4 py-4",
          !fixed &&
            "cursor-pointer transition-transform duration-150 ease-out active:scale-[0.985] has-disabled:cursor-not-allowed has-disabled:active:scale-100 motion-reduce:transition-none",
        )}
      >
        {children}
        {!fixed && (
          <span
            aria-hidden="true"
            className="size-3 shrink-0 rounded-full border border-input transition-[background-color,border-color] duration-150 ease-out group-has-checked/choice:border-foreground group-has-checked/choice:bg-foreground"
          />
        )}
      </Header>
      {detail && (
        <MotionConfig reducedMotion="user">
          <motion.div
            initial={false}
            animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            ref={detailRef}
            className="overflow-hidden"
          >
            <div className="pb-4">{detail}</div>
          </motion.div>
        </MotionConfig>
      )}
    </div>
  )
}
