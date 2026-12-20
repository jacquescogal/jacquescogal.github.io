import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({
  className,
  ...props
}) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-16 w-full rounded-unit border border-ink/15 bg-paper-2 px-3 py-2 font-stamp text-caption leading-6 text-ink shadow-well caret-paint transition-colors outline-none placeholder:text-ink-faint focus-visible:border-paint focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-paint disabled:cursor-not-allowed disabled:bg-paper-2 disabled:opacity-60",
        className
      )}
      {...props} />
  );
}

export { Textarea }
