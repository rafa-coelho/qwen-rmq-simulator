import { useCallback, useEffect, useState } from 'react';

interface UsePanZoomOptions {
  initialZoom?: number;
  minZoom?: number;
  maxZoom?: number;
  onViewportChange?: (viewport: { x: number; y: number; zoom: number }) => void;
}

export function usePanZoom({
  initialZoom = 1,
  minZoom = 0.1,
  maxZoom = 5,
  onViewportChange,
}: UsePanZoomOptions = {}) {
  const [viewport, setViewport] = useState({
    x: 0,
    y: 0,
    zoom: initialZoom,
  });

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [spacePressed, setSpacePressed] = useState(false);

  // Handle keyboard for space + pan
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        setSpacePressed(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();

      const delta = -e.deltaY * 0.001;
      const newZoom = Math.min(maxZoom, Math.max(minZoom, viewport.zoom * (1 + delta)));

      // Zoom towards mouse position
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const scale = newZoom / viewport.zoom;
      const newX = mouseX - (mouseX - viewport.x) * scale;
      const newY = mouseY - (mouseY - viewport.y) * scale;

      const newViewport = {
        x: newX,
        y: newY,
        zoom: newZoom,
      };

      setViewport(newViewport);
      onViewportChange?.(newViewport);
    },
    [viewport, minZoom, maxZoom, onViewportChange]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Middle mouse button or space + left click
      if (e.button === 1 || (e.button === 0 && spacePressed)) {
        e.preventDefault();
        setIsPanning(true);
        setPanStart({
          x: e.clientX - viewport.x,
          y: e.clientY - viewport.y,
        });
      }
    },
    [viewport, spacePressed]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isPanning) return;

      e.preventDefault();
      const newX = e.clientX - panStart.x;
      const newY = e.clientY - panStart.y;

      const newViewport = { ...viewport, x: newX, y: newY };
      setViewport(newViewport);
      onViewportChange?.(newViewport);
    },
    [isPanning, panStart, viewport, onViewportChange]
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsPanning(false);
  }, []);

  const setZoom = useCallback((zoom: number) => {
    setViewport((prev) => ({
      ...prev,
      zoom: Math.min(maxZoom, Math.max(minZoom, zoom)),
    }));
  }, [minZoom, maxZoom]);

  const resetViewport = useCallback(() => {
    const newViewport = { x: 0, y: 0, zoom: 1 };
    setViewport(newViewport);
    onViewportChange?.(newViewport);
  }, [onViewportChange]);

  return {
    viewport,
    setViewport,
    isPanning,
    spacePressed,
    handlers: {
      onWheel: handleWheel,
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseLeave,
    },
    setZoom,
    resetViewport,
  };
}
