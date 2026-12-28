"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import {
  SavedPromptItem,
  PromptFolder,
  PromptTargetSlot,
  buildDefaultPromptLibrary,
  summarizePrompt,
} from "@/lib/prompt-library";

interface SavePromptInput {
  title: string;
  summary?: string;
  prompt: string;
  folder: PromptFolder;
  targetSlot: PromptTargetSlot;
}

interface PromptLibraryContextValue {
  prompts: SavedPromptItem[];
  isLoaded: boolean;
  savePrompt: (input: SavePromptInput) => SavedPromptItem;
  deletePrompt: (id: string) => void;
  importPromptsJson: (rawJson: string) => number;
  exportPromptsJson: () => string;
  resetPromptLibrary: () => void;
}

const PromptLibraryContext = createContext<PromptLibraryContextValue>({
  prompts: [],
  isLoaded: false,
  savePrompt: () => ({
    id: "",
    title: "",
    summary: "",
    prompt: "",
    folder: "general",
    targetSlot: "any",
    createdAt: "",
    updatedAt: "",
  }),
  deletePrompt: () => {},
  importPromptsJson: () => 0,
  exportPromptsJson: () => "[]",
  resetPromptLibrary: () => {},
});

export function PromptLibraryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [prompts, setPrompts] = useState<SavedPromptItem[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const persist = useCallback((items: SavedPromptItem[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEYS.PROMPT_LIBRARY, JSON.stringify(items));
    } catch (e) {
      console.error("Failed to persist prompt library:", e);
    }
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.PROMPT_LIBRARY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedPromptItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPrompts(parsed);
            setIsLoaded(true);
            return;
          }
        }
        const seeded = buildDefaultPromptLibrary();
        setPrompts(seeded);
        persist(seeded);
      } catch (e) {
        console.error("Failed to load prompt library:", e);
        setPrompts(buildDefaultPromptLibrary());
      } finally {
        setIsLoaded(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [persist]);

  const savePrompt = useCallback(
    (input: SavePromptInput) => {
      const now = new Date().toISOString();
      const item: SavedPromptItem = {
        id: `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: input.title.trim() || "Untitled Prompt",
        summary: (input.summary || "").trim() || summarizePrompt(input.prompt),
        prompt: input.prompt,
        folder: input.folder,
        targetSlot: input.targetSlot,
        createdAt: now,
        updatedAt: now,
      };
      setPrompts((prev) => {
        const next = [item, ...prev];
        persist(next);
        return next;
      });
      return item;
    },
    [persist]
  );

  const deletePrompt = useCallback(
    (id: string) => {
      setPrompts((prev) => {
        const next = prev.filter((item) => item.id !== id);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const importPromptsJson = useCallback(
    (rawJson: string): number => {
      const parsed = JSON.parse(rawJson) as unknown;
      const list = Array.isArray(parsed)
        ? parsed
        : (parsed as { prompts?: unknown[] })?.prompts;
      if (!Array.isArray(list)) {
        throw new Error("Invalid prompt library JSON format.");
      }

      const validItems: SavedPromptItem[] = [];
      const now = new Date().toISOString();
      for (const rawItem of list) {
        if (
          rawItem &&
          typeof rawItem === "object" &&
          typeof (rawItem as SavedPromptItem).prompt === "string"
        ) {
          const cast = rawItem as Partial<SavedPromptItem>;
          validItems.push({
            id:
              cast.id ||
              `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            title: cast.title?.trim() || "Imported Prompt",
            summary:
              cast.summary?.trim() || summarizePrompt(cast.prompt || ""),
            prompt: cast.prompt || "",
            folder: cast.folder || "general",
            targetSlot: cast.targetSlot || "any",
            createdAt: cast.createdAt || now,
            updatedAt: now,
          });
        }
      }

      if (validItems.length === 0) {
        throw new Error("No valid prompts found in file.");
      }

      setPrompts((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const merged = [
          ...validItems.map((item) =>
            existingIds.has(item.id)
              ? { ...item, id: `${item.id}-${Date.now()}` }
              : item
          ),
          ...prev,
        ];
        persist(merged);
        return merged;
      });

      return validItems.length;
    },
    [persist]
  );

  const exportPromptsJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: "Workbench",
        prompts,
      },
      null,
      2
    );
  }, [prompts]);

  const resetPromptLibrary = useCallback(() => {
    const seeded = buildDefaultPromptLibrary();
    setPrompts(seeded);
    persist(seeded);
  }, [persist]);

  return (
    <PromptLibraryContext.Provider
      value={{
        prompts,
        isLoaded,
        savePrompt,
        deletePrompt,
        importPromptsJson,
        exportPromptsJson,
        resetPromptLibrary,
      }}
    >
      {children}
    </PromptLibraryContext.Provider>
  );
}

export function usePromptLibrary() {
  return useContext(PromptLibraryContext);
}
