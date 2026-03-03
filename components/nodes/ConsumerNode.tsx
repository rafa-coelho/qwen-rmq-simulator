'use client';

import React, { memo } from 'react';
import { ConsumerNode as ConsumerNodeType } from '@/state/types';

interface ConsumerNodeProps {
  node: ConsumerNodeType;
  isSelected: boolean;
  onInputConnect: (e: React.MouseEvent) => void;
}

export const ConsumerNode = memo(function ConsumerNode({
  node,
  isSelected,
  onInputConnect,
}: ConsumerNodeProps) {
  const pendingCount = node.pendingMessages.length;

  return (
    <>
      {/* Main body */}
      <rect
        x="0"
        y="0"
        width={node.width}
        height={node.height}
        rx="12"
        fill="url(#consumerGradient)"
        stroke={isSelected ? '#f472b6' : '#db2777'}
        strokeWidth="2"
        filter="drop-shadow(0 4px 6px rgba(236, 72, 153, 0.3))"
      />

      {/* Icon */}
      <g transform="translate(20, 18)">
        {/* Computer/monitor shape */}
        <rect x="0" y="0" width="28" height="20" rx="2" fill="none" stroke="#fff" strokeWidth="2" />
        <rect x="4" y="4" width="20" height="12" fill="rgba(255,255,255,0.2)" />
        {/* Stand */}
        <path d="M 10 20 L 14 26 L 18 20" fill="none" stroke="#fff" strokeWidth="2" />
        <line x1="8" y1="26" x2="20" y2="26" stroke="#fff" strokeWidth="2" />
      </g>

      {/* Auto ACK indicator */}
      {node.autoAck && (
        <g transform={`translate(${node.width - 18}, 12)`}>
          <circle r="8" fill="#22c55e" opacity="0.8" />
          <text x="0" y="4" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">
            A
          </text>
        </g>
      )}

      {/* Pending badge */}
      {pendingCount > 0 && (
        <g transform={`translate(${node.width - 18}, 28)`}>
          <circle r="10" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill="#fff"
            fontSize="9"
            fontWeight="bold"
          >
            {pendingCount}
          </text>
        </g>
      )}

      {/* Label */}
      <text
        x={node.width / 2}
        y={node.height - 15}
        textAnchor="middle"
        fill="#fff"
        fontSize="12"
        fontWeight="600"
      >
        {node.name}
      </text>

      {/* Prefetch info */}
      <text
        x={node.width / 2}
        y={node.height - 4}
        textAnchor="middle"
        fill="#f472b6"
        fontSize="9"
      >
        Prefetch: {node.prefetchCount}
      </text>

      {/* Input port */}
      <g
        transform={`translate(0, ${node.height / 2})`}
        onClick={onInputConnect}
        className="cursor-crosshair group"
      >
        <circle
          r="8"
          fill="#db2777"
          stroke="#fff"
          strokeWidth="2"
          className="group-hover:scale-125 transition-transform"
        />
        <circle r="3" fill="#fff" />
      </g>
    </>
  );
});
