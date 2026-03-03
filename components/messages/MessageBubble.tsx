'use client';

import React, { memo, useEffect, useState } from 'react';
import { Message as MessageType, Position } from '@/state/types';

interface MessageBubbleProps {
  message: MessageType;
  path: string;
  progress: number;
  speed: number;
  onComplete: () => void;
}

export const MessageBubble = memo(function MessageBubble({
  path,
  progress,
  speed,
  onComplete,
}: MessageBubbleProps) {
  const [currentProgress, setCurrentProgress] = useState(progress);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentProgress((prev) => {
        const newProgress = prev + speed * 0.01;
        if (newProgress >= 1) {
          onComplete();
          return 1;
        }
        return newProgress;
      });
    }, 16);

    return () => clearInterval(interval);
  }, [speed, onComplete]);

  // Get position along the path
  const getPositionOnPath = (pathString: string, t: number): Position => {
    // Parse the path and calculate position
    // For bezier curve: M x1 y1 C cx1 cy1, cx2 cy2, x2 y2
    const match = pathString.match(/M\s*([\d.]+)\s*([\d.]+)\s*C\s*([\d.]+)\s*([\d.]+)\s*,\s*([\d.]+)\s*([\d.]+)\s*,\s*([\d.]+)\s*([\d.]+)/);
    
    if (!match) return { x: 0, y: 0 };

    const x1 = parseFloat(match[1]);
    const y1 = parseFloat(match[2]);
    const cx1 = parseFloat(match[3]);
    const cy1 = parseFloat(match[4]);
    const cx2 = parseFloat(match[5]);
    const cy2 = parseFloat(match[6]);
    const x2 = parseFloat(match[7]);
    const y2 = parseFloat(match[8]);

    // Cubic bezier formula
    const mt = 1 - t;
    const x = mt * mt * mt * x1 + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t * t * t * x2;
    const y = mt * mt * mt * y1 + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t * t * t * y2;

    return { x, y };
  };

  const pos = getPositionOnPath(path, currentProgress);
  const angle = (currentProgress * 360) % 360;

  return (
    <g transform={`translate(${pos.x}, ${pos.y}) rotate(${angle})`}>
      {/* Message envelope */}
      <circle r="12" fill="#60a5fa" stroke="#fff" strokeWidth="2" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))">
        <animate
          attributeName="r"
          values="10;12;10"
          dur="0.5s"
          repeatCount="indefinite"
        />
      </circle>
      
      {/* Envelope icon */}
      <rect x="-6" y="-4" width="12" height="8" fill="#fff" rx="1" />
      <path d="M -6 -4 L 0 2 L 6 -4" fill="none" stroke="#60a5fa" strokeWidth="1.5" />
      
      {/* Glow effect */}
      <circle r="16" fill="none" stroke="#60a5fa" strokeWidth="1" opacity="0.5">
        <animate
          attributeName="r"
          values="12;18"
          dur="0.8s"
          repeatCount="indefinite"
        />
        <animate
          attributeName="opacity"
          values="0.5;0"
          dur="0.8s"
          repeatCount="indefinite"
        />
      </circle>
    </g>
  );
});
