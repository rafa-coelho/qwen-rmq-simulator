'use client';

import React, { memo } from 'react';
import { QueueNode as QueueNodeType } from '@/state/types';

interface QueueNodeProps {
  node: QueueNodeType;
  isSelected: boolean;
  onInputConnect: (e: React.MouseEvent) => void;
  onOutputConnect: (e: React.MouseEvent) => void;
}

export const QueueNode = memo(function QueueNode({
  node,
  isSelected,
  onInputConnect,
  onOutputConnect,
}: QueueNodeProps) {
  const messageCount = node.messages.length;
  const pendingCount = node.messages.filter(m => m.status === 'pending').length;

  return (
    <>
      {/* Main body - cylinder-like shape */}
      <rect
        x="0"
        y="0"
        width={node.width}
        height={node.height}
        rx="8"
        fill="url(#queueGradient)"
        stroke={isSelected ? '#22d3ee' : '#0891b2'}
        strokeWidth="2"
        filter="drop-shadow(0 4px 6px rgba(6, 182, 212, 0.3))"
      />

      {/* Top ellipse effect */}
      <ellipse
        cx={node.width / 2}
        cy="12"
        rx={node.width / 2 - 4}
        ry="8"
        fill="rgba(255,255,255,0.2)"
      />

      {/* Icon */}
      <g transform="translate(16, 28)">
        <rect x="0" y="0" width="24" height="20" rx="3" fill="none" stroke="#fff" strokeWidth="2" />
        <line x1="4" y1="8" x2="20" y2="8" stroke="#fff" strokeWidth="1.5" />
        <line x1="4" y1="14" x2="20" y2="14" stroke="#fff" strokeWidth="1.5" />
      </g>

      {/* Message count badge */}
      {messageCount > 0 && (
        <g transform={`translate(${node.width - 28}, 8)`}>
          <circle r="14" fill="#ef4444" stroke="#fff" strokeWidth="2" />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#fff"
            fontSize="11"
            fontWeight="bold"
          >
            {messageCount > 99 ? '99+' : messageCount}
          </text>
        </g>
      )}

      {/* Label */}
      <text
        x={node.width / 2}
        y={node.height - 20}
        textAnchor="middle"
        fill="#fff"
        fontSize="12"
        fontWeight="600"
      >
        {node.name}
      </text>

      {/* Pending count */}
      {pendingCount > 0 && (
        <text
          x={node.width / 2}
          y={node.height - 6}
          textAnchor="middle"
          fill="#fbbf24"
          fontSize="9"
        >
          {pendingCount} pending
        </text>
      )}

      {/* Input port (left) */}
      <g
        transform={`translate(0, ${node.height / 2})`}
        onClick={onInputConnect}
        className="cursor-crosshair group"
      >
        <circle
          r="8"
          fill="#0891b2"
          stroke="#fff"
          strokeWidth="2"
          className="group-hover:scale-125 transition-transform"
        />
        <circle r="3" fill="#fff" />
      </g>

      {/* Output port (right) */}
      <g
        transform={`translate(${node.width}, ${node.height / 2})`}
        onClick={onOutputConnect}
        className="cursor-crosshair group"
      >
        <circle
          r="8"
          fill="#0891b2"
          stroke="#fff"
          strokeWidth="2"
          className="group-hover:scale-125 transition-transform"
        />
        <circle r="3" fill="#fff" />
      </g>
    </>
  );
});
