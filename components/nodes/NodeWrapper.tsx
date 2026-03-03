'use client';

import React, { memo, useCallback } from 'react';
import { Node as NodeType } from '@/state/types';
import { ProducerNode } from './ProducerNode';
import { ExchangeNode } from './ExchangeNode';
import { QueueNode } from './QueueNode';
import { ConsumerNode } from './ConsumerNode';

interface NodeWrapperProps {
  node: NodeType;
  isSelected: boolean;
  onSelect: (id: string, multi: boolean) => void;
  onDragStart: (e: React.MouseEvent, id: string) => void;
  onConnectionStart: (nodeId: string, portType: 'input' | 'output') => void;
  onConnectionEnd: (nodeId: string) => void;
  onContextMenu: (e: React.MouseEvent, nodeId: string) => void;
  zoom: number;
}

export const NodeWrapper = memo(function NodeWrapper({
  node,
  isSelected,
  onSelect,
  onDragStart,
  onConnectionStart,
  onConnectionEnd,
  onContextMenu,
  zoom,
}: NodeWrapperProps) {
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelect(node.id, e.shiftKey);
    },
    [node.id, onSelect]
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      onContextMenu(e, node.id);
    },
    [node.id, onContextMenu]
  );

  const renderNode = () => {
    switch (node.type) {
      case 'producer':
        return (
          <ProducerNode
            node={node}
            isSelected={isSelected}
            onOutputConnect={(e) => {
              e.stopPropagation();
              onConnectionStart(node.id, 'output');
            }}
          />
        );
      case 'exchange':
        return (
          <ExchangeNode
            node={node}
            isSelected={isSelected}
            onOutputConnect={(e) => {
              e.stopPropagation();
              onConnectionStart(node.id, 'output');
            }}
          />
        );
      case 'queue':
        return (
          <QueueNode
            node={node}
            isSelected={isSelected}
            onInputConnect={(e) => {
              e.stopPropagation();
              onConnectionEnd(node.id);
            }}
            onOutputConnect={(e) => {
              e.stopPropagation();
              onConnectionStart(node.id, 'output');
            }}
          />
        );
      case 'consumer':
        return (
          <ConsumerNode
            node={node}
            isSelected={isSelected}
            onInputConnect={(e) => {
              e.stopPropagation();
              onConnectionEnd(node.id);
            }}
          />
        );
    }
  };

  return (
    <g
      transform={`translate(${node.position.x}, ${node.position.y})`}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onMouseDown={(e) => onDragStart(e, node.id)}
      className="cursor-move"
    >
      {/* Selection highlight */}
      {isSelected && (
        <rect
          x={-2}
          y={-2}
          width={node.width + 4}
          height={node.height + 4}
          rx="8"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="2"
          strokeDasharray="5,5"
          className="animate-pulse"
        />
      )}
      
      {renderNode()}
    </g>
  );
});
