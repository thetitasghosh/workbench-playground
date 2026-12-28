"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { CategoryType, CustomField, CATEGORY_PRESETS } from "../canvas/types";
import {
  ProviderId,
  CustomPayloadFormat,
  getDefaultModelForProvider,
} from "@/lib/ai-providers";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export interface StudioPreferences {
  defaultProvider: ProviderId;
  defaultModel: string;
  defaultRunMode: "simulation" | "api";
  rememberApiKey: boolean;
  cloudflareAccountId: string;
  cloudflareImgStrength: number;
  pollinationsReferenceUrl: string;
  customEndpoint: string;
  customFormat: CustomPayloadFormat;
  defaultCategory: CategoryType;
  defaultGridVisible: boolean;
  gridSpacing: number;
  autoFitOnLoad: boolean;
  defaultZoom: number;
  defaultSidebarOpen: boolean;
  exportResolution: 512 | 1024 | 2048;
  exportLiveImageDirectly: boolean;
  defaultCustomFields: CustomField[];
  customCategorySystemPrompts: Partial<Record<CategoryType, string>>;
}

export const DEFAULT_PREFERENCES: StudioPreferences = {
  defaultProvider: "pollinations",
  defaultModel: getDefaultModelForProvider("pollinations"),
  defaultRunMode: "simulation",
  rememberApiKey: true,
  cloudflareAccountId: "",
  cloudflareImgStrength: 0.65,
  pollinationsReferenceUrl: "",
  customEndpoint: "",
  customFormat: "openai-images",
  defaultCategory: "electronics",
  defaultGridVisible: true,
  gridSpacing: 40,
  autoFitOnLoad: true,
  defaultZoom: 75,
  defaultSidebarOpen: true,
  exportResolution: 1024,
  exportLiveImageDirectly: true,
  defaultCustomFields: [
    { id: "1", key: "Color / Finish", value: "Matte Midnight Black" },
    { id: "2", key: "Target Style", value: "Modern Premium Catalog" },
  ],
  customCategorySystemPrompts: {},
};

const PREFS_STORAGE_KEY = STORAGE_KEYS.PREFERENCES;
export const API_KEY_STORAGE_KEY = STORAGE_KEYS.LEGACY_API_KEY;
export const PROVIDER_KEYS_STORAGE_KEY = STORAGE_KEYS.PROVIDER_KEYS;
export const PROMPT_DIRS_STORAGE_KEY = STORAGE_KEYS.PROMPT_DIRECTORIES;

type ProviderKeyMap = Partial<Record<ProviderId, string>>;

interface PreferencesContextValue {
  preferences: StudioPreferences;
  apiKey: string;
  apiKeysByProvider: ProviderKeyMap;
  isLoaded: boolean;
  updatePreferences: (patch: Partial<StudioPreferences>) => void;
  setApiKey: (key: string) => void;
  getProviderApiKey: (provider: ProviderId) => string;
  setProviderApiKey: (provider: ProviderId, key: string) => void;
  clearApiKey: (provider?: ProviderId) => void;
  resetCategorySystemPrompt: (cat: CategoryType) => void;
  clearPromptDirectories: () => void;
  resetAllPreferences: () => void;
  getEffectiveSystemPrompt: (cat: CategoryType) => string;
}

const PreferencesContext = createContext<PreferencesContextValue>({
  preferences: DEFAULT_PREFERENCES,
  apiKey: "",
  apiKeysByProvider: {},
  isLoaded: false,
  updatePreferences: () => {},
  setApiKey: () => {},
  getProviderApiKey: () => "",
  setProviderApiKey: () => {},
  clearApiKey: () => {},
  resetCategorySystemPrompt: () => {},
  clearPromptDirectories: () => {},
  resetAllPreferences: () => {},
  getEffectiveSystemPrompt: (cat) => CATEGORY_PRESETS[cat].systemPrompt,
});

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [preferences, setPreferences] =
    useState<StudioPreferences>(DEFAULT_PREFERENCES);
  const [apiKeysByProvider, setApiKeysByProvider] = useState<ProviderKeyMap>(
    {}
  );
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(PREFS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StudioPreferences>;
          const merged = { ...DEFAULT_PREFERENCES, ...parsed };
          const retiredCfModels = new Set([
            "@cf/runwayml/stable-diffusion-v1-5-img2img",
            "@cf/stabilityai/stable-diffusion-xl-base-1.0",
            "@cf/bytedance/stable-diffusion-xl-lightning",
          ]);
          if (
            merged.defaultProvider === "cloudflare" &&
            retiredCfModels.has(merged.defaultModel)
          ) {
            merged.defaultModel = "@cf/black-forest-labs/flux-2-klein-4b";
          }
          setPreferences(merged);
        }

        const rawKeys = localStorage.getItem(PROVIDER_KEYS_STORAGE_KEY);
        const legacyKey = localStorage.getItem(API_KEY_STORAGE_KEY);
        let parsedKeys: ProviderKeyMap = {};
        if (rawKeys) {
          parsedKeys = JSON.parse(rawKeys) as ProviderKeyMap;
        }
        if (legacyKey && !parsedKeys.gemini) {
          parsedKeys.gemini = legacyKey;
        }
        setApiKeysByProvider(parsedKeys);
      } catch (e) {
        console.error("Failed to parse saved studio preferences:", e);
      } finally {
        setIsLoaded(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const persistProviderKeys = useCallback(
    (nextMap: ProviderKeyMap, shouldRemember: boolean) => {
      if (typeof window === "undefined") return;
      if (shouldRemember) {
        localStorage.setItem(PROVIDER_KEYS_STORAGE_KEY, JSON.stringify(nextMap));
        if (nextMap.gemini) {
          localStorage.setItem(API_KEY_STORAGE_KEY, nextMap.gemini);
        } else {
          localStorage.removeItem(API_KEY_STORAGE_KEY);
        }
      } else {
        localStorage.removeItem(PROVIDER_KEYS_STORAGE_KEY);
        localStorage.removeItem(API_KEY_STORAGE_KEY);
      }
    },
    []
  );

  const updatePreferences = useCallback(
    (patch: Partial<StudioPreferences>) => {
      setPreferences((prev) => {
        const next = { ...prev, ...patch };
        if (typeof window !== "undefined") {
          localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
          if (patch.rememberApiKey === false) {
            localStorage.removeItem(PROVIDER_KEYS_STORAGE_KEY);
            localStorage.removeItem(API_KEY_STORAGE_KEY);
          }
        }
        return next;
      });
    },
    []
  );

  const getProviderApiKey = useCallback(
    (provider: ProviderId) => apiKeysByProvider[provider] || "",
    [apiKeysByProvider]
  );

  const setProviderApiKey = useCallback(
    (provider: ProviderId, key: string) => {
      setApiKeysByProvider((prev) => {
        const next = { ...prev, [provider]: key };
        persistProviderKeys(next, preferences.rememberApiKey);
        return next;
      });
    },
    [preferences.rememberApiKey, persistProviderKeys]
  );

  const setApiKey = useCallback(
    (key: string) => {
      setProviderApiKey(preferences.defaultProvider, key);
    },
    [preferences.defaultProvider, setProviderApiKey]
  );

  const clearApiKey = useCallback(
    (provider?: ProviderId) => {
      setApiKeysByProvider((prev) => {
        if (!provider) {
          persistProviderKeys({}, preferences.rememberApiKey);
          return {};
        }
        const next = { ...prev };
        delete next[provider];
        persistProviderKeys(next, preferences.rememberApiKey);
        return next;
      });
    },
    [preferences.rememberApiKey, persistProviderKeys]
  );

  const resetCategorySystemPrompt = useCallback((cat: CategoryType) => {
    setPreferences((prev) => {
      const nextPrompts = { ...prev.customCategorySystemPrompts };
      delete nextPrompts[cat];
      const next = { ...prev, customCategorySystemPrompts: nextPrompts };
      if (typeof window !== "undefined") {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const clearPromptDirectories = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(PROMPT_DIRS_STORAGE_KEY);
    }
  }, []);

  const resetAllPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
    if (typeof window !== "undefined") {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify(DEFAULT_PREFERENCES)
      );
    }
  }, []);

  const getEffectiveSystemPrompt = useCallback(
    (cat: CategoryType) =>
      preferences.customCategorySystemPrompts[cat] ||
      CATEGORY_PRESETS[cat].systemPrompt,
    [preferences.customCategorySystemPrompts]
  );

  const activeApiKey = getProviderApiKey(preferences.defaultProvider);

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        apiKey: activeApiKey,
        apiKeysByProvider,
        isLoaded,
        updatePreferences,
        setApiKey,
        getProviderApiKey,
        setProviderApiKey,
        clearApiKey,
        resetCategorySystemPrompt,
        clearPromptDirectories,
        resetAllPreferences,
        getEffectiveSystemPrompt,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  return useContext(PreferencesContext);
}
