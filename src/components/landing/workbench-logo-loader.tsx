"use client";

import React, { useEffect, useState } from "react";

const STATUS_MESSAGES = [
  "Initializing Workbench…",
  "Loading node graph & Chrome deck…",
];

export default function WorkbenchLogoLoader() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setStepIndex(1);
    }, 520);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Opening Workbench"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-paper/95 px-6 backdrop-blur-xs"
    >
      <div className="flex size-24 items-center justify-center rounded-2xl border border-rule-2 bg-[#1c2029] shadow-lg">
        <svg
          viewBox="0 0 96 96"
          className="size-16"
          aria-hidden="true"
        >
          {/* Top-Left Tile */}
          <rect
            x="18"
            y="22"
            width="24"
            height="24"
            rx="4"
            fill="#f2f4f7"
            className="wb-tile-1"
          />
          {/* Bottom-Left Tile */}
          <rect
            x="18"
            y="52"
            width="24"
            height="24"
            rx="4"
            fill="#f2f4f7"
            className="wb-tile-2"
          />
          {/* Bottom-Right Tile */}
          <rect
            x="48"
            y="52"
            width="24"
            height="24"
            rx="4"
            fill="#f2f4f7"
            className="wb-tile-3"
          />
          {/* Top-Right Studio Cobalt Tile */}
          <rect
            x="48"
            y="22"
            width="24"
            height="24"
            rx="4"
            fill="var(--color-accent)"
            className="wb-tile-cobalt"
          />
          {/* Top-Right Alignment Bracket */}
          <path
            d="M 48 14 H 80 V 46"
            fill="none"
            stroke="#f2f4f7"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="wb-bracket"
          />
        </svg>
      </div>

      <div className="flex flex-col items-center gap-1.5 text-center">
        <span className="font-heading text-sm font-medium tracking-tight text-ink">
          Workbench
        </span>
        <span className="measured text-xs text-ink-muted">
          {STATUS_MESSAGES[stepIndex]}
        </span>
      </div>
    </div>
  );
}
