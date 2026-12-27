"use client";

import React from "react";
import { ZoomIn, ZoomOut, Maximize2, Grid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface CanvasToolbarProps {
  zoom: number;
  gridVisible: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onToggleGrid: () => void;
}

export default function CanvasToolbar({
  zoom,
  gridVisible,
  onZoomIn,
  onZoomOut,
  onFitView,
  onToggleGrid,
}: CanvasToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="Canvas viewport controls"
      className="absolute bottom-4 left-4 z-20 flex items-center gap-1 rounded-[var(--radius-card)] border border-rule bg-paper-2 p-1.5 shadow-sm"
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              onClick={onZoomIn}
              aria-label="Zoom in"
            />
          }
        >
          <ZoomIn className="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Zoom in (+)</TooltipContent>
      </Tooltip>

      <div
        aria-live="polite"
        className="measured min-w-13 px-2 text-center text-xs font-medium text-ink-2 select-none"
      >
        {Math.round(zoom * 100)}%
      </div>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              onClick={onZoomOut}
              aria-label="Zoom out"
            />
          }
        >
          <ZoomOut className="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Zoom out (-)</TooltipContent>
      </Tooltip>

      <Separator orientation="vertical" className="mx-1 h-4" />

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              onClick={onFitView}
              aria-label="Fit pipeline to view"
            />
          }
        >
          <Maximize2 className="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Fit to view (0)</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant={gridVisible ? "instrument" : "ghost"}
              size="icon"
              onClick={onToggleGrid}
              aria-label={
                gridVisible ? "Hide background grid" : "Show background grid"
              }
              aria-pressed={gridVisible}
            />
          }
        >
          <Grid className="size-4" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Toggle grid</TooltipContent>
      </Tooltip>
    </div>
  );
}
