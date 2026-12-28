"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  BookmarkPlus,
  ChevronDown,
  ChevronUp,
  Download,
  FolderOpen,
  Search,
  Trash2,
  Upload,
  Check,
} from "lucide-react";
import { usePromptLibrary } from "@/components/providers/prompt-library-provider";
import {
  PROMPT_FOLDER_LABELS,
  PROMPT_SLOT_LABELS,
  PromptFolder,
  PromptTargetSlot,
  summarizePrompt,
} from "@/lib/prompt-library";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PromptLibraryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeNodeId: string | null;
  activePromptText?: string;
  defaultFolder?: PromptFolder;
  onApplyPrompt: (
    targetNodeId: string,
    promptText: string,
    title: string
  ) => void;
  onNotify?: (msg: string, variant?: "info" | "error") => void;
}

const NODE_TARGETS = [
  { id: "settings", label: "Orchestrator System" },
  { id: "out-transparent", label: "1. Background Cutout" },
  { id: "out-white", label: "2. Studio White" },
  { id: "out-overlay", label: "3. Spec Overlay" },
  { id: "out-environment", label: "4. Environment Scene" },
];

function getDefaultSlotForNode(nodeId: string | null): PromptTargetSlot {
  if (nodeId === "settings") return "system";
  if (nodeId === "out-transparent") return "transparent";
  if (nodeId === "out-white") return "white";
  if (nodeId === "out-overlay") return "overlay";
  if (nodeId === "out-environment") return "environment";
  return "any";
}

function getDefaultNodeForSlot(
  slot: PromptTargetSlot,
  fallbackNodeId: string | null
): string {
  if (slot === "system") return "settings";
  if (slot === "transparent") return "out-transparent";
  if (slot === "white") return "out-white";
  if (slot === "overlay") return "out-overlay";
  if (slot === "environment") return "out-environment";
  if (
    fallbackNodeId &&
    NODE_TARGETS.some((target) => target.id === fallbackNodeId)
  ) {
    return fallbackNodeId;
  }
  return "out-white";
}

export default function PromptLibraryDialog({
  open,
  onOpenChange,
  activeNodeId,
  activePromptText = "",
  defaultFolder = "general",
  onApplyPrompt,
  onNotify,
}: PromptLibraryDialogProps) {
  const {
    prompts,
    savePrompt,
    deletePrompt,
    importPromptsJson,
    exportPromptsJson,
  } = usePromptLibrary();

  const [searchQuery, setSearchQuery] = useState("");
  const [folderFilter, setFolderFilter] = useState<PromptFolder | "all">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [targetByCard, setTargetByCard] = useState<Record<string, string>>({});

  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newPrompt, setNewPrompt] = useState(activePromptText);
  const [newFolder, setNewFolder] = useState<PromptFolder>(defaultFolder);
  const [newSlot, setNewSlot] = useState<PromptTargetSlot>(
    getDefaultSlotForNode(activeNodeId)
  );

  const importInputRef = useRef<HTMLInputElement>(null);

  const handleOpenSaveForm = () => {
    setNewPrompt(activePromptText);
    setNewSummary(activePromptText ? summarizePrompt(activePromptText) : "");
    setNewFolder(defaultFolder);
    setNewSlot(getDefaultSlotForNode(activeNodeId));
    setShowCreateForm((v) => !v);
  };

  const handleSave = () => {
    if (!newPrompt.trim()) {
      onNotify?.("Enter a prompt before saving to the library.", "error");
      return;
    }
    const saved = savePrompt({
      title: newTitle.trim() || "Saved Prompt",
      summary: newSummary.trim() || summarizePrompt(newPrompt),
      prompt: newPrompt.trim(),
      folder: newFolder,
      targetSlot: newSlot,
    });
    setNewTitle("");
    setNewSummary("");
    setShowCreateForm(false);
    onNotify?.(`Saved "${saved.title}" to Prompt Library.`);
  };

  const handleExport = () => {
    const json = exportPromptsJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "workbench-prompts.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify?.("Exported workbench-prompts.json.");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const count = importPromptsJson(String(ev.target?.result || ""));
        onNotify?.(`Imported ${count} prompt(s) into library.`);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to import prompt file.";
        onNotify?.(msg, "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prompts.filter((item) => {
      const folderMatch =
        folderFilter === "all" || item.folder === folderFilter;
      if (!folderMatch) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q)
      );
    });
  }, [prompts, folderFilter, searchQuery]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <FolderOpen className="size-4 text-instrument" aria-hidden="true" />
            <DialogTitle>Prompt Library</DialogTitle>
          </div>
          <DialogDescription>
            Save, summarize, and reuse prompts across any node or export/import JSON decks. Stored locally in Chrome.
          </DialogDescription>
        </DialogHeader>

        {/* Top Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={showCreateForm ? "secondary" : "default"}
              onClick={handleOpenSaveForm}
            >
              <BookmarkPlus className="size-4" aria-hidden="true" />
              {showCreateForm ? "Close editor" : "Save prompt"}
            </Button>
            <Button size="sm" variant="outline" onClick={handleExport}>
              <Download className="size-4" aria-hidden="true" />
              Export .json
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="hidden"
              aria-hidden="true"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => importInputRef.current?.click()}
            >
              <Upload className="size-4" aria-hidden="true" />
              Import .json
            </Button>
          </div>
          <Badge variant="secondary" className="measured">
            {prompts.length} saved
          </Badge>
        </div>

        {/* Save / Create Form */}
        {showCreateForm && (
          <div className="flex flex-col gap-3 rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-3.5 text-xs">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5 sm:col-span-1">
                <Label htmlFor="lib-title">Prompt title</Label>
                <Input
                  id="lib-title"
                  placeholder="e.g. Crisp Minimal White"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lib-folder">Folder</Label>
                <Select
                  value={newFolder}
                  onValueChange={(v) => {
                    if (v) setNewFolder(v as PromptFolder);
                  }}
                >
                  <SelectTrigger id="lib-folder">
                    <SelectValue>{PROMPT_FOLDER_LABELS[newFolder]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROMPT_FOLDER_LABELS).map(([k, label]) => (
                      <SelectItem key={k} value={k}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="lib-slot">Default target</Label>
                <Select
                  value={newSlot}
                  onValueChange={(v) => {
                    if (v) setNewSlot(v as PromptTargetSlot);
                  }}
                >
                  <SelectTrigger id="lib-slot">
                    <SelectValue>{PROMPT_SLOT_LABELS[newSlot]}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PROMPT_SLOT_LABELS).map(([k, label]) => (
                      <SelectItem key={k} value={k}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="lib-summary">Short summary</Label>
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  onClick={() => setNewSummary(summarizePrompt(newPrompt))}
                  className="h-auto p-0 text-xs"
                >
                  Auto-summarize
                </Button>
              </div>
              <Input
                id="lib-summary"
                placeholder="1-line summary for quick scanning..."
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="lib-prompt">Full prompt text</Label>
              <Textarea
                id="lib-prompt"
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                placeholder="Paste or edit full prompt instructions..."
                className="measured h-24 resize-none text-xs leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCreateForm(false)}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave}>
                <Check className="size-3.5" aria-hidden="true" />
                Save to Chrome library
              </Button>
            </div>
          </div>
        )}

        {/* Search & Folder Filter */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              aria-label="Search saved prompts"
              placeholder="Search titles, summaries, or prompt text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select
            value={folderFilter}
            onValueChange={(v) => {
              if (v) setFolderFilter(v as PromptFolder | "all");
            }}
          >
            <SelectTrigger className="sm:w-44" aria-label="Filter by folder">
              <SelectValue>
                {folderFilter === "all"
                  ? "All folders"
                  : PROMPT_FOLDER_LABELS[folderFilter]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All folders</SelectItem>
              {Object.entries(PROMPT_FOLDER_LABELS).map(([k, label]) => (
                <SelectItem key={k} value={k}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Separator />

        {/* Saved Prompts List */}
        <ScrollArea className="max-h-[48dvh] pr-2">
          {filteredPrompts.length === 0 ? (
            <div className="rounded-[var(--radius-pill)] border border-dashed border-rule bg-paper-3 p-8 text-center text-xs text-ink-muted">
              No saved prompts match your filter.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {filteredPrompts.map((item) => {
                const isExpanded = !!expandedIds[item.id];
                const chosenTarget =
                  targetByCard[item.id] ||
                  getDefaultNodeForSlot(item.targetSlot, activeNodeId);
                const chosenTargetLabel =
                  NODE_TARGETS.find((t) => t.id === chosenTarget)?.label ||
                  "Select target";

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-medium text-ink">
                          {item.title}
                        </span>
                        <Badge variant="secondary">
                          {PROMPT_FOLDER_LABELS[item.folder]}
                        </Badge>
                        <Badge variant="instrument">
                          {PROMPT_SLOT_LABELS[item.targetSlot]}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() =>
                            setExpandedIds((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="size-3.5" aria-hidden="true" />
                              Hide full
                            </>
                          ) : (
                            <>
                              <ChevronDown className="size-3.5" aria-hidden="true" />
                              Full prompt
                            </>
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => {
                            deletePrompt(item.id);
                            onNotify?.(`Removed "${item.title}".`);
                          }}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>

                    {/* Concise Summary */}
                    <p className="text-xs leading-relaxed text-ink-2">
                      {item.summary}
                    </p>

                    {isExpanded && (
                      <pre className="measured max-h-36 overflow-y-auto whitespace-pre-wrap rounded bg-paper-2 p-2.5 text-[11px] leading-relaxed text-ink-muted">
                        {item.prompt}
                      </pre>
                    )}

                    {/* Apply Controls */}
                    <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                      <Select
                        value={chosenTarget}
                        onValueChange={(val) => {
                          if (val) {
                            setTargetByCard((prev) => ({
                              ...prev,
                              [item.id]: val,
                            }));
                          }
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          className="w-48"
                          aria-label={`Target node for ${item.title}`}
                        >
                          <SelectValue>{chosenTargetLabel}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {NODE_TARGETS.map((target) => (
                            <SelectItem key={target.id} value={target.id}>
                              {target.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Button
                        size="sm"
                        onClick={() => {
                          onApplyPrompt(chosenTarget, item.prompt, item.title);
                          onOpenChange(false);
                        }}
                      >
                        Apply prompt
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
