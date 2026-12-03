import { useCallback, useEffect, useRef, useState } from "react";
import { clamp } from "../utils";
import type { Vec2, View } from "../types";

const minZoom = 0.35;
const maxZoom = 5;

export function useCanvasView() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 960, height: 720 });
  const measuredSize = useRef(size);
  const [view, setView] = useState<View>({ tx: 480, ty: 360, zoom: 1 });
  const pendingView = useRef<View | null>(null);
  const viewFrame = useRef<number | null>(null);

  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return;

    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      const dx = (width - measuredSize.current.width) / 2;
      const dy = (height - measuredSize.current.height) / 2;
      if (dx === 0 && dy === 0) return;

      measuredSize.current = { width, height };
      const shiftView = (current: View): View => ({
        ...current,
        tx: current.tx + dx,
        ty: current.ty + dy,
      });
      if (pendingView.current) pendingView.current = shiftView(pendingView.current);
      setSize(measuredSize.current);
      setView(shiftView);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (viewFrame.current !== null) {
        cancelAnimationFrame(viewFrame.current);
      }
    };
  }, []);

  const scheduleView = useCallback((next: View) => {
    pendingView.current = next;
    if (viewFrame.current !== null) return;
    viewFrame.current = requestAnimationFrame(() => {
      viewFrame.current = null;
      if (!pendingView.current) return;
      setView(pendingView.current);
      pendingView.current = null;
    });
  }, []);

  const resetView = useCallback(() => {
    setView({ tx: size.width / 2, ty: size.height / 2, zoom: 1 });
  }, [size.height, size.width]);

  const zoomAt = useCallback((point: Vec2, factor: number) => {
    setView((current) => {
      const nextZoom = clamp(current.zoom * factor, minZoom, maxZoom);
      const worldX = (point.x - current.tx) / current.zoom;
      const worldY = (point.y - current.ty) / current.zoom;
      return {
        zoom: nextZoom,
        tx: point.x - worldX * nextZoom,
        ty: point.y - worldY * nextZoom,
      };
    });
  }, []);

  const zoomBy = (factor: number) => {
    zoomAt({ x: size.width / 2, y: size.height / 2 }, factor);
  };

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = svg.getBoundingClientRect();
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      zoomAt(point, event.deltaY > 0 ? 0.9 : 1.1);
    };

    // React's passive wheel listener cannot cancel page scrolling.
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  return {
    canvasRef,
    svgRef,
    size,
    view,
    scheduleView,
    resetView,
    zoomIn: () => zoomBy(1.12),
    zoomOut: () => zoomBy(1 / 1.12),
  };
}
