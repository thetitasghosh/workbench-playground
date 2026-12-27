import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[var(--radius-pill)] border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,opacity,transform] duration-150 outline-none select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55 aria-invalid:border-error [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [@media(pointer:coarse)]:min-h-11",
  {
    variants: {
      variant: {
        default:
          "bg-operator text-operator-ink hover:bg-operator/90",
        outline:
          "border-rule-2 bg-paper-2 text-ink hover:bg-paper hover:border-ink-muted aria-expanded:bg-paper",
        secondary:
          "border-rule bg-paper-3 text-ink-2 hover:text-ink hover:border-rule-2 aria-expanded:bg-paper-2",
        instrument:
          "border-instrument/40 bg-instrument-soft text-instrument hover:bg-instrument/15",
        ghost:
          "text-ink-muted hover:bg-paper-3 hover:text-ink aria-expanded:bg-paper-3",
        destructive:
          "border-error/40 bg-error-soft text-error hover:bg-error/15",
        link: "text-operator underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-9 gap-1.5 px-3 text-xs sm:text-sm has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-7 gap-1 px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 gap-1.5 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-2 px-4 text-sm",
        icon: "size-9 [@media(pointer:coarse)]:min-w-11",
        "icon-xs": "size-7 [@media(pointer:coarse)]:min-w-11 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 [@media(pointer:coarse)]:min-w-11",
        "icon-lg": "size-10 [@media(pointer:coarse)]:min-w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
