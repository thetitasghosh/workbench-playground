import { CATEGORY_PRESETS, CategoryType } from "@/components/canvas/types";

export type PromptFolder =
  | "general"
  | "electronics"
  | "plants"
  | "clothes"
  | "watches"
  | "custom";

export type PromptTargetSlot =
  | "any"
  | "system"
  | "transparent"
  | "white"
  | "overlay"
  | "environment";

export interface SavedPromptItem {
  id: string;
  title: string;
  summary: string;
  prompt: string;
  folder: PromptFolder;
  targetSlot: PromptTargetSlot;
  createdAt: string;
  updatedAt: string;
}

export const PROMPT_FOLDER_LABELS: Record<PromptFolder, string> = {
  general: "General",
  electronics: "Electronics",
  plants: "Plants",
  clothes: "Clothes",
  watches: "Watches",
  custom: "Custom",
};

export const PROMPT_SLOT_LABELS: Record<PromptTargetSlot, string> = {
  any: "Any Node",
  system: "Orchestrator System",
  transparent: "1. Background Cutout",
  white: "2. Studio White",
  overlay: "3. Spec Overlay",
  environment: "4. Environment Scene",
};

/**
 * Produces a concise 1-2 line summary from long structured prompts so users
 * can scan saved prompts without reading multi-paragraph directives.
 */
export function summarizePrompt(prompt: string, maxLength = 120): string {
  const cleaned = prompt
    .replace(/\[[^\]]+\]/g, " ")
    .replace(/^[-*•]\s*/gm, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "Custom prompt preset";
  if (cleaned.length <= maxLength) return cleaned;

  const cut = cleaned.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function buildDefaultPromptLibrary(): SavedPromptItem[] {
  const now = new Date().toISOString();
  const categories: CategoryType[] = [
    "electronics",
    "plants",
    "clothes",
    "watches",
  ];
  const entries: SavedPromptItem[] = [];

  for (const cat of categories) {
    const preset = CATEGORY_PRESETS[cat];
    entries.push(
      {
        id: `seed-${cat}-white`,
        title: `${PROMPT_FOLDER_LABELS[cat]} — Studio White`,
        summary: summarizePrompt(preset.whitePrompt),
        prompt: preset.whitePrompt,
        folder: cat,
        targetSlot: "white",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: `seed-${cat}-env`,
        title: `${PROMPT_FOLDER_LABELS[cat]} — Environment Scene`,
        summary: summarizePrompt(preset.envPrompt),
        prompt: preset.envPrompt,
        folder: cat,
        targetSlot: "environment",
        createdAt: now,
        updatedAt: now,
      }
    );
  }

  return entries;
}
