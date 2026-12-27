"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { useUsageHistory } from "@/components/providers/usage-history-provider";
import { getProviderConfig } from "@/lib/ai-providers";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface UsageHistorySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cloudflareAccountId: string;
  cloudflareApiKey: string;
}

type HistoryFilter = "all" | "cloudflare" | "errors";

export default function UsageHistorySheet({
  open,
  onOpenChange,
  cloudflareAccountId,
  cloudflareApiKey,
}: UsageHistorySheetProps) {
  const {
    history,
    quota,
    quotaError,
    isSyncingQuota,
    todayRequests,
    todaySuccess,
    todayErrors,
    todayCloudflareRequests,
    totalRequests,
    clearHistory,
    refreshCloudflareQuota,
  } = useUsageHistory();

  const [filter, setFilter] = useState<HistoryFilter>("all");

  const hasCloudflareCreds =
    cloudflareAccountId.trim().length > 0 && cloudflareApiKey.trim().length > 0;

  useEffect(() => {
    if (open && hasCloudflareCreds && !quota && !isSyncingQuota && !quotaError) {
      refreshCloudflareQuota(cloudflareAccountId, cloudflareApiKey);
    }
  }, [
    open,
    hasCloudflareCreds,
    quota,
    isSyncingQuota,
    quotaError,
    cloudflareAccountId,
    cloudflareApiKey,
    refreshCloudflareQuota,
  ]);

  const filteredHistory = useMemo(() => {
    if (filter === "cloudflare") {
      return history.filter((item) => item.provider === "cloudflare");
    }
    if (filter === "errors") {
      return history.filter((item) => item.status === "error");
    }
    return history;
  }, [history, filter]);

  const usedPct =
    quota && quota.usedNeurons !== null
      ? Math.min(100, Math.round((quota.usedNeurons / quota.dailyLimit) * 100))
      : 0;

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:w-[440px] sm:max-w-[92vw] p-0">
        <SheetHeader className="border-b border-rule bg-paper-3 px-4 py-3.5 pr-12">
          <div className="flex items-center gap-2">
            <Activity className="size-4 text-instrument" aria-hidden="true" />
            <SheetTitle>Quota & Request History</SheetTitle>
          </div>
          <SheetDescription>
            Cloudflare Workers AI daily Neuron allowance and live Workbench request log.
          </SheetDescription>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden p-4">
          {/* 1. Cloudflare Quota Card */}
          <div className="flex flex-col gap-3 rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-ink">
                  Cloudflare Workers AI Quota
                </span>
                <Badge variant="instrument">10k / day</Badge>
              </div>
              <Button
                variant="outline"
                size="xs"
                disabled={!hasCloudflareCreds || isSyncingQuota}
                onClick={() =>
                  refreshCloudflareQuota(cloudflareAccountId, cloudflareApiKey)
                }
                aria-label="Refresh Cloudflare quota"
              >
                <RefreshCw
                  className={`size-3 ${isSyncingQuota ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                {isSyncingQuota ? "Syncing..." : "Refresh"}
              </Button>
            </div>

            {!hasCloudflareCreds ? (
              <p className="text-xs leading-relaxed text-ink-muted">
                Enter your Cloudflare Account ID and API token to sync your daily Neuron allowance.
              </p>
            ) : quotaError ? (
              <Alert variant="destructive">
                <AlertCircle aria-hidden="true" />
                <AlertTitle>Quota sync error</AlertTitle>
                <AlertDescription className="break-words">
                  {quotaError}
                </AlertDescription>
              </Alert>
            ) : quota?.permissionMissing ? (
              <Alert variant="info">
                <AlertCircle aria-hidden="true" />
                <AlertTitle>Analytics permission needed</AlertTitle>
                <AlertDescription>
                  {quota.note ||
                    "Add Account Analytics (Read) to your Cloudflare token to sync live Neurons remaining."}
                </AlertDescription>
              </Alert>
            ) : quota && quota.remainingNeurons !== null && quota.usedNeurons !== null ? (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="measured text-lg font-medium text-ink">
                    {quota.remainingNeurons.toLocaleString()}{" "}
                    <span className="text-xs font-normal text-ink-muted">
                      Neurons left
                    </span>
                  </span>
                  <span className="measured text-xs text-ink-muted">
                    {quota.usedNeurons.toLocaleString()} /{" "}
                    {quota.dailyLimit.toLocaleString()} ({usedPct}%)
                  </span>
                </div>

                <Progress
                  value={usedPct}
                  aria-label="Daily Cloudflare Neuron quota used"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                  <span className="measured">
                    CF Requests (UTC): {quota.cfRequestCount ?? 0}
                  </span>
                  <span>Resets 00:00 UTC</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                {isSyncingQuota
                  ? "Querying Cloudflare GraphQL Analytics..."
                  : "Click Refresh to fetch today's Cloudflare Neuron usage."}
              </p>
            )}
          </div>

          {/* 2. Request Counters */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-2.5">
              <div className="text-xs text-ink-muted">Today (UTC)</div>
              <div className="measured mt-0.5 text-base font-medium text-ink">
                {todayRequests}
              </div>
              <div className="measured text-[11px] text-ink-muted">
                CF: {todayCloudflareRequests}
              </div>
            </div>

            <div className="rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-2.5">
              <div className="text-xs text-ink-muted">Success / Err</div>
              <div className="measured mt-0.5 text-base font-medium text-ink">
                {todaySuccess}{" "}
                <span className="text-xs font-normal text-ink-muted">/</span>{" "}
                <span className={todayErrors > 0 ? "text-error" : "text-ink-muted"}>
                  {todayErrors}
                </span>
              </div>
              <div className="text-[11px] text-ink-muted">Live API runs</div>
            </div>

            <div className="rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-2.5">
              <div className="text-xs text-ink-muted">Total logged</div>
              <div className="measured mt-0.5 text-base font-medium text-ink">
                {totalRequests}
              </div>
              <div className="text-[11px] text-ink-muted">Last 100 max</div>
            </div>
          </div>

          <Separator />

          {/* 3. History Filter & Clear */}
          <div className="flex items-center justify-between gap-2">
            <Tabs
              value={filter}
              onValueChange={(val) => setFilter(val as HistoryFilter)}
            >
              <TabsList className="min-h-8">
                <TabsTrigger value="all" className="min-h-6 px-2.5 text-xs">
                  All ({history.length})
                </TabsTrigger>
                <TabsTrigger value="cloudflare" className="min-h-6 px-2.5 text-xs">
                  Cloudflare
                </TabsTrigger>
                <TabsTrigger value="errors" className="min-h-6 px-2.5 text-xs">
                  Errors
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {history.length > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={clearHistory}
                aria-label="Clear request history"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>

          {/* 4. Scrollable Request Timeline */}
          <ScrollArea className="min-h-0 flex-1 pr-2">
            {filteredHistory.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-[var(--radius-pill)] border border-dashed border-rule bg-paper-3 p-8 text-center">
                <Clock className="size-6 text-rule-2" aria-hidden="true" />
                <p className="text-xs font-medium text-ink-2">
                  No requests logged yet
                </p>
                <p className="text-xs text-ink-muted">
                  Run any node in Live API mode to record quota and request history.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 pb-2">
                {filteredHistory.map((item) => {
                  const providerInfo = getProviderConfig(item.provider);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col gap-1.5 rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          {item.status === "success" ? (
                            <CheckCircle2
                              className="size-3.5 shrink-0 text-instrument"
                              aria-hidden="true"
                            />
                          ) : (
                            <XCircle
                              className="size-3.5 shrink-0 text-error"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate font-medium text-ink">
                            {item.nodeTitle}
                          </span>
                        </div>
                        <span className="measured shrink-0 text-[11px] text-ink-muted">
                          {item.durationMs}ms · {formatTime(item.timestamp)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="secondary">
                          {providerInfo.shortLabel}
                        </Badge>
                        <span className="measured truncate text-[11px] text-ink-2">
                          {item.model}
                        </span>
                      </div>

                      <div className="truncate text-[11px] text-ink-muted">
                        Product: {item.productName}
                        {item.modeDetail ? ` · ${item.modeDetail}` : ""}
                      </div>

                      {item.status === "error" && item.errorMessage && (
                        <div className="mt-1 rounded bg-error-soft px-2 py-1.5 text-[11px] leading-snug text-ink break-words">
                          {item.errorMessage}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
