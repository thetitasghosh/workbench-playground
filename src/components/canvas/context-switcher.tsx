"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search,
  ChevronDown,
  Check,
  Cpu,
  Sprout,
  Shirt,
  Watch,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { CategoryType, CATALOG_PRESETS, CatalogPreset } from "./types";

interface ContextSwitcherProps {
  productCategory: CategoryType;
  productName: string;
  onCategoryChange: (cat: CategoryType) => void;
  onSelectPreset: (preset: CatalogPreset) => void;
}

const CATEGORY_META: Array<{
  value: CategoryType;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "electronics",
    label: "Consumer Electronics",
    shortLabel: "Electronics",
    icon: Cpu,
  },
  {
    value: "plants",
    label: "Plants & Botany",
    shortLabel: "Plants",
    icon: Sprout,
  },
  {
    value: "clothes",
    label: "Fashion & Clothes",
    shortLabel: "Clothes",
    icon: Shirt,
  },
  {
    value: "watches",
    label: "Luxury Watches",
    shortLabel: "Watches",
    icon: Watch,
  },
];

function CategoryIcon({
  category,
  className,
}: {
  category: CategoryType;
  className?: string;
}) {
  switch (category) {
    case "plants":
      return <Sprout className={className} aria-hidden="true" />;
    case "clothes":
      return <Shirt className={className} aria-hidden="true" />;
    case "watches":
      return <Watch className={className} aria-hidden="true" />;
    case "electronics":
    default:
      return <Cpu className={className} aria-hidden="true" />;
  }
}

export default function ContextSwitcher({
  productCategory,
  productName,
  onCategoryChange,
  onSelectPreset,
}: ContextSwitcherProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  const activeCatShort =
    CATEGORY_META.find((c) => c.value === productCategory)?.shortLabel ||
    productCategory;

  const matchedPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATALOG_PRESETS;
    return CATALOG_PRESETS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [query]);

  const matchedCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATEGORY_META;
    return CATEGORY_META.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.shortLabel.toLowerCase().includes(q) ||
        c.value.toLowerCase().includes(q)
    );
  }, [query]);

  const isPresetActive = (preset: CatalogPreset) =>
    productName.toLowerCase().includes(preset.name.split(" ")[0].toLowerCase());

  const hasResults = matchedPresets.length > 0 || matchedCategories.length > 0;

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setQuery("");
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            aria-label="Switch preset or category"
            className="h-9 max-w-full justify-between gap-2 bg-paper-3 px-2.5 sm:px-3"
          />
        }
      >
        <span className="flex min-w-0 items-center gap-2">
          <CategoryIcon
            category={productCategory}
            className="size-4 shrink-0 text-operator"
          />
          <span className="truncate text-xs font-medium text-ink">
            {productName || activeCatShort}
          </span>
          <span className="hidden rounded-[var(--radius-chip)] border border-rule bg-paper-2 px-1.5 py-0.5 text-xs text-ink-muted md:inline-block">
            {activeCatShort}
          </span>
        </span>
        <ChevronDown
          className="size-3.5 shrink-0 text-ink-muted"
          aria-hidden="true"
        />
      </PopoverTrigger>

      <PopoverContent align="center" className="w-80 p-0">
        {/* Search Bar */}
        <div className="relative flex items-center border-b border-rule px-2.5 py-2">
          <Search
            className="pointer-events-none absolute left-4.5 size-3.5 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            ref={searchInputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search presets or categories..."
            aria-label="Search presets or categories"
            className="h-8 border-transparent bg-paper-3 pl-8 pr-7 text-xs focus-visible:border-rule-2"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-4 rounded p-0.5 text-ink-muted hover:text-ink cursor-pointer"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <ScrollArea className="max-h-80">
          <div className="flex flex-col gap-1 p-1.5">
            {!hasResults && (
              <div className="py-6 text-center text-xs text-ink-muted">
                No matching preset or category.
              </div>
            )}

            {matchedPresets.length > 0 && (
              <div className="flex flex-col gap-0.5">
                <div className="px-2 py-1 text-xs font-medium text-ink-muted">
                  Quick presets
                </div>
                {matchedPresets.map((preset) => {
                  const active = isPresetActive(preset);
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onSelectPreset(preset);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-chip)] px-2 py-2 text-left text-xs transition-colors ${
                        active
                          ? "bg-operator-soft text-operator"
                          : "text-ink-2 hover:bg-paper-3 hover:text-ink"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <CategoryIcon
                          category={preset.category}
                          className="size-3.5 shrink-0"
                        />
                        <span className="truncate font-medium">
                          {preset.name}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5">
                        <span className="text-xs text-ink-muted">
                          {preset.categoryLabel}
                        </span>
                        {active && (
                          <Check className="size-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {matchedPresets.length > 0 && matchedCategories.length > 0 && (
              <Separator className="my-1" />
            )}

            {matchedCategories.length > 0 && (
              <div className="flex flex-col gap-0.5">
                <div className="px-2 py-1 text-xs font-medium text-ink-muted">
                  Category prompts
                </div>
                {matchedCategories.map((cat) => {
                  const Icon = cat.icon;
                  const active = productCategory === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => {
                        onCategoryChange(cat.value);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-chip)] px-2 py-2 text-left text-xs transition-colors ${
                        active
                          ? "bg-instrument-soft text-instrument"
                          : "text-ink-2 hover:bg-paper-3 hover:text-ink"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Icon
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate font-medium">
                          {cat.label}
                        </span>
                      </span>
                      {active && (
                        <Check className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
