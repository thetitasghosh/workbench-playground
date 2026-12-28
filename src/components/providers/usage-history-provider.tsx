"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ProviderId } from "@/lib/ai-providers";
import { STORAGE_KEYS } from "@/lib/storage-keys";

export const REQUEST_HISTORY_STORAGE_KEY = STORAGE_KEYS.REQUEST_HISTORY;
const MAX_HISTORY_ENTRIES = 100;

export interface RequestHistoryEntry {
  id: string;
  timestamp: string;
  provider: ProviderId;
  model: string;
  nodeId: string;
  nodeTitle: string;
  productName: string;
  runMode: "api" | "simulation";
  status: "success" | "error";
  durationMs: number;
  modeDetail?: string;
  errorMessage?: string;
}

export interface CloudflareQuotaSnapshot {
  provider: "cloudflare";
  dailyLimit: number;
  usedNeurons: number | null;
  remainingNeurons: number | null;
  cfRequestCount: number | null;
  dateUtc: string;
  resetAtUtc: string;
  syncedAt: string;
  permissionMissing?: boolean;
  note?: string;
}

interface UsageHistoryContextValue {
  history: RequestHistoryEntry[];
  quota: CloudflareQuotaSnapshot | null;
  quotaError: string | null;
  isSyncingQuota: boolean;
  isLoaded: boolean;
  todayUtc: string;
  todayRequests: number;
  todaySuccess: number;
  todayErrors: number;
  todayCloudflareRequests: number;
  totalRequests: number;
  recordRequest: (
    entry: Omit<RequestHistoryEntry, "id" | "timestamp">
  ) => void;
  clearHistory: () => void;
  refreshCloudflareQuota: (accountId: string, apiKey: string) => Promise<void>;
}

const UsageHistoryContext = createContext<UsageHistoryContextValue>({
  history: [],
  quota: null,
  quotaError: null,
  isSyncingQuota: false,
  isLoaded: false,
  todayUtc: "",
  todayRequests: 0,
  todaySuccess: 0,
  todayErrors: 0,
  todayCloudflareRequests: 0,
  totalRequests: 0,
  recordRequest: () => {},
  clearHistory: () => {},
  refreshCloudflareQuota: async () => {},
});

export function UsageHistoryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [history, setHistory] = useState<RequestHistoryEntry[]>([]);
  const [quota, setQuota] = useState<CloudflareQuotaSnapshot | null>(null);
  const [quotaError, setQuotaError] = useState<string | null>(null);
  const [isSyncingQuota, setIsSyncingQuota] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(REQUEST_HISTORY_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as RequestHistoryEntry[];
          if (Array.isArray(parsed)) {
            setHistory(parsed.slice(0, MAX_HISTORY_ENTRIES));
          }
        }
      } catch (e) {
        console.error("Failed to load request history:", e);
      } finally {
        setIsLoaded(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const persistHistory = useCallback((items: RequestHistoryEntry[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(REQUEST_HISTORY_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error("Failed to persist request history:", e);
    }
  }, []);

  const recordRequest = useCallback(
    (entry: Omit<RequestHistoryEntry, "id" | "timestamp">) => {
      const nextItem: RequestHistoryEntry = {
        ...entry,
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
      };
      setHistory((prev) => {
        const updated = [nextItem, ...prev].slice(0, MAX_HISTORY_ENTRIES);
        persistHistory(updated);
        return updated;
      });
    },
    [persistHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    if (typeof window !== "undefined") {
      localStorage.removeItem(REQUEST_HISTORY_STORAGE_KEY);
    }
  }, []);

  const refreshCloudflareQuota = useCallback(
    async (accountId: string, apiKey: string) => {
      const trimmedAccount = accountId.trim();
      const trimmedKey = apiKey.trim();
      if (!trimmedAccount || !trimmedKey) {
        setQuotaError(
          "Enter Cloudflare Account ID and API Token to sync live quota."
        );
        return;
      }

      setIsSyncingQuota(true);
      setQuotaError(null);
      try {
        const response = await fetch("/api/quota", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: "cloudflare",
            accountId: trimmedAccount,
            apiKey: trimmedKey,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            data?.error?.message || `Quota check failed (HTTP ${response.status})`
          );
        }

        setQuota(data as CloudflareQuotaSnapshot);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to sync Cloudflare quota.";
        console.error("[Workbench Quota Error]", message, err);
        setQuotaError(message);
      } finally {
        setIsSyncingQuota(false);
      }
    },
    []
  );

  const stats = useMemo(() => {
    const todayUtc = new Date().toISOString().slice(0, 10);
    const todayEntries = history.filter(
      (item) => item.runMode === "api" && item.timestamp.startsWith(todayUtc)
    );
    const apiEntries = history.filter((item) => item.runMode === "api");
    return {
      todayUtc,
      todayRequests: todayEntries.length,
      todaySuccess: todayEntries.filter((i) => i.status === "success").length,
      todayErrors: todayEntries.filter((i) => i.status === "error").length,
      todayCloudflareRequests: todayEntries.filter(
        (i) => i.provider === "cloudflare"
      ).length,
      totalRequests: apiEntries.length,
    };
  }, [history]);

  return (
    <UsageHistoryContext.Provider
      value={{
        history,
        quota,
        quotaError,
        isSyncingQuota,
        isLoaded,
        todayUtc: stats.todayUtc,
        todayRequests: stats.todayRequests,
        todaySuccess: stats.todaySuccess,
        todayErrors: stats.todayErrors,
        todayCloudflareRequests: stats.todayCloudflareRequests,
        totalRequests: stats.totalRequests,
        recordRequest,
        clearHistory,
        refreshCloudflareQuota,
      }}
    >
      {children}
    </UsageHistoryContext.Provider>
  );
}

export function useUsageHistory() {
  return useContext(UsageHistoryContext);
}
