'use client';

import React, { memo } from 'react';
import { ExchangeNode as ExchangeNodeType } from '@/state/types';

interface ExchangeNodeProps {
  node: ExchangeNodeType;
  isSelected: boolean;
  onOutputConnect: (e: React.MouseEvent) => void;
}

const exchangeIcons: Record<string, JSX.Element> = {
  direct: (
    <path d="M 10 8 L 18 16 L 10 24 L 8 22 L 14 16 L 8 10 Z" fill="#fff" />
  ),
  fanout: (
    <>
      <path d="M 8 12 Q 14 6 20 12" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M 8 18 Q 14 24 20 18" fill="none" stroke="#fff" strokeWidth="2" />
      <line x1="8" y1="12" x2="8" y2="18" stroke="#fff" strokeWidth="2" />
      <line x1="20" y1="12" x2="20" y2="18" stroke="#fff" strokeWidth="2" />
    </>
  ),
  topic: (
    <>
      <circle cx="14" cy="14" r="8" fill="none" stroke="#fff" strokeWidth="2" />
      <text x="14" y="18" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">#</text>
    </>
  ),
  headers: (
    <>
      <rect x="6" y="6" width="16" height="16" rx="2" fill="none" stroke="#fff" strokeWidth="2" />
      <line x1="10" y1="10" x2="18" y2="10" stroke="#fff" strokeWidth="1.5" />
      <line x1="10" y1="14" x2="18" y2="14" stroke="#fff" strokeWidth="1.5" />
      <line x1="10" y1="18" x2="16" y2="18" stroke="#fff" strokeWidth="1.5" />
    </>
  ),
};

export const ExchangeNode = memo(function ExchangeNode({
  node,
  isSelected,
  onOutputConnect,
}: ExchangeNodeProps) {
  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      direct: 'Direct',
      fanout: 'Fanout',
      topic: 'Topic',
      headers: 'Headers',
    };
    return labels[type] || type;
  };

  return (
    <>
      {/* Main body - hexagon-like shape */}
      <rect
        x="0"
        y="0"
        width={node.width}
        height={node.height}
        rx="8"
        fill="url(#exchangeGradient)"
        stroke={isSelected ? '#fbbf24' : '#d97706'}
        strokeWidth="2"
        filter="drop-shadow(0 4px 6px rgba(245, 158, 11, 0.3))"
      />

      {/* Type indicator */}
      <rect
        x="8"
        y="8"
        width="32"
        height="20"
        rx="4"
        fill="rgba(0,0,0,0.3)"
      />

      {/* Icon */}
      <g transform="translate(14, 36)">
        {exchangeIcons[node.exchangeType] || exchangeIcons.direct}
      </g>

      {/* Label */}
      <text
        x={node.width / 2}
        y={node.height - 25}
        textAnchor="middle"
        fill="#fff"
        fontSize="11"
        fontWeight="600"
      >
        {node.name}
      </text>

      {/* Type label */}
      <text
        x={node.width / 2}
        y={node.height - 10}
        textAnchor="middle"
        fill="#fbbf24"
        fontSize="9"
      >
        {getTypeLabel(node.exchangeType)}
      </text>

      {/* Output port (bottom) */}
      <g
        transform={`translate(${node.width / 2}, ${node.height})`}
        onClick={onOutputConnect}
        className="cursor-crosshair group"
      >
        <circle
          r="8"
          fill="#d97706"
          stroke="#fff"
          strokeWidth="2"
          className="group-hover:scale-125 transition-transform"
        />
        <circle r="3" fill="#fff" />
      </g>
    </>
  );
});
