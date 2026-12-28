"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sun,
  Moon,
  Monitor,
  KeyRound,
  Plus,
  Trash2,
  RotateCcw,
  Download,
  Upload,
  Check,
  Palette,
  Cpu,
  LayoutGrid,
  Image as ImageIcon,
  Database,
} from "lucide-react";
import {
  ProviderId,
  CustomPayloadFormat,
  getProviderConfig,
  getDefaultModelForProvider,
} from "@/lib/ai-providers";
import ProviderConfigFields from "@/components/canvas/provider-config-fields";
import {
  useTheme,
  ThemeMode,
} from "@/components/providers/theme-provider";
import {
  usePreferences,
  PROMPT_DIRS_STORAGE_KEY,
} from "@/components/providers/preferences-provider";
import { useUsageHistory } from "@/components/providers/usage-history-provider";
import { usePromptLibrary } from "@/components/providers/prompt-library-provider";
import { CategoryType, CATEGORY_PRESETS } from "@/components/canvas/types";
import ThemeToggle from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

type SectionId =
  | "appearance"
  | "provider"
  | "canvas"
  | "export"
  | "storage";

const SECTIONS: Array<{
  id: SectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "provider", label: "AI Provider & Keys", icon: Cpu },
  { id: "canvas", label: "Canvas & Grid", icon: LayoutGrid },
  { id: "export", label: "Product & Export", icon: ImageIcon },
  { id: "storage", label: "Storage & Reset", icon: Database },
];

const CATEGORY_LABELS: Record<CategoryType, string> = {
  electronics: "Consumer Electronics",
  plants: "Plants & Botany",
  clothes: "Fashion & Clothes",
  watches: "Luxury Watches",
};

export default function SettingsView() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const {
    preferences,
    updatePreferences,
    getProviderApiKey,
    setProviderApiKey,
    clearApiKey,
    resetCategorySystemPrompt,
    clearPromptDirectories,
    resetAllPreferences,
    getEffectiveSystemPrompt,
  } = usePreferences();

  const { todayRequests, totalRequests, clearHistory } = useUsageHistory();
  const { prompts: libraryPrompts, resetPromptLibrary } = usePromptLibrary();

  const [activeSection, setActiveSection] = useState<SectionId>("appearance");
  const [promptCategory, setPromptCategory] =
    useState<CategoryType>("electronics");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const activeApiKey = getProviderApiKey(preferences.defaultProvider);
  const activeProviderConfig = getProviderConfig(preferences.defaultProvider);

  const countSavedVariations = () => {
    if (typeof window === "undefined") return 0;
    try {
      const raw = localStorage.getItem(PROMPT_DIRS_STORAGE_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as Record<string, unknown[]>;
      return Object.values(parsed).reduce(
        (acc, list) => acc + (Array.isArray(list) ? list.length : 0),
        0
      );
    } catch {
      return 0;
    }
  };

  const handleExportBackup = () => {
    if (typeof window === "undefined") return;
    const payload = {
      exportedAt: new Date().toISOString(),
      preferences,
      promptDirectories: JSON.parse(
        localStorage.getItem(PROMPT_DIRS_STORAGE_KEY) || "{}"
      ),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "workbench_backup.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify("Exported studio backup JSON.");
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(String(evt.target?.result || "{}"));
        if (parsed.preferences) {
          updatePreferences(parsed.preferences);
        }
        if (parsed.promptDirectories) {
          localStorage.setItem(
            PROMPT_DIRS_STORAGE_KEY,
            JSON.stringify(parsed.promptDirectories)
          );
        }
        notify("Imported backup configuration.");
      } catch {
        notify("Invalid backup JSON file.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-paper text-ink">
      {/* Persistent Top Header */}
      <header className="sticky top-0 z-30 flex min-h-16 w-full items-center justify-between gap-3 border-b border-rule bg-paper-2 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/workbench"
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-pill)] border border-rule-2 bg-paper-3 px-3 text-xs font-medium text-ink transition-colors hover:border-ink-muted hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:min-h-11"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Workbench</span>
          </Link>
          <Separator orientation="vertical" className="hidden h-5 sm:block" />
          <div className="hidden sm:block">
            <h1 className="font-heading text-base font-medium text-ink">
              Workbench Settings
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {statusMessage && (
            <Badge variant="instrument" role="status" aria-live="polite">
              <Check className="size-3" aria-hidden="true" />
              {statusMessage}
            </Badge>
          )}
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row md:py-8">
        {/* Mobile Section Nav */}
        <nav
          aria-label="Settings sections"
          className="flex gap-1.5 overflow-x-auto pb-1 md:hidden"
        >
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.id;
            return (
              <Button
                key={sec.id}
                size="sm"
                variant={active ? "default" : "outline"}
                onClick={() => setActiveSection(sec.id)}
                className="shrink-0"
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {sec.label}
              </Button>
            );
          })}
        </nav>

        {/* Desktop Sidebar Nav */}
        <aside className="hidden w-56 shrink-0 flex-col gap-1 md:flex">
          <p className="px-2.5 pb-2 text-xs font-medium text-ink-muted">
            Preferences
          </p>
          {SECTIONS.map((sec) => {
            const Icon = sec.icon;
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className={`flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-pill)] px-3 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                  active
                    ? "bg-operator-soft text-operator"
                    : "text-ink-2 hover:bg-paper-2 hover:text-ink"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Settings Panels */}
        <div className="flex flex-1 flex-col gap-6 min-w-0">
          {/* 1. APPEARANCE */}
          {activeSection === "appearance" && (
            <Card>
              <CardHeader className="border-b border-rule">
                <CardTitle>Appearance & Theme</CardTitle>
                <CardDescription>
                  Switch between Light Mode, Dark Mode, or follow your operating
                  system preference.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <Label>Color mode</Label>
                  <RadioGroup
                    value={theme}
                    onValueChange={(val) => {
                      setTheme(val as ThemeMode);
                      notify(`Theme switched to ${val}.`);
                    }}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                  >
                    {(
                      [
                        {
                          value: "light",
                          title: "Light",
                          desc: "Bright studio paper surface",
                          icon: Sun,
                          previewBg: "bg-[#f4f6f9]",
                          previewCard: "bg-white border-[#d9dee6]",
                          previewAccent: "bg-[#2f5ae0]",
                        },
                        {
                          value: "dark",
                          title: "Dark",
                          desc: "Low-glare graphite bench",
                          icon: Moon,
                          previewBg: "bg-[#1a1d23]",
                          previewCard: "bg-[#252932] border-[#383e4b]",
                          previewAccent: "bg-[#6b8ef5]",
                        },
                        {
                          value: "system",
                          title: "System",
                          desc: `Auto (${resolvedTheme})`,
                          icon: Monitor,
                          previewBg:
                            "bg-gradient-to-r from-[#f4f6f9] 50% to-[#1a1d23] 50%",
                          previewCard: "bg-paper-2 border-rule-2",
                          previewAccent: "bg-operator",
                        },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const selected = theme === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={`flex cursor-pointer flex-col gap-3 rounded-[var(--radius-card)] border p-3.5 transition-colors ${
                            selected
                              ? "border-operator bg-operator-soft/50"
                              : "border-rule bg-paper-3 hover:border-rule-2"
                          }`}
                        >
                          <div
                            className={`flex h-16 w-full items-center justify-center rounded-[var(--radius-pill)] border border-rule p-2 ${opt.previewBg}`}
                          >
                            <div
                              className={`flex h-9 w-full items-center justify-between rounded px-2 border ${opt.previewCard}`}
                            >
                              <span className="h-2 w-10 rounded-full bg-current opacity-20" />
                              <span
                                className={`h-2.5 w-6 rounded-full ${opt.previewAccent}`}
                              />
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Icon
                                className="size-4 text-ink-2"
                                aria-hidden="true"
                              />
                              <div>
                                <div className="text-sm font-medium text-ink">
                                  {opt.title}
                                </div>
                                <div className="text-xs text-ink-muted">
                                  {opt.desc}
                                </div>
                              </div>
                            </div>
                            <RadioGroupItem value={opt.value} />
                          </div>
                        </label>
                      );
                    })}
                  </RadioGroup>
                </div>

                <Separator />

                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-0.5">
                      <Label htmlFor="pref-grid-visible">
                        Show canvas grid by default
                      </Label>
                      <p className="text-xs text-ink-muted">
                        Display alignment dots behind the node workspace.
                      </p>
                    </div>
                    <Switch
                      id="pref-grid-visible"
                      checked={preferences.defaultGridVisible}
                      onCheckedChange={(checked) => {
                        updatePreferences({ defaultGridVisible: checked });
                        notify("Saved grid visibility preference.");
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-0.5">
                      <Label htmlFor="pref-autofit">
                        Auto-fit node pipeline on load
                      </Label>
                      <p className="text-xs text-ink-muted">
                        Center all 6 nodes inside your viewport automatically.
                      </p>
                    </div>
                    <Switch
                      id="pref-autofit"
                      checked={preferences.autoFitOnLoad}
                      onCheckedChange={(checked) => {
                        updatePreferences({ autoFitOnLoad: checked });
                        notify("Saved auto-fit preference.");
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-0.5">
                      <Label htmlFor="pref-sidebar-open">
                        Open inspector sidebar by default (Desktop)
                      </Label>
                      <p className="text-xs text-ink-muted">
                        Keep the 320px inspector docked on wide screens (&ge;
                        1280px).
                      </p>
                    </div>
                    <Switch
                      id="pref-sidebar-open"
                      checked={preferences.defaultSidebarOpen}
                      onCheckedChange={(checked) => {
                        updatePreferences({ defaultSidebarOpen: checked });
                        notify("Saved inspector layout preference.");
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 2. AI PROVIDER & KEYS */}
          {activeSection === "provider" && (
            <Card>
              <CardHeader className="border-b border-rule">
                <CardTitle>AI Provider & Credentials</CardTitle>
                <CardDescription>
                  Configure default models, API key persistence, and per-category
                  orchestrator instructions.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label>Default execution mode</Label>
                  <RadioGroup
                    value={preferences.defaultRunMode}
                    onValueChange={(val) => {
                      updatePreferences({
                        defaultRunMode: val as "simulation" | "api",
                      });
                      notify("Updated default execution mode.");
                    }}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                  >
                    <label className="flex cursor-pointer items-center justify-between rounded-[var(--radius-pill)] border border-rule bg-paper-3 px-3 py-2.5 text-xs font-medium text-ink">
                      <span>Simulation</span>
                      <RadioGroupItem value="simulation" />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between rounded-[var(--radius-pill)] border border-rule bg-paper-3 px-3 py-2.5 text-xs font-medium text-ink">
                      <span>Live API</span>
                      <RadioGroupItem value="api" />
                    </label>
                  </RadioGroup>
                </div>

                <Separator />

                <ProviderConfigFields
                  idPrefix="settings"
                  provider={preferences.defaultProvider}
                  model={preferences.defaultModel}
                  apiKey={activeApiKey}
                  runMode={preferences.defaultRunMode}
                  cloudflareAccountId={preferences.cloudflareAccountId}
                  cloudflareImgStrength={preferences.cloudflareImgStrength}
                  pollinationsReferenceUrl={preferences.pollinationsReferenceUrl}
                  customEndpoint={preferences.customEndpoint}
                  customFormat={preferences.customFormat}
                  onProviderChange={(provider: ProviderId) => {
                    updatePreferences({
                      defaultProvider: provider,
                      defaultModel: getDefaultModelForProvider(provider),
                    });
                    notify("Updated default provider.");
                  }}
                  onModelChange={(model: string) => {
                    updatePreferences({ defaultModel: model });
                  }}
                  onApiKeyChange={(key: string) => {
                    setProviderApiKey(preferences.defaultProvider, key);
                  }}
                  onCloudflareAccountIdChange={(val: string) => {
                    updatePreferences({ cloudflareAccountId: val });
                  }}
                  onCloudflareImgStrengthChange={(val: number) => {
                    updatePreferences({ cloudflareImgStrength: val });
                  }}
                  onPollinationsReferenceUrlChange={(val: string) => {
                    updatePreferences({ pollinationsReferenceUrl: val });
                  }}
                  onCustomEndpointChange={(val: string) => {
                    updatePreferences({ customEndpoint: val });
                  }}
                  onCustomFormatChange={(val: CustomPayloadFormat) => {
                    updatePreferences({ customFormat: val });
                  }}
                />

                <div className="flex flex-col gap-3">
                  {activeApiKey && (
                    <div className="flex justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          clearApiKey(preferences.defaultProvider);
                          notify(
                            `Cleared stored ${activeProviderConfig.label} key.`
                          );
                        }}
                      >
                        <KeyRound className="size-3.5" aria-hidden="true" />
                        Clear {activeProviderConfig.shortLabel} key
                      </Button>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-4 pt-1">
                    <div className="flex flex-col gap-0.5">
                      <Label htmlFor="pref-remember-key">
                        Persist API key in browser localStorage
                      </Label>
                      <p className="text-xs text-ink-muted">
                        Disable to keep your API key in memory for the current
                        tab only.
                      </p>
                    </div>
                    <Switch
                      id="pref-remember-key"
                      checked={preferences.rememberApiKey}
                      onCheckedChange={(checked) => {
                        updatePreferences({ rememberApiKey: checked });
                        notify(
                          checked
                            ? "API key persistence enabled."
                            : "API key removed from localStorage."
                        );
                      }}
                    />
                  </div>
                </div>

                <Separator />

                {/* Per-Category System Prompt Override */}
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div>
                      <Label htmlFor="settings-prompt-category">
                        Default orchestrator system prompt
                      </Label>
                      <p className="mt-1 text-xs text-ink-muted">
                        Customize base pipeline instructions per product
                        category.
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        resetCategorySystemPrompt(promptCategory);
                        notify(`Reset ${promptCategory} prompt to default.`);
                      }}
                    >
                      <RotateCcw className="size-3.5" aria-hidden="true" />
                      Reset category
                    </Button>
                  </div>

                  <Select
                    value={promptCategory}
                    onValueChange={(val) => {
                      if (val) setPromptCategory(val as CategoryType);
                    }}
                  >
                    <SelectTrigger id="settings-prompt-category">
                      <SelectValue>
                        {CATEGORY_LABELS[promptCategory]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="electronics">
                        Consumer Electronics
                      </SelectItem>
                      <SelectItem value="plants">Plants & Botany</SelectItem>
                      <SelectItem value="clothes">Fashion & Clothes</SelectItem>
                      <SelectItem value="watches">Luxury Watches</SelectItem>
                    </SelectContent>
                  </Select>

                  <Textarea
                    aria-label={`${CATEGORY_LABELS[promptCategory]} system prompt`}
                    value={getEffectiveSystemPrompt(promptCategory)}
                    onChange={(e) =>
                      updatePreferences({
                        customCategorySystemPrompts: {
                          ...preferences.customCategorySystemPrompts,
                          [promptCategory]: e.target.value,
                        },
                      })
                    }
                    className="measured h-36 text-xs leading-relaxed text-ink-2"
                  />
                  {preferences.customCategorySystemPrompts[promptCategory] !==
                    undefined &&
                    preferences.customCategorySystemPrompts[promptCategory] !==
                      CATEGORY_PRESETS[promptCategory].systemPrompt && (
                      <span className="text-xs text-instrument">
                        Custom override active for{" "}
                        {CATEGORY_LABELS[promptCategory]}.
                      </span>
                    )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 3. CANVAS & GRID */}
          {activeSection === "canvas" && (
            <Card>
              <CardHeader className="border-b border-rule">
                <CardTitle>Canvas & Viewport</CardTitle>
                <CardDescription>
                  Fine-tune the node graph dot grid, manual zoom level, and
                  keyboard navigation.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <Label>Grid dot spacing</Label>
                    <span className="measured text-xs font-medium text-instrument">
                      {preferences.gridSpacing}px
                    </span>
                  </div>
                  <Slider
                    min={20}
                    max={64}
                    step={4}
                    value={preferences.gridSpacing}
                    onValueChange={(val) => {
                      const num = Array.isArray(val) ? val[0] : val;
                      updatePreferences({ gridSpacing: num });
                    }}
                  />
                  <p className="text-xs text-ink-muted">
                    Controls dot interval across the interactive node canvas.
                  </p>
                </div>

                <Separator />

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <Label>Default manual zoom</Label>
                    <span className="measured text-xs font-medium text-instrument">
                      {preferences.defaultZoom}%
                    </span>
                  </div>
                  <Slider
                    min={40}
                    max={125}
                    step={5}
                    value={preferences.defaultZoom}
                    disabled={preferences.autoFitOnLoad}
                    onValueChange={(val) => {
                      const num = Array.isArray(val) ? val[0] : val;
                      updatePreferences({ defaultZoom: num });
                    }}
                  />
                  <p className="text-xs text-ink-muted">
                    {preferences.autoFitOnLoad
                      ? "Disable Auto-fit on load in Appearance to use manual initial zoom."
                      : "Applied when opening the node canvas."}
                  </p>
                </div>

                <Separator />

                <div className="flex flex-col gap-3">
                  <Label>Keyboard shortcuts</Label>
                  <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      { key: "+ / =", desc: "Zoom in toward canvas center" },
                      { key: "-", desc: "Zoom out from canvas center" },
                      { key: "0", desc: "Fit all 6 nodes into viewport" },
                      { key: "Arrow keys", desc: "Pan focused canvas" },
                      { key: "Esc", desc: "Close open dialogs & sheets" },
                      { key: "Drag header", desc: "Reposition any node" },
                    ].map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between rounded-[var(--radius-pill)] border border-rule bg-paper-3 px-3 py-2"
                      >
                        <dt className="text-xs text-ink-2">{item.desc}</dt>
                        <dd className="measured rounded-[var(--radius-chip)] border border-rule-2 bg-paper-2 px-2 py-0.5 text-xs font-medium text-ink">
                          {item.key}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 4. PRODUCT & 1:1 EXPORT */}
          {activeSection === "export" && (
            <Card>
              <CardHeader className="border-b border-rule">
                <CardTitle>Product & 1:1 Export</CardTitle>
                <CardDescription>
                  Control default product attributes, starting catalog category,
                  and 1:1 PNG export resolution.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="settings-default-category">
                    Default starting category
                  </Label>
                  <Select
                    value={preferences.defaultCategory}
                    onValueChange={(val) => {
                      if (val) {
                        updatePreferences({
                          defaultCategory: val as CategoryType,
                        });
                        notify("Updated default starting category.");
                      }
                    }}
                  >
                    <SelectTrigger id="settings-default-category">
                      <SelectValue>
                        {CATEGORY_LABELS[preferences.defaultCategory]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="electronics">
                        Consumer Electronics
                      </SelectItem>
                      <SelectItem value="plants">Plants & Botany</SelectItem>
                      <SelectItem value="clothes">Fashion & Clothes</SelectItem>
                      <SelectItem value="watches">Luxury Watches</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="flex flex-col gap-2.5">
                  <Label>1:1 PNG export resolution</Label>
                  <RadioGroup
                    value={String(preferences.exportResolution)}
                    onValueChange={(val) => {
                      updatePreferences({
                        exportResolution: Number(val) as 512 | 1024 | 2048,
                      });
                      notify(`Export resolution set to ${val}×${val}.`);
                    }}
                    className="grid grid-cols-1 gap-2 sm:grid-cols-3"
                  >
                    {[
                      { value: "512", title: "512 × 512", note: "Fast preview" },
                      {
                        value: "1024",
                        title: "1024 × 1024",
                        note: "Standard catalog",
                      },
                      {
                        value: "2048",
                        title: "2048 × 2048",
                        note: "High-res print",
                      },
                    ].map((res) => (
                      <label
                        key={res.value}
                        className="flex cursor-pointer items-center justify-between rounded-[var(--radius-pill)] border border-rule bg-paper-3 px-3 py-2.5"
                      >
                        <div>
                          <div className="measured text-xs font-medium text-ink">
                            {res.title}
                          </div>
                          <div className="text-xs text-ink-muted">
                            {res.note}
                          </div>
                        </div>
                        <RadioGroupItem value={res.value} />
                      </label>
                    ))}
                  </RadioGroup>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <Label htmlFor="pref-live-export">
                      Export AI-generated image directly in Live API mode
                    </Label>
                    <p className="text-xs text-ink-muted">
                      When off, downloads use the HTML5 Canvas 1:1 compositor
                      instead.
                    </p>
                  </div>
                  <Switch
                    id="pref-live-export"
                    checked={preferences.exportLiveImageDirectly}
                    onCheckedChange={(checked) => {
                      updatePreferences({ exportLiveImageDirectly: checked });
                      notify("Updated Live API export behavior.");
                    }}
                  />
                </div>

                <Separator />

                {/* Default Custom Attributes Template */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Default custom product attributes</Label>
                      <p className="mt-1 text-xs text-ink-muted">
                        Pre-populated metadata fields for new product sessions.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updatePreferences({
                          defaultCustomFields: [
                            ...preferences.defaultCustomFields,
                            {
                              id: Date.now().toString(),
                              key: "",
                              value: "",
                            },
                          ],
                        })
                      }
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                      Add attribute
                    </Button>
                  </div>

                  <div className="flex flex-col gap-2">
                    {preferences.defaultCustomFields.map((field) => (
                      <div
                        key={field.id}
                        className="flex items-center gap-2 rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-2"
                      >
                        <Input
                          value={field.key}
                          onChange={(e) =>
                            updatePreferences({
                              defaultCustomFields:
                                preferences.defaultCustomFields.map((f) =>
                                  f.id === field.id
                                    ? { ...f, key: e.target.value }
                                    : f
                                ),
                            })
                          }
                          aria-label="Default attribute key"
                          placeholder="Attribute name"
                          className="w-1/3"
                        />
                        <Input
                          value={field.value}
                          onChange={(e) =>
                            updatePreferences({
                              defaultCustomFields:
                                preferences.defaultCustomFields.map((f) =>
                                  f.id === field.id
                                    ? { ...f, value: e.target.value }
                                    : f
                                ),
                            })
                          }
                          aria-label="Default attribute value"
                          placeholder="Default value"
                          className="flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            updatePreferences({
                              defaultCustomFields:
                                preferences.defaultCustomFields.filter(
                                  (f) => f.id !== field.id
                                ),
                            })
                          }
                          aria-label={`Remove ${field.key || "attribute"}`}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 5. STORAGE & RESET */}
          {activeSection === "storage" && (
            <Card>
              <CardHeader className="border-b border-rule">
                <CardTitle>Storage & Reset</CardTitle>
                <CardDescription>
                  Inspect local browser data, export or restore a JSON backup,
                  or reset saved studio state.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-3.5">
                    <div className="text-xs text-ink-muted">
                      Saved variations
                    </div>
                    <div className="measured mt-1 text-xl font-medium text-ink">
                      {countSavedVariations()}
                    </div>
                  </div>
                  <div className="rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-3.5">
                    <div className="text-xs text-ink-muted">API key status</div>
                    <div className="mt-1 text-sm font-medium text-ink">
                      {!activeProviderConfig.requiresApiKey
                        ? "No key needed"
                        : activeApiKey
                        ? "Configured"
                        : "Not set"}
                    </div>
                  </div>
                  <div className="rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-3.5">
                    <div className="text-xs text-ink-muted">
                      Logged requests
                    </div>
                    <div className="measured mt-1 text-xl font-medium text-ink">
                      {totalRequests}{" "}
                      <span className="text-xs font-normal text-ink-muted">
                        ({todayRequests} today)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Badge variant="secondary" className="measured px-3 py-1.5">
                    Prompt Library: {libraryPrompts.length} saved
                  </Badge>
                  <Button
                    variant="outline"
                    onClick={() => {
                      resetPromptLibrary();
                      notify("Reset Prompt Library to default templates.");
                    }}
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Reset prompt library
                  </Button>
                  {totalRequests > 0 && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        clearHistory();
                        notify("Cleared request history.");
                      }}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Clear request history
                    </Button>
                  )}
                  <Button variant="outline" onClick={handleExportBackup}>
                    <Download className="size-4" aria-hidden="true" />
                    Export backup JSON
                  </Button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportBackup}
                    className="hidden"
                    aria-hidden="true"
                  />
                  <Button
                    variant="outline"
                    onClick={() => importInputRef.current?.click()}
                  >
                    <Upload className="size-4" aria-hidden="true" />
                    Import backup JSON
                  </Button>
                </div>

                <Separator />

                <Alert variant="destructive">
                  <AlertTitle>Reset local studio data</AlertTitle>
                  <AlertDescription className="mt-2 flex flex-wrap gap-2">
                    <AlertDialog>
                      <AlertDialogTrigger
                        render={<Button variant="outline" size="sm" />}
                      >
                        Clear prompt variations
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Clear saved prompt variations?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This removes all saved prompt directory variations
                            from localStorage across all four output nodes.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              clearPromptDirectories();
                              notify("Cleared saved prompt variations.");
                            }}
                          >
                            Clear variations
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <AlertDialog>
                      <AlertDialogTrigger
                        render={<Button variant="destructive" size="sm" />}
                      >
                        Reset all preferences
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Reset studio preferences?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            Restores appearance, canvas grid, model defaults,
                            custom attributes, and export resolution back to
                            factory defaults. Your API key is preserved unless
                            cleared separately.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              resetAllPreferences();
                              setTheme("system");
                              notify("Reset all preferences to defaults.");
                            }}
                          >
                            Reset preferences
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
