import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * An input well: a slot cut into the card, with a blue caret and a drawn
 * outline on focus. Values are typed in the label face.
 */
function Input({
  className,
  type,
  ...props
}) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-unit border border-ink/15 bg-paper-2 px-3 py-1 font-stamp text-caption text-ink shadow-well caret-paint transition-colors outline-none placeholder:text-ink-faint focus-visible:border-paint focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-paint disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-paper-2 disabled:opacity-60",
        className
      )}
      {...props} />
  );
}

export { Input }
