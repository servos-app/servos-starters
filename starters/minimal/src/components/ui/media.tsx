import { forwardRef, useState, type ComponentPropsWithoutRef } from "react"

import { cn } from "@/lib/utils"

/**
 * A box for a photo: grey until the photo arrives, square corners, nothing spills out.
 * Give it a size or an aspect ratio; put a `FadeImage` with `absolute inset-0 size-full` inside.
 *
 * ```tsx
 * <MediaFrame className="aspect-4/3">
 *   <FadeImage src={url} alt="" className="absolute inset-0 size-full object-cover" />
 * </MediaFrame>
 * ```
 */
export function MediaFrame({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("relative overflow-hidden bg-secondary", className)} {...props} />
}

/**
 * An `<img>` that fades in once it has loaded, so a photo never paints in stripes.
 * `priority` is for the first large photo on a page: it loads at once and does not fade.
 */
export const FadeImage = forwardRef<
  HTMLImageElement,
  ComponentPropsWithoutRef<"img"> & { alt: string; priority?: boolean }
>(function FadeImage({ alt, priority = false, className, onLoad, ...props }, forwardedRef) {
  const [loaded, setLoaded] = useState(priority)

  return (
    <img
      ref={(element) => {
        // A cached photo can finish before React hydrates; then onLoad never fires.
        if (element?.complete && element.naturalWidth > 0) setLoaded(true)
        if (typeof forwardedRef === "function") forwardedRef(element)
        else if (forwardedRef) forwardedRef.current = element
      }}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      draggable={false}
      onLoad={(event) => {
        setLoaded(true)
        onLoad?.(event)
      }}
      className={cn(
        !priority && "transition-opacity duration-500 ease-out motion-reduce:transition-none",
        !priority && !loaded && "opacity-0",
        className,
      )}
      {...props}
    />
  )
})
