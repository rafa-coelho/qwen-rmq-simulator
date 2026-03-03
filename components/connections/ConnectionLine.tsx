'use client';

import React, { memo } from 'react';
import { Connection, Node } from '@/state/types';
import { calculateConnectionPath, getOutputPortPosition, getInputPortPosition } from '@/lib/canvas/geometry';

interface ConnectionLineProps {
  connection: Connection;
  nodes: Node[];
  isSelected?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}

export const ConnectionLine = memo(function ConnectionLine({
  connection,
  nodes,
  isSelected = false,
  onClick,
}: ConnectionLineProps) {
  const fromNode = nodes.find((n) => n.id === connection.fromId);
  const toNode = nodes.find((n) => n.id === connection.toId);

  if (!fromNode || !toNode) {
    return null;
  }

  const path = calculateConnectionPath(fromNode, toNode);
  const fromPos = getOutputPortPosition(fromNode);
  const toPos = getInputPortPosition(toNode);

  // Calculate angle for arrow
  const angle = Math.atan2(toPos.y - fromPos.y, toPos.x - fromPos.x);
  const arrowSize = 8;
  const arrowPoint = {
    x: toPos.x - Math.cos(angle) * 10,
    y: toPos.y - Math.sin(angle) * 10,
  };

  // Color based on connection type
  const getColor = () => {
    switch (connection.type) {
      case 'producer-exchange':
        return '#a78bfa'; // producer color
      case 'exchange-queue':
        return '#fbbf24'; // exchange color
      case 'queue-consumer':
        return '#22d3ee'; // queue color
      default:
        return '#9ca3af';
    }
  };

  const color = getColor();

  return (
    <g onClick={onClick} className="cursor-pointer group">
      {/* Invisible wider path for easier clicking */}
      <path
        d={path}
        fill="none"
        stroke="transparent"
        strokeWidth="20"
        className="pointer-events-auto"
      />
      
      {/* Visible path */}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={isSelected ? 3 : 2}
        strokeLinecap="round"
        className="transition-all duration-200"
        style={{
          strokeDasharray: isSelected ? 'none' : '5,5',
          animation: isSelected ? 'none' : 'dashAnimation 20s linear infinite',
        }}
      />

      {/* Arrow head */}
      <polygon
        points={`
          ${arrowPoint.x},${arrowPoint.y}
          ${arrowPoint.x - arrowSize * Math.cos(angle - Math.PI / 6)},${arrowPoint.y - arrowSize * Math.sin(angle - Math.PI / 6)}
          ${arrowPoint.x - arrowSize * Math.cos(angle + Math.PI / 6)},${arrowPoint.y - arrowSize * Math.sin(angle + Math.PI / 6)}
        `}
        fill={color}
      />

      {/* Hover effect */}
      <circle
        cx={(fromPos.x + toPos.x) / 2}
        cy={(fromPos.y + toPos.y) / 2}
        r="6"
        fill={color}
        opacity="0"
        className="group-hover:opacity-100 transition-opacity"
      />
    </g>
  );
});
