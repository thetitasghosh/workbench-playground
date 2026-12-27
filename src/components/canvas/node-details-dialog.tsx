"use client";

import React from "react";
import Image from "next/image";
import { Download, Image as ImageIcon, Copy, Check, RefreshCw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Node } from "./types";

interface NodeDetailsDialogProps {
  node: Node | null;
  productName: string;
  runMode: "simulation" | "api";
  imageSrc: string;
  apiResponseText?: string;
  copiedNodeId: string | null;
  onClose: () => void;
  onCopyPrompt: (text: string, nodeId: string) => void;
  onGenerateNode: (nodeId: string) => void;
  onDownload1to1: (
    type: "transparent" | "white" | "overlay" | "environment"
  ) => void;
}

export default function NodeDetailsDialog({
  node,
  productName,
  runMode,
  imageSrc,
  apiResponseText,
  copiedNodeId,
  onClose,
  onCopyPrompt,
  onGenerateNode,
  onDownload1to1,
}: NodeDetailsDialogProps) {
  return (
    <Dialog open={!!node} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl">
        {node && (
          <>
            <DialogHeader>
              <DialogTitle>{node.title}</DialogTitle>
              <DialogDescription>
                1:1 asset inspection and prompt specification for {productName}
              </DialogDescription>
            </DialogHeader>

            <ScrollArea className="max-h-[65dvh] pr-2">
              {node.status === "error" && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle aria-hidden="true" />
                  <AlertTitle>Generation failed</AlertTitle>
                  <AlertDescription className="break-words">
                    {node.errorMessage || "API generation failed."}
                  </AlertDescription>
                </Alert>
              )}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Left: 1:1 Image Preview */}
                <div className="flex flex-col gap-2">
                  <Label>Generated preview</Label>
                  <div
                    className={`flex aspect-square w-full items-center justify-center overflow-hidden rounded-[var(--radius-pill)] border border-rule ${
                      node.outputType === "white" && imageSrc
                        ? "bg-white p-4"
                        : node.outputType === "transparent" && imageSrc
                        ? "checkerboard p-4"
                        : "bg-paper-3"
                    }`}
                  >
                    {imageSrc ? (
                      <Image
                        src={imageSrc}
                        alt={`${productName} — ${node.title}`}
                        width={480}
                        height={480}
                        unoptimized
                        className={
                          node.outputType === "environment" ||
                          (node.outputType === "overlay" &&
                            imageSrc.startsWith("data:image/"))
                            ? "size-full object-cover"
                            : "max-h-full max-w-full object-contain"
                        }
                        style={
                          node.outputType === "transparent" &&
                          runMode === "simulation"
                            ? { clipPath: "ellipse(42% 48% at 50% 50%)" }
                            : undefined
                        }
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 p-6 text-center">
                        <ImageIcon
                          className="size-10 text-rule-2"
                          aria-hidden="true"
                        />
                        <span className="text-xs text-ink-muted">
                          Asset not generated yet
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Prompts & Logs */}
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="dialog-custom-prompt">
                        Image generation prompt
                      </Label>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => onCopyPrompt(node.customPrompt, node.id)}
                      >
                        {copiedNodeId === node.id ? (
                          <>
                            <Check className="size-3.5" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" aria-hidden="true" />
                            Copy prompt
                          </>
                        )}
                      </Button>
                    </div>
                    <Textarea
                      id="dialog-custom-prompt"
                      readOnly
                      value={node.customPrompt}
                      className="measured h-28 resize-none text-xs leading-relaxed text-ink-2"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="dialog-system-prompt">
                      System instructions
                    </Label>
                    <Textarea
                      id="dialog-system-prompt"
                      readOnly
                      value={node.systemPrompt}
                      className="measured h-32 resize-none text-xs leading-relaxed text-ink-muted"
                    />
                  </div>

                  {apiResponseText && (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="dialog-api-log">
                        Live API response log
                      </Label>
                      <Textarea
                        id="dialog-api-log"
                        readOnly
                        value={apiResponseText}
                        className="measured h-24 resize-none text-xs leading-relaxed text-ink-2"
                      />
                    </div>
                  )}
                </div>
              </div>
            </ScrollArea>

            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="secondary"
                onClick={() => onGenerateNode(node.id)}
                disabled={node.status === "generating"}
              >
                <RefreshCw
                  className={`size-4 ${
                    node.status === "generating" ? "animate-spin" : ""
                  }`}
                  aria-hidden="true"
                />
                Regenerate
              </Button>
              <Button
                disabled={!imageSrc || !node.outputType}
                onClick={() => {
                  if (node.outputType) onDownload1to1(node.outputType);
                }}
              >
                <Download className="size-4" aria-hidden="true" />
                Download 1:1 PNG
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
