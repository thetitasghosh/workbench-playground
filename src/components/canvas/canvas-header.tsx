"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Play,
  Loader2,
  DownloadCloud,
  PanelRight,
  Settings as SettingsIcon,
  Workflow,
  LayoutGrid,
  History,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import ThemeToggle from "@/components/theme-toggle";
import ContextSwitcher from "./context-switcher";
import { CategoryType, CatalogPreset } from "./types";

interface CanvasHeaderProps {
  productCategory: CategoryType;
  productName: string;
  activeTab: "canvas" | "grid";
  isSidebarOpen: boolean;
  isGeneratingAny: boolean;
  hasAnyOutput: boolean;
  todayRequestCount?: number;
  onCategoryChange: (cat: CategoryType) => void;
  onSelectPreset: (preset: CatalogPreset) => void;
  onTabChange: (tab: "canvas" | "grid") => void;
  onGenerateAll: () => void;
  onDownloadAll: () => void;
  onToggleSidebar: () => void;
  onOpenUsageHistory: () => void;
}

export default function CanvasHeader({
  productCategory,
  productName,
  activeTab,
  isSidebarOpen,
  isGeneratingAny,
  hasAnyOutput,
  todayRequestCount = 0,
  onCategoryChange,
  onSelectPreset,
  onTabChange,
  onGenerateAll,
  onDownloadAll,
  onToggleSidebar,
  onOpenUsageHistory,
}: CanvasHeaderProps) {
  return (
    <>
      <header className="relative z-30 flex h-14 w-full items-center justify-between gap-2 border-b border-rule bg-paper-2 px-3 sm:px-4 lg:px-5">
        {/* Left: Brand Mark + Workbench */}
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href="/"
            aria-label="Workbench home"
            className="flex items-center gap-2.5 rounded-[var(--radius-pill)] pr-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="size-8 shrink-0 overflow-hidden rounded-[var(--radius-pill)] border border-rule-2 bg-paper-3">
              <Image
                src="/workbench-logo.png"
                alt="Workbench"
                width={32}
                height={32}
                unoptimized
                className="size-full object-cover"
              />
            </span>
            <span className="truncate font-heading text-sm font-medium tracking-tight text-ink sm:text-base">
              Workbench
            </span>
          </Link>

          <Separator orientation="vertical" className="hidden h-5 sm:block" />

          {/* Merged Searchable Category & Presets Switcher (Tablet/Laptop/Desktop) */}
          <div className="hidden sm:flex min-w-0">
            <ContextSwitcher
              productCategory={productCategory}
              productName={productName}
              onCategoryChange={onCategoryChange}
              onSelectPreset={onSelectPreset}
            />
          </div>
        </div>

        {/* Right: Icon-First Utility Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Icon-Only Canvas / Grid Switcher (>= 640px) */}
          <Tabs
            value={activeTab}
            onValueChange={(val) => onTabChange(val as "canvas" | "grid")}
            className="hidden sm:flex"
          >
            <TabsList aria-label="Workspace view" className="min-h-9 p-0.5">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <TabsTrigger
                      value="canvas"
                      aria-label="Canvas pipeline view"
                      className="min-h-8 px-2.5"
                    />
                  }
                >
                  <Workflow className="size-4" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>Canvas view</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger
                  render={
                    <TabsTrigger
                      value="grid"
                      aria-label="4-up catalog grid view"
                      className="min-h-8 px-2.5"
                    />
                  }
                >
                  <LayoutGrid className="size-4" aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent>Grid view</TooltipContent>
              </Tooltip>
            </TabsList>
          </Tabs>

          <Separator orientation="vertical" className="hidden h-5 sm:block" />

          {/* Generate All (Primary Cobalt Icon) */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  size="icon"
                  onClick={onGenerateAll}
                  disabled={isGeneratingAny}
                  aria-label="Generate all catalog assets"
                />
              }
            >
              {isGeneratingAny ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="size-4 fill-current" aria-hidden="true" />
              )}
            </TooltipTrigger>
            <TooltipContent>
              {isGeneratingAny ? "Generating pipeline..." : "Generate all"}
            </TooltipContent>
          </Tooltip>

          {/* Download All */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onDownloadAll}
                  disabled={!hasAnyOutput}
                  aria-label="Download all 1:1 PNG assets"
                />
              }
            >
              <DownloadCloud className="size-4" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent>Download all (1:1 PNG)</TooltipContent>
          </Tooltip>

          {/* Inspector Toggle (Laptop & Desktop in Canvas View) */}
          {activeTab === "canvas" && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant={isSidebarOpen ? "instrument" : "outline"}
                    size="icon"
                    onClick={onToggleSidebar}
                    aria-label={
                      isSidebarOpen ? "Hide inspector" : "Show inspector"
                    }
                    aria-pressed={isSidebarOpen}
                    className="hidden lg:inline-flex"
                  />
                }
              >
                <PanelRight className="size-4" aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>
                {isSidebarOpen ? "Hide inspector" : "Show inspector"}
              </TooltipContent>
            </Tooltip>
          )}

          {/* Quota & Request History */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onOpenUsageHistory}
                  aria-label="Open quota and request history"
                  className="relative"
                />
              }
            >
              <History className="size-4" aria-hidden="true" />
              {todayRequestCount > 0 && (
                <span className="measured absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full bg-instrument px-1 text-[10px] leading-4 font-medium text-instrument-ink">
                  {todayRequestCount > 99 ? "99+" : todayRequestCount}
                </span>
              )}
            </TooltipTrigger>
            <TooltipContent>
              Quota & request history ({todayRequestCount} today)
            </TooltipContent>
          </Tooltip>

          {/* Theme Switcher */}
          <ThemeToggle />

          {/* Settings */}
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href="/settings"
                  aria-label="Workbench settings"
                  className="inline-flex size-9 items-center justify-center rounded-[var(--radius-pill)] border border-rule-2 bg-paper-2 text-ink transition-colors hover:border-ink-muted hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11"
                />
              }
            >
              <SettingsIcon className="size-4" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent>Settings</TooltipContent>
          </Tooltip>
        </div>
      </header>

      {/* Compact Mobile Sub-bar (< 640px): Context Switcher + Icon View Switch */}
      <div className="flex sm:hidden items-center justify-between gap-2 border-b border-rule bg-paper-2 px-3 py-2">
        <div className="min-w-0 flex-1">
          <ContextSwitcher
            productCategory={productCategory}
            productName={productName}
            onCategoryChange={onCategoryChange}
            onSelectPreset={onSelectPreset}
          />
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(val) => onTabChange(val as "canvas" | "grid")}
          className="shrink-0"
        >
          <TabsList aria-label="Mobile workspace view" className="min-h-9 p-0.5">
            <TabsTrigger
              value="canvas"
              aria-label="Pipeline view"
              className="min-h-8 px-2.5"
            >
              <Workflow className="size-4" aria-hidden="true" />
            </TabsTrigger>
            <TabsTrigger
              value="grid"
              aria-label="Grid view"
              className="min-h-8 px-2.5"
            >
              <LayoutGrid className="size-4" aria-hidden="true" />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    </>
  );
}
