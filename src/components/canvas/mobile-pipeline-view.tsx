"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  Upload,
  Plus,
  Trash2,
  RefreshCw,
  Download,
  Maximize2,
  Copy,
  Check,
  AlertCircle,
  ChevronDown,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import { ProviderId, CustomPayloadFormat } from "@/lib/ai-providers";
import ProviderConfigFields from "./provider-config-fields";
import { Node, CustomField, PromptPreset } from "./types";

interface MobilePipelineViewProps {
  nodes: Node[];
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
  copiedNodeId: string | null;
  newPresetPromptText: string;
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
  onProductCategoryChange: (val: string) => void;
  onProductDescChange: (val: string) => void;
  onAddCustomField: () => void;
  onUpdateCustomField: (id: string, key: string, value: string) => void;
  onDeleteCustomField: (id: string) => void;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCopyPrompt: (text: string, nodeId: string) => void;
  onNewPresetPromptTextChange: (val: string) => void;
  onSavePromptPreset: (nodeId: string, name: string) => void;
  onSelectPromptFromDirectory: (nodeId: string, preset: PromptPreset) => void;
  onGenerateNode: (id: string) => void;
  onDownload1to1: (
    type: "transparent" | "white" | "overlay" | "environment"
  ) => void;
  onOpenDetails: (nodeId: string) => void;
}

export default function MobilePipelineView({
  nodes,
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
  productCategory,
  productDesc,
  customFields,
  rawImageSrc,
  transparentResult,
  whiteResult,
  overlayResult,
  envResult,
  apiResponses,
  copiedNodeId,
  newPresetPromptText,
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
  onProductCategoryChange,
  onProductDescChange,
  onAddCustomField,
  onUpdateCustomField,
  onDeleteCustomField,
  onImageUpload,
  onCopyPrompt,
  onNewPresetPromptTextChange,
  onSavePromptPreset,
  onSelectPromptFromDirectory,
  onGenerateNode,
  onDownload1to1,
  onOpenDetails,
}: MobilePipelineViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [nodeViews, setNodeViews] = useState<
    Record<string, "preview" | "response">
  >({});

  const settingsNode = nodes.find((n) => n.id === "settings");
  const outputNodes = nodes.filter((n) => n.type === "output");

  return (
    <div className="w-full flex-1 overflow-y-auto bg-paper px-4 py-6 sm:px-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-8">
        <div className="flex flex-col gap-1 border-b border-rule pb-4">
          <h2 className="font-heading text-lg font-medium text-ink sm:text-xl">
            Catalog build sequence
          </h2>
          <p className="text-sm text-ink-muted">
            Configure the model, attach a product image, and render all four 1:1
            assets.
          </p>
        </div>

        {/* Step 1 & Step 2 */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* 1. Model & API Settings */}
          <Card>
            <CardHeader className="border-b border-rule">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">
                  1. Model & API configuration
                </CardTitle>
                <Badge variant={runMode === "api" ? "instrument" : "secondary"}>
                  {runMode === "api" ? "Live API" : "Simulation"}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-3.5">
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
                idPrefix="mobile"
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
                onCloudflareImgStrengthChange={onCloudflareImgStrengthChange}
                onPollinationsReferenceUrlChange={
                  onPollinationsReferenceUrlChange
                }
                onCustomEndpointChange={onCustomEndpointChange}
                onCustomFormatChange={onCustomFormatChange}
              />

              {settingsNode && (
                <>
                  <Separator />
                  <Collapsible>
                    <CollapsibleTrigger className="group flex min-h-10 w-full items-center justify-between text-xs font-medium text-ink-2">
                      <span>Orchestrator system prompt</span>
                      <ChevronDown
                        className="size-4 transition-transform group-data-panel-open:rotate-180"
                        aria-hidden="true"
                      />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <Textarea
                        aria-label="Orchestrator system prompt"
                        value={settingsNode.systemPrompt}
                        onChange={(e) =>
                          onSystemPromptChange(settingsNode.id, e.target.value)
                        }
                        className="measured mt-2 h-28 text-xs leading-relaxed text-ink-2"
                      />
                    </CollapsibleContent>
                  </Collapsible>
                </>
              )}
            </CardContent>
          </Card>

          {/* 2. Product Input */}
          <Card>
            <CardHeader className="border-b border-rule">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">
                  2. Product source input
                </CardTitle>
                <Badge variant="secondary">Input</Badge>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-3.5">
              <input
                type="file"
                ref={fileInputRef}
                onChange={onImageUpload}
                accept="image/*"
                className="hidden"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload or replace product image"
                className="flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-pill)] border border-dashed border-rule-2 bg-paper-3 p-4 hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {rawImageSrc ? (
                  <Image
                    src={rawImageSrc}
                    alt={productName || "Product preview"}
                    width={160}
                    height={96}
                    unoptimized
                    className="h-24 w-auto object-contain"
                  />
                ) : (
                  <>
                    <Upload
                      className="size-6 text-ink-muted"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium text-ink-2">
                      Upload product shot
                    </span>
                  </>
                )}
              </button>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mobile-product-name">Product name</Label>
                <Input
                  id="mobile-product-name"
                  value={productName}
                  onChange={(e) => onProductNameChange(e.target.value)}
                  placeholder="Product name"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mobile-product-category">
                  Category context
                </Label>
                <Input
                  id="mobile-product-category"
                  value={productCategory}
                  onChange={(e) => onProductCategoryChange(e.target.value)}
                  placeholder="Category"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="mobile-product-desc">Description</Label>
                <Textarea
                  id="mobile-product-desc"
                  value={productDesc}
                  onChange={(e) => onProductDescChange(e.target.value)}
                  placeholder="Product description"
                  className="h-20"
                />
              </div>

              <Separator />

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label>Custom attributes</Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onAddCustomField}
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Add field
                  </Button>
                </div>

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
                      className="w-1/3"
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
                      className="flex-1"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDeleteCustomField(field.id)}
                      aria-label={`Remove ${field.key || "attribute"}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 3. Output Assets */}
        <div className="flex flex-col gap-3">
          <h3 className="font-heading text-base font-medium text-ink">
            3. Generated catalog outputs
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {outputNodes.map((node) => {
              const view = nodeViews[node.id] || "preview";
              const assetReady =
                (node.outputType === "transparent" && !!transparentResult) ||
                (node.outputType === "white" && !!whiteResult) ||
                (node.outputType === "overlay" && !!overlayResult) ||
                (node.outputType === "environment" && !!envResult);

              return (
                <Card key={node.id}>
                  <CardHeader className="border-b border-rule">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="truncate text-sm">
                        {node.title}
                      </CardTitle>
                      {node.status === "generating" && (
                        <Badge variant="instrument">Generating</Badge>
                      )}
                      {node.status === "completed" && (
                        <Badge variant="instrument">Ready</Badge>
                      )}
                      {node.status === "error" && (
                        <Badge variant="destructive">Failed</Badge>
                      )}
                      {node.status === "idle" && (
                        <Badge variant="secondary">Idle</Badge>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="flex flex-col gap-3">
                    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[var(--radius-pill)] border border-rule bg-paper-3">
                      {runMode === "api" && (
                        <div className="absolute top-2 left-2 z-20">
                          <Tabs
                            value={view}
                            onValueChange={(val) =>
                              setNodeViews((p) => ({
                                ...p,
                                [node.id]: val as "preview" | "response",
                              }))
                            }
                          >
                            <TabsList className="min-h-8">
                              <TabsTrigger value="preview" className="min-h-6 px-2 text-xs">
                                Visual
                              </TabsTrigger>
                              <TabsTrigger value="response" className="min-h-6 px-2 text-xs">
                                API Log
                              </TabsTrigger>
                            </TabsList>
                          </Tabs>
                        </div>
                      )}

                      {runMode === "api" && view === "response" ? (
                        <div className="measured h-full w-full overflow-y-auto p-3 pt-12 text-xs leading-relaxed text-ink-2 whitespace-pre-wrap">
                          {apiResponses[node.id] ||
                            "No live API response yet."}
                        </div>
                      ) : (
                        <>
                          {node.outputType === "transparent" &&
                            (transparentResult ? (
                              <div className="checkerboard flex size-full items-center justify-center p-3">
                                <Image
                                  src={transparentResult}
                                  alt={`${productName} transparent cutout`}
                                  width={400}
                                  height={400}
                                  unoptimized
                                  className="max-h-full max-w-full object-contain"
                                  style={
                                    runMode === "simulation"
                                      ? {
                                          clipPath:
                                            "ellipse(42% 48% at 50% 50%)",
                                        }
                                      : undefined
                                  }
                                />
                              </div>
                            ) : (
                              <EmptyPlaceholder />
                            ))}

                          {node.outputType === "white" &&
                            (whiteResult ? (
                              <div className="flex size-full items-center justify-center bg-white p-3">
                                <Image
                                  src={whiteResult}
                                  alt={`${productName} white studio background`}
                                  width={400}
                                  height={400}
                                  unoptimized
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                            ) : (
                              <EmptyPlaceholder />
                            ))}

                          {node.outputType === "overlay" &&
                            (overlayResult ? (
                              runMode === "api" &&
                              overlayResult.startsWith("data:image/") ? (
                                <Image
                                  src={overlayResult}
                                  alt={`${productName} overlay`}
                                  width={400}
                                  height={400}
                                  unoptimized
                                  className="size-full object-cover"
                                />
                              ) : (
                                <div className="relative flex size-full flex-col justify-between bg-paper-3 p-4">
                                  <div className="absolute inset-0 flex items-center justify-center p-2 opacity-25">
                                    <Image
                                      src={overlayResult}
                                      alt=""
                                      width={400}
                                      height={400}
                                      unoptimized
                                      className="size-full object-contain"
                                    />
                                  </div>
                                  <div className="z-10">
                                    <div className="text-xs font-medium text-instrument">
                                      Catalog spec sheet
                                    </div>
                                    <div className="truncate text-sm font-medium text-ink">
                                      {productName}
                                    </div>
                                  </div>
                                  <div className="z-10 flex items-center justify-between border-t border-rule pt-2">
                                    <span className="measured text-xs text-ink">
                                      1:1 PNG
                                    </span>
                                    <span className="text-xs text-instrument">
                                      Verified
                                    </span>
                                  </div>
                                </div>
                              )
                            ) : (
                              <EmptyPlaceholder />
                            ))}

                          {node.outputType === "environment" &&
                            (envResult ? (
                              <Image
                                src={envResult}
                                alt={`${productName} environment scene`}
                                width={400}
                                height={400}
                                unoptimized
                                className="size-full object-cover"
                              />
                            ) : (
                              <EmptyPlaceholder />
                            ))}
                        </>
                      )}

                      {node.status === "error" && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-paper-3/95 p-3">
                          <Alert variant="destructive" className="max-h-full overflow-y-auto">
                            <AlertCircle aria-hidden="true" />
                            <AlertTitle>Generation failed</AlertTitle>
                            <AlertDescription className="flex flex-col gap-2">
                              <span className="break-words">
                                {node.errorMessage || "Generation failed."}
                              </span>
                              <Button
                                size="xs"
                                variant="outline"
                                onClick={() => onGenerateNode(node.id)}
                                className="w-fit"
                              >
                                Retry node
                              </Button>
                            </AlertDescription>
                          </Alert>
                        </div>
                      )}

                      {node.status === "generating" && (
                        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5 bg-paper-3/90 p-6">
                          <Progress
                            value={node.progress}
                            aria-label={`Rendering ${node.title}`}
                            className="max-w-40"
                          />
                          <span className="measured text-xs font-medium text-instrument">
                            Rendering {node.progress}%
                          </span>
                        </div>
                      )}
                    </div>

                    <Separator />

                    <Collapsible>
                      <CollapsibleTrigger className="group flex min-h-10 w-full items-center justify-between text-xs font-medium text-ink-2">
                        <span>Prompt & variations</span>
                        <ChevronDown
                          className="size-4 transition-transform group-data-panel-open:rotate-180"
                          aria-hidden="true"
                        />
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="mt-2 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between">
                            <Label htmlFor={`mobile-prompt-${node.id}`}>
                              Generation prompt
                            </Label>
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() =>
                                onCopyPrompt(node.customPrompt, node.id)
                              }
                            >
                              {copiedNodeId === node.id ? (
                                <>
                                  <Check
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  Copy
                                </>
                              )}
                            </Button>
                          </div>
                          <Textarea
                            id={`mobile-prompt-${node.id}`}
                            value={node.customPrompt}
                            onChange={(e) =>
                              onCustomPromptChange(node.id, e.target.value)
                            }
                            className="measured h-24 text-xs leading-relaxed text-ink-2"
                          />

                          <div className="flex gap-1.5">
                            <Input
                              aria-label="Variation name"
                              placeholder="Save variation name..."
                              value={newPresetPromptText}
                              onChange={(e) =>
                                onNewPresetPromptTextChange(e.target.value)
                              }
                            />
                            <Button
                              onClick={() =>
                                onSavePromptPreset(node.id, newPresetPromptText)
                              }
                            >
                              Save
                            </Button>
                          </div>

                          {node.promptDirectory &&
                            node.promptDirectory.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {node.promptDirectory.map((preset) => (
                                  <Button
                                    key={preset.id}
                                    size="sm"
                                    variant={
                                      node.customPrompt === preset.customPrompt
                                        ? "default"
                                        : "outline"
                                    }
                                    onClick={() =>
                                      onSelectPromptFromDirectory(
                                        node.id,
                                        preset
                                      )
                                    }
                                  >
                                    {preset.name}
                                  </Button>
                                ))}
                              </div>
                            )}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>

                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => onGenerateNode(node.id)}
                        disabled={node.status === "generating"}
                        className="min-h-11 flex-1"
                      >
                        <RefreshCw
                          className={`size-4 ${
                            node.status === "generating" ? "animate-spin" : ""
                          }`}
                          aria-hidden="true"
                        />
                        Generate
                      </Button>
                      <Button
                        variant="default"
                        size="icon"
                        disabled={!assetReady || node.status === "generating"}
                        aria-label={`Download ${node.title}`}
                        onClick={() => {
                          if (node.outputType) onDownload1to1(node.outputType);
                        }}
                        className="min-h-11 min-w-11"
                      >
                        <Download className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label={`Inspect ${node.title}`}
                        onClick={() => onOpenDetails(node.id)}
                        className="min-h-11 min-w-11"
                      >
                        <Maximize2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
      <ImageIcon className="size-6 text-rule-2" aria-hidden="true" />
      <span className="text-xs text-ink-muted">Asset not generated</span>
    </div>
  );
}
