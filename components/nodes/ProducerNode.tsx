'use client';

import React, { memo } from 'react';
import { ProducerNode as ProducerNodeType } from '@/state/types';

interface ProducerNodeProps {
  node: ProducerNodeType;
  isSelected: boolean;
  onOutputConnect: (e: React.MouseEvent) => void;
}

export const ProducerNode = memo(function ProducerNode({
  node,
  isSelected,
  onOutputConnect,
}: ProducerNodeProps) {
  return (
    <>
      {/* Main body */}
      <rect
        x="0"
        y="0"
        width={node.width}
        height={node.height}
        rx="12"
        fill="url(#producerGradient)"
        stroke={isSelected ? '#a78bfa' : '#7c3aed'}
        strokeWidth="2"
        filter="drop-shadow(0 4px 6px rgba(139, 92, 246, 0.3))"
      />

      {/* Icon */}
      <g transform="translate(20, 20)">
        <circle cx="12" cy="12" r="10" fill="none" stroke="#fff" strokeWidth="2" />
        <path
          d="M 8 12 L 12 8 L 16 12 L 12 16 Z"
          fill="#fff"
          transform="translate(2, 0)"
        />
      </g>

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

      {/* Output port */}
      <g
        transform={`translate(${node.width}, ${node.height / 2})`}
        onClick={onOutputConnect}
        className="cursor-crosshair group"
      >
        <circle
          r="8"
          fill="#7c3aed"
          stroke="#fff"
          strokeWidth="2"
          className="group-hover:scale-125 transition-transform"
        />
        <circle r="3" fill="#fff" />
      </g>
    </>
  );
});
