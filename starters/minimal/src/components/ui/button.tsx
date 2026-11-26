import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"
import { forwardRef, type ComponentPropsWithoutRef } from "react"

import { cn } from "@/lib/utils"

/**
 * The one button for the site and the SERVOS kit (the SERVOS kit imports it from here too).
 *
 * A thin pill: 1px line, the `text-small` role, the `--button-radius` token.
 * `outline` is the normal button. `default` (filled) is for the one main action in a
 * booking step. Hover fills the outline. Press scales to 0.97. Reduced motion drops the scale.
 *
 * Every text button has the same height and sentence case, wherever it is.
 * Do not add a height, padding, text size or `uppercase` where you use it; change it here.
 * Round icon buttons: `icon` matches the text button's height, `icon-sm` is for steppers and close buttons in panels.
 */
const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-button border text-small whitespace-nowrap select-none",
    "transition-[transform,background-color,color,border-color,opacity] duration-150 ease-out active:scale-[0.97]",
    "motion-reduce:transition-colors motion-reduce:active:scale-100",
    "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        outline: "border-foreground hover:bg-foreground hover:text-background",
        default: "border-foreground bg-foreground text-background hover:bg-foreground/85",
        ghost: "border-transparent hover:border-foreground",
        destructive: "border-destructive text-destructive hover:bg-destructive hover:text-white",
        link: "h-auto! rounded-none border-0 px-0! underline decoration-1 underline-offset-4 hover:decoration-transparent",
        /* On a photo: white whatever the surface. */
        light: "border-white text-white hover:bg-white hover:text-night",
      },
      size: {
        default: "h-10.5 px-5",
        icon: "size-10.5 rounded-full",
        "icon-sm": "size-9 rounded-full",
      },
    },
    defaultVariants: { variant: "outline", size: "default" },
  },
)

type ButtonVariants = VariantProps<typeof buttonVariants>

type ButtonProps = ComponentPropsWithoutRef<"button"> & ButtonVariants & { asChild?: boolean }

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, asChild = false, ...props },
  ref,
) {
  const Comp = asChild ? Slot.Root : "button"
  return <Comp ref={ref} data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
})

export { Button, buttonVariants, type ButtonVariants }
