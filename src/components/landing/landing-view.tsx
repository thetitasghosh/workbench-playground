"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/theme-toggle";
import WorkbenchLogoLoader from "./workbench-logo-loader";

export default function LandingView() {
  const router = useRouter();
  const [isLaunching, setIsLaunching] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    router.prefetch("/workbench");
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [router]);

  const handleOpenWorkbench = () => {
    if (isLaunching) return;
    setIsLaunching(true);

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delayMs = prefersReducedMotion ? 250 : 1150;

    timerRef.current = setTimeout(() => {
      router.push("/workbench");
    }, delayMs);
  };

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-paper text-ink antialiased">
      {/* Minimal Header: Workbench Logo + Label + Theme Switch */}
      <header className="relative z-20 flex h-14 w-full shrink-0 items-center justify-between border-b border-rule bg-paper-2 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="size-8 shrink-0 overflow-hidden rounded-[var(--radius-pill)] border border-rule-2 bg-paper-3">
            <Image
              src="/workbench-logo.png"
              alt="Workbench"
              width={32}
              height={32}
              unoptimized
              className="size-full object-cover"
            />
          </span>
          <span className="font-heading text-sm font-medium tracking-tight text-ink sm:text-base">
            Workbench
          </span>
        </div>

        <ThemeToggle />
      </header>

      {/* Single-Viewport Centered Workspace Entry */}
      <main className="relative flex flex-1 items-center justify-center px-4 py-8">
        {/* Subtle studio alignment dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundSize: "24px 24px",
            backgroundImage:
              "radial-gradient(circle, var(--color-rule) 1.2px, transparent 1.2px)",
            maskImage:
              "radial-gradient(ellipse 68% 64% at 50% 50%, black 30%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 68% 64% at 50% 50%, black 30%, transparent 100%)",
          }}
        />

        <div className="relative z-10 flex max-w-xl flex-col items-center gap-5 text-center">
          <p className="measured text-xs font-medium tracking-wide text-instrument uppercase">
            1:1 Catalog Pipeline · Local Browser Storage
          </p>

          <h1 className="font-heading text-3xl leading-[1.15] font-medium tracking-tight text-ink sm:text-5xl">
            One product shot. Four 1:1 catalog assets.
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-ink-2 sm:text-base">
            Generate transparent cutouts, studio white shots, spec overlays, and
            environment scenes from a single node graph.
          </p>

          <div className="pt-2">
            <Button
              size="lg"
              onClick={handleOpenWorkbench}
              disabled={isLaunching}
              className="min-h-11 px-6 text-sm"
            >
              <span>Open Workbench</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </main>

      {isLaunching && <WorkbenchLogoLoader />}
    </div>
  );
}
