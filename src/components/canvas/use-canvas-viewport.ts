"use client";

import { useState, useCallback, useRef } from "react";
import { Node } from "./types";

interface UseCanvasViewportOptions {
  minZoom?: number;
  maxZoom?: number;
  initialZoom?: number;
  initialPan?: { x: number; y: number };
  onNodeMove: (nodeId: string, position: { x: number; y: number }) => void;
  onSelectNode: (nodeId: string | null) => void;
}

/**
 * Manages zoom, pan, bounding-box fit-to-view, and pointer-driven node dragging
 * across mouse, trackpad, stylus, and touch screens.
 */
export function useCanvasViewport({
  minZoom = 0.25,
  maxZoom = 2.0,
  initialZoom = 0.72,
  initialPan = { x: 340, y: 180 },
  onNodeMove,
  onSelectNode,
}: UseCanvasViewportOptions) {
  const [zoom, setZoom] = useState<number>(initialZoom);
  const [pan, setPan] = useState<{ x: number; y: number }>(initialPan);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const clampZoom = useCallback(
    (value: number) => Math.min(Math.max(value, minZoom), maxZoom),
    [minZoom, maxZoom]
  );

  const zoomAtCenter = useCallback(
    (factor: number) => {
      const el = canvasRef.current;
      if (!el) {
        setZoom((z) => clampZoom(z * factor));
        return;
      }
      const rect = el.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      setZoom((prevZoom) => {
        const nextZoom = clampZoom(prevZoom * factor);
        setPan((prevPan) => {
          const canvasX = (cx - prevPan.x) / prevZoom;
          const canvasY = (cy - prevPan.y) / prevZoom;
          return {
            x: cx - canvasX * nextZoom,
            y: cy - canvasY * nextZoom,
          };
        });
        return nextZoom;
      });
    },
    [clampZoom]
  );

  const zoomIn = useCallback(() => zoomAtCenter(1.15), [zoomAtCenter]);
  const zoomOut = useCallback(() => zoomAtCenter(1 / 1.15), [zoomAtCenter]);

  const fitToView = useCallback(
    (nodes: Node[]) => {
      const el = canvasRef.current;
      if (!el || nodes.length === 0) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      nodes.forEach((node) => {
        minX = Math.min(minX, node.position.x);
        minY = Math.min(minY, node.position.y);
        maxX = Math.max(maxX, node.position.x + node.width);
        maxY = Math.max(maxY, node.position.y + node.height);
      });

      const graphWidth = Math.max(maxX - minX, 360);
      const graphHeight = Math.max(maxY - minY, 360);
      const padding = 56;

      const scaleX = (rect.width - padding * 2) / graphWidth;
      const scaleY = (rect.height - padding * 2) / graphHeight;
      const nextZoom = clampZoom(Math.min(scaleX, scaleY, 0.92));

      const centeredX = (rect.width - graphWidth * nextZoom) / 2 - minX * nextZoom;
      const centeredY = (rect.height - graphHeight * nextZoom) / 2 - minY * nextZoom;

      setZoom(nextZoom);
      setPan({ x: Math.round(centeredX), y: Math.round(centeredY) });
    },
    [clampZoom]
  );

  const handleCanvasPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      const isBackground =
        target === canvasRef.current || target.classList.contains("grid-bg");

      if (!isBackground) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;

      e.currentTarget.setPointerCapture(e.pointerId);
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      onSelectNode(null);
    },
    [pan.x, pan.y, onSelectNode]
  );

  const handleNodePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>, node: Node) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.stopPropagation();
      onSelectNode(node.id);

      const nodeScreenX = node.position.x * zoom + pan.x;
      const nodeScreenY = node.position.y * zoom + pan.y;
      dragOffsetRef.current = {
        x: (e.clientX - nodeScreenX) / zoom,
        y: (e.clientY - nodeScreenY) / zoom,
      };

      canvasRef.current?.setPointerCapture(e.pointerId);
      setDraggedNodeId(node.id);
    },
    [zoom, pan.x, pan.y, onSelectNode]
  );

  const handleCanvasPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (isPanning) {
        setPan({
          x: e.clientX - panStartRef.current.x,
          y: e.clientY - panStartRef.current.y,
        });
      } else if (draggedNodeId) {
        const updatedX = Math.round(
          (e.clientX - pan.x) / zoom - dragOffsetRef.current.x
        );
        const updatedY = Math.round(
          (e.clientY - pan.y) / zoom - dragOffsetRef.current.y
        );
        onNodeMove(draggedNodeId, { x: updatedX, y: updatedY });
      }
    },
    [isPanning, draggedNodeId, pan.x, pan.y, zoom, onNodeMove]
  );

  const handleCanvasPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setIsPanning(false);
      setDraggedNodeId(null);
    },
    []
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      const zoomFactor = 1.06;
      const nextZoom = clampZoom(
        e.deltaY < 0 ? zoom * zoomFactor : zoom / zoomFactor
      );

      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const canvasX = (mouseX - pan.x) / zoom;
        const canvasY = (mouseY - pan.y) / zoom;

        setPan({
          x: mouseX - canvasX * nextZoom,
          y: mouseY - canvasY * nextZoom,
        });
      }
      setZoom(nextZoom);
    },
    [clampZoom, zoom, pan.x, pan.y]
  );

  const handleCanvasKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>, nodes: Node[]) => {
      if (e.target !== canvasRef.current) return;
      if (e.key === "=" || e.key === "+") {
        e.preventDefault();
        zoomIn();
      } else if (e.key === "-") {
        e.preventDefault();
        zoomOut();
      } else if (e.key === "0") {
        e.preventDefault();
        fitToView(nodes);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPan((p) => ({ ...p, x: p.x + 32 }));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setPan((p) => ({ ...p, x: p.x - 32 }));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setPan((p) => ({ ...p, y: p.y + 32 }));
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setPan((p) => ({ ...p, y: p.y - 32 }));
      }
    },
    [zoomIn, zoomOut, fitToView]
  );

  return {
    canvasRef,
    zoom,
    pan,
    isPanning,
    draggedNodeId,
    zoomIn,
    zoomOut,
    fitToView,
    handleCanvasPointerDown,
    handleNodePointerDown,
    handleCanvasPointerMove,
    handleCanvasPointerUp,
    handleWheel,
    handleCanvasKeyDown,
  };
}
