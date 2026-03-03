'use client';

import React, { memo } from 'react';

interface GridProps {
  gridSize: number;
  viewport: { x: number; y: number; zoom: number };
  width: number;
  height: number;
}

export const Grid = memo(function Grid({ gridSize, viewport, width, height }: GridProps) {
  // Calculate visible area in world coordinates
  const worldWidth = width / viewport.zoom;
  const worldHeight = height / viewport.zoom;
  const worldLeft = -viewport.x / viewport.zoom;
  const worldTop = -viewport.y / viewport.zoom;

  // Calculate grid boundaries
  const startX = Math.floor(worldLeft / gridSize) * gridSize;
  const startY = Math.floor(worldTop / gridSize) * gridSize;
  const endX = startX + worldWidth + gridSize;
  const endY = startY + worldHeight + gridSize;

  const lines = [];

  // Vertical lines
  for (let x = startX; x <= endX; x += gridSize) {
    lines.push(
      <line
        key={`v-${x}`}
        x1={x}
        y1={startY}
        x2={x}
        y2={endY}
        stroke="#374151"
        strokeWidth="0.5"
        opacity="0.3"
      />
    );
  }

  // Horizontal lines
  for (let y = startY; y <= endY; y += gridSize) {
    lines.push(
      <line
        key={`h-${y}`}
        x1={startX}
        y1={y}
        x2={endX}
        y2={y}
        stroke="#374151"
        strokeWidth="0.5"
        opacity="0.3"
      />
    );
  }

  return <g className="grid">{lines}</g>;
});
