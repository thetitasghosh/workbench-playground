"use client"

import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "@/lib/utils"

function Slider({
  className,
  ...props
}: SliderPrimitive.Root.Props) {
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn("relative flex w-full touch-none items-center select-none", className)}
      {...props}
    >
      <SliderPrimitive.Control className="flex w-full cursor-pointer items-center py-2">
        <SliderPrimitive.Track className="relative h-1.5 w-full overflow-hidden rounded-full border border-rule bg-paper-3">
          <SliderPrimitive.Indicator className="h-full bg-operator" />
        </SliderPrimitive.Track>
        <SliderPrimitive.Thumb className="block size-4.5 rounded-full border border-operator bg-paper-2 shadow-sm transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-dragging:scale-110" />
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
