import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 md:h-9 w-full min-w-0 rounded-[var(--radius-pill)] border border-rule-2 bg-paper-3 px-3 py-1.5 text-base md:text-sm text-ink transition-[background-color,border-color] duration-150 outline-2 outline-transparent -outline-offset-3 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink placeholder:text-ink-muted hover:bg-paper-2 focus-visible:border-ink-muted focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-paper-3/60 disabled:opacity-55 aria-invalid:border-operator aria-invalid:outline-operator",
        className
      )}
      {...props}
    />
  )
}

export { Input }
