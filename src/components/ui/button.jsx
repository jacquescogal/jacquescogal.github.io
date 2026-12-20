import * as React from "react"
import { cva } from "class-variance-authority";
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Controls are tabs of card with a hard shadow under them. Pressing one
 * pushes it down onto the sheet: it travels the depth of its shadow and the
 * shadow goes. Pool blue is the primary action; the rest are white card.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-1.5 rounded-unit border font-stamp text-label font-semibold uppercase tracking-stamp whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-150 outline-none select-none disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:h-3.5 [&_svg:not([class*=\'size-\'])]:w-3.5",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-paint text-paper-2 shadow-tab-paint hover:bg-paint-dim active:translate-y-[3px] active:shadow-none",
        outline:
          "border-transparent bg-paper-2 text-ink shadow-tab hover:text-paint-dim active:translate-y-[3px] active:shadow-none",
        secondary:
          "border-ink/15 bg-paper-3 text-ink-soft hover:bg-paper-4 hover:text-ink active:translate-y-px",
        ghost:
          "border-transparent text-ink-soft hover:bg-paint/10 hover:text-paint-dim active:translate-y-px",
        destructive:
          "border-flag/70 bg-flag/10 text-flag hover:bg-flag/20 active:translate-y-px",
        link:
          "border-transparent text-paint-dim underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3",
        xs: "h-6 px-2 text-legend [&_svg:not([class*=\'size-\'])]:h-3 [&_svg:not([class*=\'size-\'])]:w-3",
        sm: "h-8 px-2.5 text-legend [&_svg:not([class*=\'size-\'])]:h-3 [&_svg:not([class*=\'size-\'])]:w-3",
        lg: "h-11 px-5 text-caption",
        icon: "h-9 w-9",
        "icon-xs": "h-6 w-6 [&_svg:not([class*=\'size-\'])]:h-3 [&_svg:not([class*=\'size-\'])]:w-3",
        "icon-sm": "h-8 w-8 [&_svg:not([class*=\'size-\'])]:h-3 [&_svg:not([class*=\'size-\'])]:w-3",
        "icon-lg": "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

const Button = React.forwardRef(({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}, ref) => {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      ref={ref}
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props} />
  );
});
Button.displayName = "Button";

export { Button, buttonVariants }
