import React from "react";
import { Node } from "./types";

interface ConnectionLinesProps {
  nodes: Node[];
  pan: { x: number; y: number };
  zoom: number;
}

export default function ConnectionLines({ nodes, pan, zoom }: ConnectionLinesProps) {
  const getConnectionPath = (fromX: number, fromY: number, toX: number, toY: number) => {
    const dx = Math.max(Math.abs(toX - fromX) * 0.5, 48);
    const controlPointX1 = fromX + dx;
    const controlPointX2 = toX - dx;
    return `M ${fromX} ${fromY} C ${controlPointX1} ${fromY}, ${controlPointX2} ${toY}, ${toX} ${toY}`;
  };

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    >
      <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
        {/* Settings Node to Input Node */}
        {(() => {
          const fromNode = nodes.find((n) => n.id === "settings");
          const toNode = nodes.find((n) => n.id === "input");
          if (!fromNode || !toNode) return null;

          const fromX = fromNode.position.x + fromNode.width;
          const fromY = fromNode.position.y + fromNode.height / 2;
          const toX = toNode.position.x;
          const toY = toNode.position.y + 120;
          const isGenerating = nodes.some((n) => n.status === "generating");
          const path = getConnectionPath(fromX, fromY, toX, toY);

          return (
            <g>
              <path
                d={path}
                stroke="var(--color-rule-2)"
                strokeWidth="2"
                fill="none"
              />
              <path
                d={path}
                stroke="var(--color-cool)"
                strokeWidth="2"
                fill="none"
                className={isGenerating ? "animate-dash opacity-100" : "opacity-0"}
                strokeDasharray="8 6"
              />
              <circle
                cx={fromX}
                cy={fromY}
                r="3.5"
                fill={isGenerating ? "var(--color-cool)" : "var(--color-rule-2)"}
              />
              <circle
                cx={toX}
                cy={toY}
                r="3.5"
                fill={isGenerating ? "var(--color-cool)" : "var(--color-rule-2)"}
              />
            </g>
          );
        })()}

        {/* Input Node to Output Nodes */}
        {nodes
          .filter((n) => n.type === "output")
          .map((outNode) => {
            const inputNode = nodes.find((n) => n.id === "input");
            if (!inputNode) return null;

            const fromX = inputNode.position.x + inputNode.width;
            let offsetMultiplier = 0.5;
            if (outNode.id.includes("transparent")) offsetMultiplier = 0.25;
            else if (outNode.id.includes("white")) offsetMultiplier = 0.45;
            else if (outNode.id.includes("overlay")) offsetMultiplier = 0.65;
            else if (outNode.id.includes("environment")) offsetMultiplier = 0.85;

            const fromY = inputNode.position.y + inputNode.height * offsetMultiplier;
            const toX = outNode.position.x;
            const toY = outNode.position.y + 50;
            const isGenerating =
              outNode.status === "generating" || inputNode.status === "generating";
            const isCompleted = outNode.status === "completed";
            const path = getConnectionPath(fromX, fromY, toX, toY);

            return (
              <g key={`link-${outNode.id}`}>
                <path
                  d={path}
                  stroke={isCompleted ? "var(--color-cool)" : "var(--color-rule-2)"}
                  strokeOpacity={isCompleted ? 0.55 : 1}
                  strokeWidth="2"
                  fill="none"
                />
                <path
                  d={path}
                  stroke="var(--color-cool)"
                  strokeWidth="2"
                  fill="none"
                  className={isGenerating ? "animate-dash opacity-100" : "opacity-0"}
                  strokeDasharray="8 6"
                />
                <circle
                  cx={fromX}
                  cy={fromY}
                  r="3.5"
                  fill={
                    isGenerating || isCompleted
                      ? "var(--color-cool)"
                      : "var(--color-rule-2)"
                  }
                />
                <circle
                  cx={toX}
                  cy={toY}
                  r="3.5"
                  fill={
                    isGenerating || isCompleted
                      ? "var(--color-cool)"
                      : "var(--color-rule-2)"
                  }
                />
              </g>
            );
          })}
      </g>
    </svg>
  );
}
