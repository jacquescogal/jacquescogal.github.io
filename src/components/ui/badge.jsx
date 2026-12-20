import * as React from "react"
import { cva } from "class-variance-authority";
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Small labels: a tab of card, letterspaced.
 */
const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 rounded-unit border px-1.5 py-0.5 font-stamp text-legend font-semibold uppercase tracking-stamp whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:h-3 [&>svg]:w-3!",
  {
    variants: {
      variant: {
        default: "border-transparent bg-paint text-paper-2",
        secondary: "border-ink/15 bg-paper-3 text-ink-soft",
        destructive: "border-flag/60 bg-flag/20 text-flag",
        outline: "border-ink/40 bg-transparent text-ink-soft",
        ghost: "border-transparent bg-transparent text-ink-faint",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props} />
  );
}

export { Badge, badgeVariants }
