"use client"

import { motion } from "motion/react"
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

/* --ease-drawer from theme.css. The pane that leaves moves faster than the one that comes in. */
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const
const ENTER = { type: "tween", ease: EASE_DRAWER, duration: 0.4 } as const
const EXIT = { type: "tween", ease: EASE_DRAWER, duration: 0.28 } as const

export function PushPane({
  inert,
  animate,
  className,
  children,
}: {
  inert: boolean
  animate: ComponentProps<typeof motion.div>["animate"]
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (ref.current) ref.current.inert = inert
  }, [inert])

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={animate}
      transition={inert ? EXIT : ENTER}
      className={cn("bg-background", className)}
    >
      {children}
    </motion.div>
  )
}
