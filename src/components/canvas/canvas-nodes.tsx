"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  Settings,
  Upload,
  Image as ImageIcon,
  RefreshCw,
  Check,
  Copy,
  Download,
  Info,
  Plus,
  Trash2,
  Maximize2,
  AlertCircle,
  FolderOpen,
} from "lucide-react";
import { ProviderId, CustomPayloadFormat } from "@/lib/ai-providers";
import ProviderConfigFields from "./provider-config-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Node, CustomField } from "./types";

interface CanvasNodesProps {
  nodes: Node[];
  zoom: number;
  pan: { x: number; y: number };
  activeNode: string | null;
  selectedApi: ProviderId;
  apiKey: string;
  selectedModel: string;
  runMode: "simulation" | "api";
  cloudflareAccountId: string;
  cloudflareImgStrength: number;
  pollinationsReferenceUrl: string;
  customEndpoint: string;
  customFormat: CustomPayloadFormat;
  apiResponses: Record<string, string>;
  productName: string;
  productCategory: string;
  productDesc: string;
  customFields: CustomField[];
  rawImageSrc: string;
  transparentResult: string;
  whiteResult: string;
  overlayResult: string;
  envResult: string;
  copiedNodeId: string | null;
  onActiveNodeChange: (id: string) => void;
  onNodeDragStart: (e: React.PointerEvent<HTMLElement>, node: Node) => void;
  onSelectedApiChange: (api: ProviderId) => void;
  onApiKeyChange: (key: string) => void;
  onSelectedModelChange: (model: string) => void;
  onRunModeChange: (mode: "simulation" | "api") => void;
  onCloudflareAccountIdChange: (id: string) => void;
  onCloudflareImgStrengthChange: (strength: number) => void;
  onPollinationsReferenceUrlChange: (url: string) => void;
  onCustomEndpointChange: (url: string) => void;
  onCustomFormatChange: (fmt: CustomPayloadFormat) => void;
  onSystemPromptChange: (id: string, value: string) => void;
  onProductNameChange: (name: string) => void;
  onProductCategoryChange: (category: string) => void;
  onProductDescChange: (desc: string) => void;
  onAddCustomField: () => void;
  onUpdateCustomField: (id: string, key: string, value: string) => void;
  onDeleteCustomField: (id: string) => void;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCustomPromptChange: (id: string, value: string) => void;
  onCopyPrompt: (text: string, nodeId: string) => void;
  onGenerateNode: (id: string) => void;
  onDownload: (url: string, suffix: string) => void;
  onOpenDetails?: (nodeId: string) => void;
  onOpenPromptLibrary?: (nodeId: string, promptText: string) => void;
}

export default function CanvasNodes({
  nodes,
  zoom,
  pan,
  activeNode,
  selectedApi,
  apiKey,
  selectedModel,
  runMode,
  cloudflareAccountId,
  cloudflareImgStrength,
  pollinationsReferenceUrl,
  customEndpoint,
  customFormat,
  apiResponses,
  productName,
  productCategory,
  productDesc,
  customFields,
  rawImageSrc,
  transparentResult,
  whiteResult,
  overlayResult,
  envResult,
  copiedNodeId,
  onActiveNodeChange,
  onNodeDragStart,
  onSelectedApiChange,
  onApiKeyChange,
  onSelectedModelChange,
  onRunModeChange,
  onCloudflareAccountIdChange,
  onCloudflareImgStrengthChange,
  onPollinationsReferenceUrlChange,
  onCustomEndpointChange,
  onCustomFormatChange,
  onSystemPromptChange,
  onProductNameChange,
  onProductCategoryChange,
  onProductDescChange,
  onAddCustomField,
  onUpdateCustomField,
  onDeleteCustomField,
  onImageUpload,
  onCustomPromptChange,
  onCopyPrompt,
  onGenerateNode,
  onDownload,
  onOpenDetails,
  onOpenPromptLibrary,
}: CanvasNodesProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [nodeViews, setNodeViews] = useState<
    Record<string, "preview" | "response">
  >({
    "out-transparent": "preview",
    "out-white": "preview",
    "out-overlay": "preview",
    "out-environment": "preview",
  });

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        transformOrigin: "0 0",
      }}
    >
      {nodes.map((node) => {
        const isActive = activeNode === node.id;

        return (
          <section
            key={node.id}
            aria-label={node.title}
            className={`pointer-events-auto absolute rounded-[var(--radius-card)] border bg-paper-2 text-ink transition-[border-color] duration-150 ${
              isActive
                ? "border-operator outline-2 outline-operator"
                : "border-rule shadow-sm"
            }`}
            style={{
              left: node.position.x,
              top: node.position.y,
              width: node.width,
              zIndex: isActive ? 40 : 20,
            }}
            onClick={() => onActiveNodeChange(node.id)}
          >
            {/* Node Header */}
            <div
              onPointerDown={(e) => onNodeDragStart(e, node)}
              className="flex h-11 cursor-grab items-center justify-between gap-2 rounded-t-[var(--radius-card)] border-b border-rule bg-paper-3 px-4 active:cursor-grabbing touch-none"
            >
              <div className="flex min-w-0 items-center gap-2">
                {node.type === "settings" && (
                  <Settings
                    className="size-4 shrink-0 text-ink-muted"
                    aria-hidden="true"
                  />
                )}
                {node.type === "input" && (
                  <Upload
                    className="size-4 shrink-0 text-ink-muted"
                    aria-hidden="true"
                  />
                )}
                {node.type === "output" && (
                  <ImageIcon
                    className="size-4 shrink-0 text-ink-muted"
                    aria-hidden="true"
                  />
                )}
                <h2 className="truncate text-xs font-medium text-ink">
                  {node.title}
                </h2>
              </div>

              <div className="shrink-0">
                {node.status === "generating" && (
                  <Badge variant="instrument">
                    <RefreshCw
                      className="size-3 animate-spin"
                      aria-hidden="true"
                    />
                    Generating
                  </Badge>
                )}
                {node.status === "completed" && (
                  <Badge variant="instrument">
                    <Check className="size-3" aria-hidden="true" />
                    Ready
                  </Badge>
                )}
                {node.status === "error" && (
                  <Badge variant="destructive">
                    <AlertCircle className="size-3" aria-hidden="true" />
                    Failed
                  </Badge>
                )}
                {node.status === "idle" && (
                  <Badge variant="secondary">Idle</Badge>
                )}
              </div>
            </div>

            {/* Node Body */}
            <div className="flex flex-col gap-3.5 p-4">
              {/* 1. SETTINGS NODE */}
              {node.type === "settings" && (
                <div className="flex flex-col gap-3 text-xs">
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
                    idPrefix="node"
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
                      <Label htmlFor="node-system-prompt">
                        Orchestrator system prompt
                      </Label>
                      {onOpenPromptLibrary && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenPromptLibrary(node.id, node.systemPrompt);
                          }}
                        >
                          <FolderOpen className="size-3.5" aria-hidden="true" />
                          Library
                        </Button>
                      )}
                    </div>
                    <Textarea
                      id="node-system-prompt"
                      value={node.systemPrompt}
                      onChange={(e) =>
                        onSystemPromptChange(node.id, e.target.value)
                      }
                      className="measured h-24 resize-none text-xs leading-relaxed text-ink-2"
                    />
                  </div>
                </div>
              )}

              {/* 2. PRODUCT INPUT NODE */}
              {node.type === "input" && (
                <div className="flex flex-col gap-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload or replace product reference image"
                    className="group relative flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[var(--radius-pill)] border border-dashed border-rule-2 bg-paper-3 p-4 transition-colors hover:border-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={onImageUpload}
                      accept="image/*"
                      className="hidden"
                      aria-hidden="true"
                    />

                    {rawImageSrc ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-paper-3">
                        <Image
                          src={rawImageSrc}
                          alt={productName || "Uploaded product reference"}
                          width={320}
                          height={160}
                          unoptimized
                          className="h-full w-full object-contain p-2"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/65 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          <Upload
                            className="size-5 text-white"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-medium text-white">
                            Replace image
                          </span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload
                          className="size-6 text-ink-muted transition-colors group-hover:text-ink"
                          aria-hidden="true"
                        />
                        <div className="text-center">
                          <p className="font-medium text-ink-2">
                            Upload product shot
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            Click to browse local image
                          </p>
                        </div>
                      </>
                    )}
                  </button>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="node-product-name">Product name</Label>
                    <Input
                      id="node-product-name"
                      value={productName}
                      onChange={(e) => onProductNameChange(e.target.value)}
                      placeholder="e.g. Snake Plant"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="node-product-category">
                      Category context
                    </Label>
                    <Input
                      id="node-product-category"
                      value={productCategory}
                      onChange={(e) => onProductCategoryChange(e.target.value)}
                      placeholder="e.g. electronics"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="node-product-desc">Description</Label>
                    <Textarea
                      id="node-product-desc"
                      value={productDesc}
                      onChange={(e) => onProductDescChange(e.target.value)}
                      placeholder="Describe product materials and details..."
                      className="h-20 resize-none text-xs leading-relaxed"
                    />
                  </div>

                  <Separator />

                  {/* Custom Attributes */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <Label>Custom attributes</Label>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={onAddCustomField}
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                        Add field
                      </Button>
                    </div>

                    {(customFields || []).map((field) => (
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
              )}

              {/* 3. OUTPUT NODES */}
              {node.type === "output" && (
                <div className="flex flex-col gap-3 text-xs">
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-[var(--radius-pill)] border border-rule bg-paper-3">
                    {runMode === "api" && (
                      <div
                        className="pointer-events-auto absolute top-2 left-2 z-25"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Tabs
                          value={nodeViews[node.id] || "preview"}
                          onValueChange={(val) =>
                            setNodeViews((prev) => ({
                              ...prev,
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

                    <span className="measured pointer-events-none absolute top-2 right-2 z-20 rounded-[var(--radius-chip)] border border-rule bg-paper-2/90 px-1.5 py-0.5 text-xs text-instrument">
                      1:1
                    </span>

                    {runMode === "api" &&
                    (nodeViews[node.id] || "preview") === "response" ? (
                      <div className="measured pointer-events-auto absolute inset-0 overflow-y-auto bg-paper-3 p-3 pt-12 text-left text-xs leading-relaxed text-ink-2 select-text">
                        {apiResponses[node.id] ? (
                          <div className="whitespace-pre-wrap">
                            {apiResponses[node.id]}
                          </div>
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-1.5 text-center font-sans text-ink-muted">
                            <Info
                              className="size-5 text-rule-2"
                              aria-hidden="true"
                            />
                            <p className="text-xs font-medium text-ink-2">
                              No live response yet
                            </p>
                            <p className="max-w-[85%] text-xs leading-normal text-ink-muted">
                              Run Generate Node to send a request.
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        {node.outputType === "transparent" &&
                          (transparentResult ? (
                            <div className="checkerboard absolute inset-0 flex items-center justify-center p-3">
                              <Image
                                src={transparentResult}
                                alt={`${productName} transparent cutout`}
                                width={360}
                                height={360}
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
                            <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                              <ImageIcon
                                className="size-6 text-rule-2"
                                aria-hidden="true"
                              />
                              <p className="text-xs font-medium text-ink-muted">
                                Asset not generated
                              </p>
                            </div>
                          ))}

                        {node.outputType === "white" &&
                          (whiteResult ? (
                            <div className="absolute inset-0 flex items-center justify-center bg-white p-4">
                              <Image
                                src={whiteResult}
                                alt={`${productName} on white studio background`}
                                width={360}
                                height={360}
                                unoptimized
                                className="max-h-full max-w-full object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.15)]"
                              />
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                              <ImageIcon
                                className="size-6 text-rule-2"
                                aria-hidden="true"
                              />
                              <p className="text-xs font-medium text-ink-muted">
                                Asset not generated
                              </p>
                            </div>
                          ))}

                        {node.outputType === "overlay" &&
                          (overlayResult ? (
                            runMode === "api" &&
                            overlayResult.startsWith("data:image/") ? (
                              <Image
                                src={overlayResult}
                                alt={`${productName} specification overlay`}
                                width={360}
                                height={360}
                                unoptimized
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-paper-3 p-4">
                                <div className="absolute inset-0 flex items-center justify-center p-2 opacity-25">
                                  <Image
                                    src={overlayResult}
                                    alt=""
                                    width={360}
                                    height={360}
                                    unoptimized
                                    className="h-full w-full object-contain"
                                  />
                                </div>

                                <div className="z-10 flex w-full flex-col gap-1">
                                  <div className="text-xs font-medium text-instrument">
                                    Catalog spec sheet
                                  </div>
                                  <div className="truncate text-sm font-medium text-ink">
                                    {productName}
                                  </div>
                                  <div className="measured mt-0.5 line-clamp-2 text-xs text-ink-muted">
                                    Category: {productCategory}
                                  </div>
                                </div>

                                <div className="z-10 mt-auto flex items-center justify-between border-t border-rule pt-2">
                                  <span className="measured text-xs font-medium text-ink">
                                    1:1 PNG
                                  </span>
                                  <span className="text-xs font-medium text-instrument">
                                    Verified
                                  </span>
                                </div>
                              </div>
                            )
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                              <ImageIcon
                                className="size-6 text-rule-2"
                                aria-hidden="true"
                              />
                              <p className="text-xs font-medium text-ink-muted">
                                Asset not generated
                              </p>
                            </div>
                          ))}

                        {node.outputType === "environment" &&
                          (envResult ? (
                            <Image
                              src={envResult}
                              alt={`${productName} environment scene`}
                              width={360}
                              height={360}
                              unoptimized
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5 p-4 text-center">
                              <ImageIcon
                                className="size-6 text-rule-2"
                                aria-hidden="true"
                              />
                              <p className="text-xs font-medium text-ink-muted">
                                Asset not generated
                              </p>
                            </div>
                          ))}
                      </>
                    )}

                    {/* Error Alert Overlay */}
                    {node.status === "error" && (
                      <div className="absolute inset-0 z-25 flex items-center justify-center overflow-y-auto bg-paper-3/95 p-3">
                        <Alert variant="destructive" className="max-h-full overflow-y-auto">
                          <AlertCircle aria-hidden="true" />
                          <AlertTitle>Generation failed</AlertTitle>
                          <AlertDescription className="flex flex-col gap-2">
                            <span className="break-words">
                              {node.errorMessage || "API generation failed."}
                            </span>
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                onGenerateNode(node.id);
                              }}
                              className="w-fit"
                            >
                              Retry node
                            </Button>
                          </AlertDescription>
                        </Alert>
                      </div>
                    )}

                    {/* Progress Overlay */}
                    {node.status === "generating" && (
                      <div className="absolute inset-0 z-25 flex flex-col items-center justify-center gap-2.5 bg-paper-3/90 p-6">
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

                  {/* Prompt Editor */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={`prompt-${node.id}`}>
                        Generation prompt
                      </Label>
                      <div className="flex items-center gap-1">
                        {onOpenPromptLibrary && (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenPromptLibrary(node.id, node.customPrompt);
                            }}
                          >
                            <FolderOpen
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Library
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCopyPrompt(node.customPrompt, node.id);
                          }}
                        >
                        {copiedNodeId === node.id ? (
                          <>
                            <Check
                              className="size-3.5 text-instrument"
                              aria-hidden="true"
                            />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      id={`prompt-${node.id}`}
                      value={node.customPrompt}
                      onChange={(e) =>
                        onCustomPromptChange(node.id, e.target.value)
                      }
                      className="measured h-16 resize-none text-xs leading-relaxed text-ink-2"
                    />
                  </div>

                  {/* Node Actions */}
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.stopPropagation();
                        onGenerateNode(node.id);
                      }}
                      disabled={node.status === "generating"}
                      className="flex-1"
                    >
                      <RefreshCw
                        className={`size-3.5 ${
                          node.status === "generating" ? "animate-spin" : ""
                        }`}
                        aria-hidden="true"
                      />
                      Generate node
                    </Button>

                    <Button
                      size="icon-sm"
                      variant="default"
                      disabled={
                        node.status === "generating" ||
                        node.status === "idle" ||
                        node.status === "error"
                      }
                      aria-label={`Download ${node.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (node.outputType === "transparent")
                          onDownload(transparentResult, "transparent");
                        if (node.outputType === "white")
                          onDownload(whiteResult, "white_bg");
                        if (node.outputType === "overlay")
                          onDownload(overlayResult, "overlay");
                        if (node.outputType === "environment")
                          onDownload(envResult, "environment");
                      }}
                    >
                      <Download className="size-4" aria-hidden="true" />
                    </Button>

                    <Button
                      size="icon-sm"
                      variant="outline"
                      aria-label={`Inspect ${node.title} details`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetails?.(node.id);
                      }}
                    >
                      <Maximize2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
