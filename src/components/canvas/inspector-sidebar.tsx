"use client";

import React from "react";
import Image from "next/image";
import {
  X,
  Plus,
  Trash2,
  RefreshCw,
  Download,
  AlertCircle,
  FolderOpen,
} from "lucide-react";
import { ProviderId, CustomPayloadFormat } from "@/lib/ai-providers";
import ProviderConfigFields from "./provider-config-fields";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Node, CustomField, PromptPreset } from "./types";

interface InspectorSidebarProps {
  nodes: Node[];
  activeNode: string | null;
  selectedApi: ProviderId;
  selectedModel: string;
  runMode: "simulation" | "api";
  apiKey: string;
  cloudflareAccountId: string;
  cloudflareImgStrength: number;
  pollinationsReferenceUrl: string;
  customEndpoint: string;
  customFormat: CustomPayloadFormat;
  productName: string;
  productCategory: string;
  productDesc: string;
  customFields: CustomField[];
  rawImageSrc: string;
  transparentResult: string;
  whiteResult: string;
  overlayResult: string;
  envResult: string;
  apiResponses: Record<string, string>;
  newPresetPromptText: string;
  onClose: () => void;
  onSelectNode: (id: string) => void;
  onSelectedApiChange: (api: ProviderId) => void;
  onRunModeChange: (mode: "simulation" | "api") => void;
  onSelectedModelChange: (model: string) => void;
  onApiKeyChange: (key: string) => void;
  onCloudflareAccountIdChange: (id: string) => void;
  onCloudflareImgStrengthChange: (strength: number) => void;
  onPollinationsReferenceUrlChange: (url: string) => void;
  onCustomEndpointChange: (url: string) => void;
  onCustomFormatChange: (fmt: CustomPayloadFormat) => void;
  onSystemPromptChange: (id: string, val: string) => void;
  onCustomPromptChange: (id: string, val: string) => void;
  onProductNameChange: (val: string) => void;
  onProductDescChange: (val: string) => void;
  onAddCustomField: () => void;
  onUpdateCustomField: (id: string, key: string, value: string) => void;
  onDeleteCustomField: (id: string) => void;
  onNewPresetPromptTextChange: (val: string) => void;
  onSavePromptPreset: (nodeId: string, name: string) => void;
  onDeletePromptPreset: (nodeId: string, presetId: string) => void;
  onSelectPromptFromDirectory: (nodeId: string, preset: PromptPreset) => void;
  onOpenPromptLibrary?: (nodeId: string, promptText: string) => void;
  onGenerateNode: (nodeId: string) => void;
  onDownload1to1: (
    type: "transparent" | "white" | "overlay" | "environment"
  ) => void;
}

export default function InspectorSidebar({
  nodes,
  activeNode,
  selectedApi,
  selectedModel,
  runMode,
  apiKey,
  cloudflareAccountId,
  cloudflareImgStrength,
  pollinationsReferenceUrl,
  customEndpoint,
  customFormat,
  productName,
  productDesc,
  customFields,
  rawImageSrc,
  transparentResult,
  whiteResult,
  overlayResult,
  envResult,
  apiResponses,
  newPresetPromptText,
  onClose,
  onSelectNode,
  onSelectedApiChange,
  onRunModeChange,
  onSelectedModelChange,
  onApiKeyChange,
  onCloudflareAccountIdChange,
  onCloudflareImgStrengthChange,
  onPollinationsReferenceUrlChange,
  onCustomEndpointChange,
  onCustomFormatChange,
  onSystemPromptChange,
  onCustomPromptChange,
  onProductNameChange,
  onProductDescChange,
  onAddCustomField,
  onUpdateCustomField,
  onDeleteCustomField,
  onNewPresetPromptTextChange,
  onSavePromptPreset,
  onDeletePromptPreset,
  onSelectPromptFromDirectory,
  onOpenPromptLibrary,
  onGenerateNode,
  onDownload1to1,
}: InspectorSidebarProps) {
  const selectedNode = activeNode
    ? nodes.find((n) => n.id === activeNode)
    : null;

  const renderStatusBadge = (status: Node["status"]) => {
    if (status === "generating") {
      return <Badge variant="instrument">Generating</Badge>;
    }
    if (status === "completed") {
      return <Badge variant="instrument">Ready</Badge>;
    }
    if (status === "error") {
      return <Badge variant="destructive">Failed</Badge>;
    }
    return <Badge variant="secondary">Idle</Badge>;
  };

  return (
    <aside
      aria-label="Node inspector"
      className="absolute right-0 top-0 bottom-0 z-30 flex w-80 max-w-full shrink-0 flex-col border-l border-rule bg-paper-2 text-xs text-ink-2 shadow-lg xl:relative xl:z-10 xl:shadow-none"
    >
      {selectedNode ? (
        <div className="flex h-full flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-rule bg-paper-3 px-4 py-3">
            <div className="min-w-0">
              <h2 className="truncate font-heading text-sm font-medium text-ink">
                {selectedNode.title}
              </h2>
              <p className="text-xs text-ink-muted">Inspector</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              aria-label="Collapse inspector"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="flex flex-col gap-4 p-4">
              {/* SETTINGS */}
              {selectedNode.type === "settings" && (
                <div className="flex flex-col gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <Label>Execution mode</Label>
                    <Tabs
                      value={runMode}
                      onValueChange={(val) =>
                        onRunModeChange(val as "simulation" | "api")
                      }
                    >
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="simulation">Simulation</TabsTrigger>
                        <TabsTrigger value="api">Live API</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>

                  <ProviderConfigFields
                    idPrefix="inspector"
                    compact
                    provider={selectedApi}
                    model={selectedModel}
                    apiKey={apiKey}
                    runMode={runMode}
                    cloudflareAccountId={cloudflareAccountId}
                    cloudflareImgStrength={cloudflareImgStrength}
                    pollinationsReferenceUrl={pollinationsReferenceUrl}
                    customEndpoint={customEndpoint}
                    customFormat={customFormat}
                    onProviderChange={onSelectedApiChange}
                    onModelChange={onSelectedModelChange}
                    onApiKeyChange={onApiKeyChange}
                    onCloudflareAccountIdChange={onCloudflareAccountIdChange}
                    onCloudflareImgStrengthChange={
                      onCloudflareImgStrengthChange
                    }
                    onPollinationsReferenceUrlChange={
                      onPollinationsReferenceUrlChange
                    }
                    onCustomEndpointChange={onCustomEndpointChange}
                    onCustomFormatChange={onCustomFormatChange}
                  />

                  <Separator />

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="inspector-system-prompt">
                        System prompt directive
                      </Label>
                      {onOpenPromptLibrary && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() =>
                            onOpenPromptLibrary(
                              selectedNode.id,
                              selectedNode.systemPrompt
                            )
                          }
                        >
                          <FolderOpen className="size-3.5" aria-hidden="true" />
                          Library
                        </Button>
                      )}
                    </div>
                    <Textarea
                      id="inspector-system-prompt"
                      value={selectedNode.systemPrompt}
                      onChange={(e) =>
                        onSystemPromptChange(selectedNode.id, e.target.value)
                      }
                      className="measured h-36 resize-none text-xs leading-relaxed text-ink-2"
                    />
                  </div>
                </div>
              )}

              {/* INPUT */}
              {selectedNode.type === "input" && (
                <div className="flex flex-col gap-3.5">
                  <div className="flex flex-col gap-1.5">
                    <Label>Source product image</Label>
                    <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-2.5">
                      {rawImageSrc ? (
                        <Image
                          src={rawImageSrc}
                          alt={productName || "Product source"}
                          width={280}
                          height={160}
                          unoptimized
                          className="max-h-full object-contain"
                        />
                      ) : (
                        <span className="text-xs text-ink-muted">
                          No image uploaded
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="inspector-product-name">Product name</Label>
                    <Input
                      id="inspector-product-name"
                      value={productName}
                      onChange={(e) => onProductNameChange(e.target.value)}
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="inspector-product-desc">
                      Product description
                    </Label>
                    <Textarea
                      id="inspector-product-desc"
                      value={productDesc}
                      onChange={(e) => onProductDescChange(e.target.value)}
                      className="h-20 resize-none text-xs leading-relaxed"
                    />
                  </div>

                  <Separator />

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <Label>Product attributes</Label>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={onAddCustomField}
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                        Add
                      </Button>
                    </div>
                    <div className="flex max-h-44 flex-col gap-1.5 overflow-y-auto">
                      {customFields.map((field) => (
                        <div
                          key={field.id}
                          className="flex items-center gap-1.5 rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-1.5"
                        >
                          <Input
                            value={field.key}
                            onChange={(e) =>
                              onUpdateCustomField(
                                field.id,
                                e.target.value,
                                field.value
                              )
                            }
                            aria-label="Attribute label"
                            placeholder="Label"
                            className="h-7 w-1/3 px-2 text-xs"
                          />
                          <Input
                            value={field.value}
                            onChange={(e) =>
                              onUpdateCustomField(
                                field.id,
                                field.key,
                                e.target.value
                              )
                            }
                            aria-label="Attribute value"
                            placeholder="Value"
                            className="h-7 flex-1 px-2 text-xs"
                          />
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => onDeleteCustomField(field.id)}
                            aria-label={`Remove ${field.key || "attribute"}`}
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* OUTPUT */}
              {selectedNode.type === "output" && (
                <div className="flex flex-col gap-4">
                  {selectedNode.status === "error" && (
                    <Alert variant="destructive">
                      <AlertCircle aria-hidden="true" />
                      <AlertTitle>Generation failed</AlertTitle>
                      <AlertDescription className="break-words">
                        {selectedNode.errorMessage || "API generation failed."}
                      </AlertDescription>
                    </Alert>
                  )}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="inspector-output-prompt">
                        Image generation prompt
                      </Label>
                      {onOpenPromptLibrary && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() =>
                            onOpenPromptLibrary(
                              selectedNode.id,
                              selectedNode.customPrompt
                            )
                          }
                        >
                          <FolderOpen className="size-3.5" aria-hidden="true" />
                          Library
                        </Button>
                      )}
                    </div>
                    <Textarea
                      id="inspector-output-prompt"
                      value={selectedNode.customPrompt}
                      onChange={(e) =>
                        onCustomPromptChange(selectedNode.id, e.target.value)
                      }
                      className="measured h-24 resize-none text-xs leading-relaxed text-ink-2"
                    />
                  </div>

                  <Separator />

                  <div className="flex flex-col gap-2.5">
                    <h3 className="font-heading text-xs font-medium text-ink">
                      Saved variations
                    </h3>

                    <div className="flex gap-1.5">
                      <Input
                        type="text"
                        aria-label="Preset variation name"
                        placeholder="Variation name..."
                        value={newPresetPromptText}
                        onChange={(e) =>
                          onNewPresetPromptTextChange(e.target.value)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            onSavePromptPreset(
                              selectedNode.id,
                              newPresetPromptText
                            );
                          }
                        }}
                        className="h-8 flex-1 text-xs"
                      />
                      <Button
                        size="sm"
                        onClick={() =>
                          onSavePromptPreset(
                            selectedNode.id,
                            newPresetPromptText
                          )
                        }
                      >
                        Save
                      </Button>
                    </div>

                    <ScrollArea className="max-h-56 rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-2">
                      <div className="flex flex-col gap-2">
                        {selectedNode.promptDirectory &&
                        selectedNode.promptDirectory.length > 0 ? (
                          selectedNode.promptDirectory.map((preset, pIdx) => {
                            const isActive =
                              selectedNode.customPrompt === preset.customPrompt;
                            return (
                              <div
                                key={preset.id || pIdx}
                                className={`group flex flex-col gap-1.5 rounded-[var(--radius-chip)] border p-2.5 transition-colors ${
                                  isActive
                                    ? "border-operator/60 bg-operator-soft text-ink"
                                    : "border-rule bg-paper-2 text-ink-2 hover:border-rule-2"
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onSelectPromptFromDirectory(
                                        selectedNode.id,
                                        preset
                                      )
                                    }
                                    className="min-w-0 flex-1 text-left cursor-pointer"
                                  >
                                    <span className="block truncate text-xs font-medium text-ink">
                                      {preset.name}
                                    </span>
                                  </button>
                                  <div className="flex shrink-0 items-center gap-1.5">
                                    <span className="measured text-xs text-ink-muted">
                                      {preset.timestamp}
                                    </span>
                                    {selectedNode.promptDirectory!.length > 1 && (
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        onClick={() =>
                                          onDeletePromptPreset(
                                            selectedNode.id,
                                            preset.id || preset.customPrompt
                                          )
                                        }
                                        aria-label={`Delete variation ${preset.name}`}
                                      >
                                        <Trash2
                                          className="size-3.5"
                                          aria-hidden="true"
                                        />
                                      </Button>
                                    )}
                                  </div>
                                </div>

                                <div className="measured flex flex-col gap-0.5 rounded bg-paper-3 p-2 text-xs text-ink-muted">
                                  <div className="truncate">
                                    Model: {preset.model || "n/a"}
                                  </div>
                                  <div className="truncate">
                                    Product: {preset.productName || "n/a"}
                                  </div>
                                </div>

                                <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
                                  “{preset.customPrompt}”
                                </p>
                              </div>
                            );
                          })
                        ) : (
                          <span className="py-2 text-center text-xs text-ink-muted">
                            No variations saved yet.
                          </span>
                        )}
                      </div>
                    </ScrollArea>
                  </div>

                  <Separator />

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onGenerateNode(selectedNode.id)}
                      disabled={selectedNode.status === "generating"}
                      className="flex-1"
                    >
                      <RefreshCw
                        className={`size-3.5 ${
                          selectedNode.status === "generating"
                            ? "animate-spin"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                      Generate node
                    </Button>

                    <Button
                      size="icon-sm"
                      disabled={
                        selectedNode.outputType === "transparent"
                          ? !transparentResult
                          : selectedNode.outputType === "white"
                          ? !whiteResult
                          : selectedNode.outputType === "overlay"
                          ? !overlayResult
                          : selectedNode.outputType === "environment"
                          ? !envResult
                          : true
                      }
                      aria-label={`Download ${selectedNode.title}`}
                      onClick={() => {
                        if (selectedNode.outputType === "transparent")
                          onDownload1to1("transparent");
                        if (selectedNode.outputType === "white")
                          onDownload1to1("white");
                        if (selectedNode.outputType === "overlay")
                          onDownload1to1("overlay");
                        if (selectedNode.outputType === "environment")
                          onDownload1to1("environment");
                      }}
                    >
                      <Download className="size-4" aria-hidden="true" />
                    </Button>
                  </div>

                  {apiResponses[selectedNode.id] && (
                    <>
                      <Separator />
                      <div className="flex flex-col gap-1.5">
                        <Label>Live response log</Label>
                        <div className="measured max-h-36 overflow-y-auto whitespace-pre-wrap rounded-[var(--radius-pill)] border border-rule bg-paper-3 p-2.5 text-xs leading-relaxed text-ink-2 select-text">
                          {apiResponses[selectedNode.id]}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      ) : (
        <div className="flex h-full flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-rule bg-paper-3 px-4 py-3">
            <div>
              <h2 className="font-heading text-sm font-medium text-ink">
                Configurations directory
              </h2>
              <p className="text-xs text-ink-muted">
                {nodes.filter((n) => n.type === "output").length} output nodes
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              aria-label="Collapse inspector"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="flex flex-col gap-4 p-4">
              <p className="text-xs leading-relaxed text-ink-muted">
                Select any node on the canvas to edit its parameters, or pick a
                saved prompt snapshot below.
              </p>

              {nodes
                .filter((n) => n.type === "output")
                .map((node, index) => (
                  <div key={node.id} className="flex flex-col gap-2">
                    {index > 0 && <Separator className="mb-1" />}
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectNode(node.id)}
                        className="truncate text-left text-xs font-medium text-ink hover:text-operator cursor-pointer"
                      >
                        {node.title}
                      </button>
                      {renderStatusBadge(node.status)}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      {node.promptDirectory &&
                      node.promptDirectory.length > 0 ? (
                        node.promptDirectory.map((preset, pIdx) => {
                          const isActive =
                            node.customPrompt === preset.customPrompt;
                          return (
                            <button
                              key={preset.id || pIdx}
                              type="button"
                              onClick={() => {
                                onSelectNode(node.id);
                                onSelectPromptFromDirectory(node.id, preset);
                              }}
                              className={`flex flex-col gap-1 rounded-[var(--radius-pill)] border p-2 text-left transition-colors cursor-pointer ${
                                isActive
                                  ? "border-operator/60 bg-operator-soft text-ink"
                                  : "border-rule bg-paper-3 text-ink-2 hover:border-rule-2"
                              }`}
                            >
                              <div className="flex w-full items-center justify-between gap-2">
                                <span className="truncate text-xs font-medium text-ink">
                                  {preset.name}
                                </span>
                                <span className="measured shrink-0 text-xs text-ink-muted">
                                  {preset.timestamp}
                                </span>
                              </div>
                              <p className="line-clamp-1 text-xs text-ink-muted">
                                “{preset.customPrompt}”
                              </p>
                            </button>
                          );
                        })
                      ) : (
                        <span className="py-1 text-xs text-ink-muted">
                          No variations saved.
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </aside>
  );
}
