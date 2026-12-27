import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-[var(--radius-pill)] border border-rule-2 bg-paper-3 px-3 py-2 text-base md:text-sm text-ink transition-[background-color,border-color] duration-150 outline-2 outline-transparent -outline-offset-3 placeholder:text-ink-muted hover:bg-paper-2 focus-visible:border-ink-muted focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-paper-3/60 disabled:opacity-55 aria-invalid:border-operator aria-invalid:outline-operator",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
