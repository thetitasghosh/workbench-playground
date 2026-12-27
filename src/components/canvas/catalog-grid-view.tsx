"use client";

import React from "react";
import Image from "next/image";
import { DownloadCloud, Download, Image as ImageIcon, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface CatalogGridViewProps {
  productName: string;
  productCategory: string;
  runMode: "simulation" | "api";
  transparentResult: string;
  whiteResult: string;
  overlayResult: string;
  envResult: string;
  onDownloadAll: () => void;
  onDownload1to1: (
    type: "transparent" | "white" | "overlay" | "environment"
  ) => void;
  onOpenDetails: (nodeId: string) => void;
}

export default function CatalogGridView({
  productName,
  productCategory,
  runMode,
  transparentResult,
  whiteResult,
  overlayResult,
  envResult,
  onDownloadAll,
  onDownload1to1,
  onOpenDetails,
}: CatalogGridViewProps) {
  const hasAnyOutput = !!(
    transparentResult ||
    whiteResult ||
    overlayResult ||
    envResult
  );

  const items: Array<{
    nodeId: string;
    type: "transparent" | "white" | "overlay" | "environment";
    code: string;
    title: string;
    description: string;
    result: string;
  }> = [
    {
      nodeId: "out-transparent",
      type: "transparent",
      code: "01",
      title: "Background Cutout",
      description: "Subject masked transparent PNG for layered compositions.",
      result: transparentResult,
    },
    {
      nodeId: "out-white",
      type: "white",
      code: "02",
      title: "Studio White",
      description: "Marketplace-ready shot centered on pure studio white.",
      result: whiteResult,
    },
    {
      nodeId: "out-overlay",
      type: "overlay",
      code: "03",
      title: "Spec Sheet Overlay",
      description: "Technical catalog layout with product attributes.",
      result: overlayResult,
    },
    {
      nodeId: "out-environment",
      type: "environment",
      code: "04",
      title: "Environment Scene",
      description: "Context-aware lifestyle scene placement.",
      result: envResult,
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-paper p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-lg font-medium text-ink sm:text-xl">
              Catalog output assets
            </h2>
            <p className="text-sm text-ink-muted">
              1:1 previews for {productName}
            </p>
          </div>
          <Button
            onClick={onDownloadAll}
            disabled={!hasAnyOutput}
            className="w-full sm:w-auto"
          >
            <DownloadCloud className="size-4" aria-hidden="true" />
            Download complete pack
          </Button>
        </div>

        <Separator />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => (
            <Card key={item.nodeId} className="pt-0">
              <div
                className={`relative flex aspect-square w-full items-center justify-center overflow-hidden border-b border-rule ${
                  item.type === "white" && item.result
                    ? "bg-white p-6"
                    : item.type === "transparent" && item.result
                    ? "checkerboard p-4"
                    : "bg-paper-3"
                }`}
              >
                {item.result ? (
                  item.type === "overlay" &&
                  !(runMode === "api" && item.result.startsWith("data:image/")) ? (
                    <div className="relative flex size-full flex-col justify-between bg-paper-3 p-4">
                      <div className="absolute inset-0 flex items-center justify-center p-2 opacity-25">
                        <Image
                          src={item.result}
                          alt=""
                          width={400}
                          height={400}
                          unoptimized
                          className="size-full object-contain"
                        />
                      </div>
                      <div className="z-10 flex flex-col gap-1">
                        <span className="text-xs font-medium text-instrument">
                          Catalog spec sheet
                        </span>
                        <span className="truncate text-sm font-medium text-ink">
                          {productName}
                        </span>
                        <span className="measured text-xs text-ink-muted">
                          Category: {productCategory}
                        </span>
                      </div>
                      <div className="z-10 flex items-center justify-between border-t border-rule pt-2">
                        <span className="measured text-xs text-ink">
                          1:1 PNG
                        </span>
                        <span className="text-xs text-instrument">Verified</span>
                      </div>
                    </div>
                  ) : (
                    <Image
                      src={item.result}
                      alt={`${productName} — ${item.title}`}
                      width={400}
                      height={400}
                      unoptimized
                      className={
                        item.type === "environment" ||
                        (item.type === "overlay" &&
                          item.result.startsWith("data:image/"))
                          ? "size-full object-cover"
                          : "max-h-full max-w-full object-contain"
                      }
                      style={
                        item.type === "transparent" && runMode === "simulation"
                          ? { clipPath: "ellipse(42% 48% at 50% 50%)" }
                          : undefined
                      }
                    />
                  )
                ) : (
                  <div className="flex flex-col items-center gap-2 p-4 text-center">
                    <ImageIcon
                      className="size-8 text-rule-2"
                      aria-hidden="true"
                    />
                    <span className="text-xs text-ink-muted">
                      Asset not generated
                    </span>
                  </div>
                )}
              </div>

              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="measured text-xs text-ink-muted">
                      Asset {item.code}
                    </span>
                    <Badge variant={item.result ? "instrument" : "secondary"}>
                      {item.result ? "Available" : "Empty"}
                    </Badge>
                  </div>
                  <h3 className="mt-1.5 font-heading text-base font-medium text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {item.description}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    disabled={!item.result}
                    onClick={() => onDownload1to1(item.type)}
                    className="flex-1"
                  >
                    <Download className="size-4" aria-hidden="true" />
                    Download
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Inspect ${item.title}`}
                    onClick={() => onOpenDetails(item.nodeId)}
                  >
                    <Maximize2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
