'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { useSimulatorStore } from '@/state/store';
import { usePanZoom } from '@/lib/canvas/usePanZoom';
import { screenToWorld } from '@/lib/canvas/geometry';
import { Grid } from '@/components/canvas/Grid';
import { NodeWrapper } from '@/components/nodes/NodeWrapper';
import { ConnectionLine } from '@/components/connections/ConnectionLine';
import { MessageBubble } from '@/components/messages/MessageBubble';
import { Toolbar } from '@/components/panels/Toolbar';
import { PropertiesPanel } from '@/components/panels/PropertiesPanel';
import { TemplatesModal } from '@/components/modals/TemplatesModal';
import { SendMessageModal } from '@/components/modals/SendMessageModal';
import { getTemplate } from '@/templates';
import { Node, Connection, Message, Binding } from '@/state/types';

export function Canvas() {
  const t = useTranslations();
  const canvasRef = useRef<SVGSVGElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 1920, height: 1080 });
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [connectionStart, setConnectionStart] = useState<{ nodeId: string; portType: 'input' | 'output' } | null>(null);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);

  const {
    nodes,
    connections,
    viewport,
    grid,
    selectedIds,
    propertiesPanel,
    messages,
    simulationSettings,
  } = useSimulatorStore();

  const {
    addNode,
    updateNode,
    deleteNode,
    moveNode,
    duplicateNode,
    addConnection,
    deleteConnection,
    setViewport,
    setGrid,
    toggleSelection,
    clearSelection,
    setPropertiesPanel,
    sendMessage,
    loadDiagram,
    clearCanvas,
    saveHistory,
    undo,
    redo,
  } = useSimulatorStore();

  const { viewport: panZoomViewport, handlers, setZoom, resetViewport } = usePanZoom({
    initialZoom: viewport.zoom,
    onViewportChange: (vp) => {
      setViewport(vp);
    },
  });

  // Update container size
  useEffect(() => {
    const updateSize = () => {
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Sync zoom with store
  useEffect(() => {
    setZoom(viewport.zoom);
  }, [viewport.zoom, setZoom]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Undo: Ctrl/Cmd + Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }

      // Redo: Ctrl/Cmd + Shift + Z
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        redo();
        return;
      }

      // Delete
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        selectedIds.forEach((id) => deleteNode(id));
        return;
      }

      // Duplicate: Ctrl/Cmd + D
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        if (selectedIds.length === 1) {
          duplicateNode(selectedIds[0]);
        }
        return;
      }

      // Reset zoom: Ctrl/Cmd + 0
      if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        resetViewport();
        return;
      }

      // Escape: deselect
      if (e.key === 'Escape') {
        clearSelection();
        setConnectionStart(null);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, deleteNode, duplicateNode, clearSelection, undo, redo, resetViewport]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === canvasRef.current) {
        clearSelection();
      }
    },
    [clearSelection]
  );

  const handleNodeDragStart = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      if (e.button !== 0) return; // Only left click
      e.stopPropagation();
      setDraggingNode(nodeId);
    },
    []
  );

  const handleNodeDrag = useCallback(
    (e: React.MouseEvent) => {
      if (!draggingNode) return;

      const worldPos = screenToWorld(
        { x: e.clientX, y: e.clientY },
        viewport
      );

      moveNode(draggingNode, worldPos);
    },
    [draggingNode, viewport, moveNode]
  );

  const handleNodeDragEnd = useCallback(() => {
    if (draggingNode) {
      saveHistory();
    }
    setDraggingNode(null);
  }, [draggingNode, saveHistory]);

  const handleConnectionStart = useCallback((nodeId: string, portType: 'input' | 'output') => {
    setConnectionStart({ nodeId, portType });
  }, []);

  const handleConnectionEnd = useCallback(
    (nodeId: string) => {
      if (!connectionStart) return;

      const fromNode = nodes.find((n) => n.id === connectionStart.nodeId);
      const toNode = nodes.find((n) => n.id === nodeId);

      if (!fromNode || !toNode || fromNode.id === toNode.id) return;

      // Determine connection type
      let connType: Connection['type'] | null = null;

      if (fromNode.type === 'producer' && toNode.type === 'exchange') {
        connType = 'producer-exchange';
      } else if (fromNode.type === 'exchange' && toNode.type === 'queue') {
        connType = 'exchange-queue';
      } else if (fromNode.type === 'queue' && toNode.type === 'consumer') {
        connType = 'queue-consumer';
      }

      if (connType) {
        addConnection(connectionStart.nodeId, nodeId, connType);
      }

      setConnectionStart(null);
    },
    [connectionStart, nodes, addConnection]
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      e.preventDefault();
      // Could open context menu here
      toggleSelection(nodeId, e.shiftKey);
      setPropertiesPanel({ open: true, nodeId });
    },
    [toggleSelection, setPropertiesPanel]
  );

  const handleSelectTemplate = useCallback(
    (template: any) => {
      const fullTemplate = getTemplate(template.id);
      if (fullTemplate) {
        clearCanvas();
        setTimeout(() => {
          loadDiagram(fullTemplate.nodes, fullTemplate.connections);
        }, 100);
      }
    },
    [clearCanvas, loadDiagram]
  );

  const handleSendMessage = useCallback(
    (payload: string, routingKey: string, headers: Record<string, string>) => {
      const message: Message = {
        id: `msg-${Date.now()}`,
        payload,
        routingKey,
        headers,
        timestamp: Date.now(),
        producerId: '', // Would be set from modal
      };
      sendMessage(message);
      // TODO: Implement message routing simulation
    },
    [sendMessage]
  );

  const producers = nodes.filter((n) => n.type === 'producer');

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-900">
      {/* SVG Gradients definitions */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="producerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="exchangeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="queueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>
          <linearGradient id="consumerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#db2777" />
          </linearGradient>
        </defs>
      </svg>

      {/* Toolbar */}
      <Toolbar
        onAddNode={(type) => addNode(type, { x: 100 + Math.random() * 100, y: 200 + Math.random() * 100 })}
        onOpenTemplates={() => setIsTemplatesOpen(true)}
        onGridToggle={() => setGrid({ enabled: !grid.enabled })}
        onSnapToggle={() => setGrid({ snap: !grid.snap })}
        onZoomIn={() => setZoom(viewport.zoom * 1.2)}
        onZoomOut={() => setZoom(viewport.zoom / 1.2)}
        onResetView={resetViewport}
        onClearCanvas={clearCanvas}
        gridEnabled={grid.enabled}
        snapEnabled={grid.snap}
        zoom={viewport.zoom}
      />

      {/* Main Canvas */}
      <svg
        ref={canvasRef}
        className="w-full h-full cursor-default"
        {...handlers}
        onClick={handleCanvasClick}
        onMouseMove={handleNodeDrag}
        onMouseUp={handleNodeDragEnd}
        onMouseLeave={handleNodeDragEnd}
      >
        {/* Grid */}
        {grid.enabled && (
          <Grid
            gridSize={grid.size}
            viewport={viewport}
            width={containerSize.width}
            height={containerSize.height}
          />
        )}

        {/* Connections */}
        <g className="connections">
          {connections.map((conn) => (
            <ConnectionLine
              key={conn.id}
              connection={conn}
              nodes={nodes}
              isSelected={selectedIds.includes(conn.id)}
              onClick={(e) => {
                e.stopPropagation();
                toggleSelection(conn.id, e.shiftKey);
              }}
            />
          ))}
        </g>

        {/* Nodes */}
        <g className="nodes">
          {nodes.map((node) => (
            <NodeWrapper
              key={node.id}
              node={node}
              isSelected={selectedIds.includes(node.id)}
              onSelect={toggleSelection}
              onDragStart={handleNodeDragStart}
              onConnectionStart={handleConnectionStart}
              onConnectionEnd={handleConnectionEnd}
              onContextMenu={handleContextMenu}
              zoom={viewport.zoom}
            />
          ))}
        </g>

        {/* Connection in progress */}
        {connectionStart && (
          <line
            x1={
              nodes.find((n) => n.id === connectionStart.nodeId)?.position.x || 0
            }
            y1={
              nodes.find((n) => n.id === connectionStart.nodeId)?.position.y || 0
            }
            x2={0}
            y2={0}
            stroke="#60a5fa"
            strokeWidth="2"
            strokeDasharray="5,5"
            className="pointer-events-none"
          />
        )}
      </svg>

      {/* Properties Panel */}
      <PropertiesPanel
        node={nodes.find((n) => n.id === propertiesPanel.nodeId) || null}
        isOpen={propertiesPanel.open}
        onClose={() => setPropertiesPanel({ open: false })}
        onUpdate={updateNode}
        onAddBinding={(nodeId, binding) => {
          const node = nodes.find((n) => n.id === nodeId);
          if (node && node.type === 'exchange') {
            updateNode(nodeId, {
              bindings: [...(node as any).bindings, binding],
            } as any);
          }
        }}
        onRemoveBinding={(nodeId, bindingId) => {
          const node = nodes.find((n) => n.id === nodeId);
          if (node && node.type === 'exchange') {
            updateNode(nodeId, {
              bindings: (node as any).bindings.filter((b: Binding) => b.id !== bindingId),
            } as any);
          }
        }}
        onUpdateBinding={() => {}}
      />

      {/* Templates Modal */}
      <TemplatesModal
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
        onSelectTemplate={handleSelectTemplate}
      />

      {/* Send Message Modal */}
      <SendMessageModal
        isOpen={isSendModalOpen}
        onClose={() => setIsSendModalOpen(false)}
        onSend={handleSendMessage}
        producers={producers}
      />

      {/* Toast notifications */}
      <div className="absolute bottom-4 right-4 z-50 space-y-2">
        {/* Toasts would be rendered here from store */}
      </div>

      {/* Help tooltip */}
      <div className="absolute bottom-4 left-4 z-10 bg-gray-800/90 backdrop-blur-sm rounded-lg px-4 py-3 border border-gray-700">
        <h4 className="text-xs text-gray-400 font-semibold mb-2">{t('shortcuts.title')}</h4>
        <ul className="text-xs text-gray-300 space-y-1">
          <li>{t('shortcuts.spaceDrag')}</li>
          <li>{t('shortcuts.delete')}</li>
          <li>{t('shortcuts.ctrlD')}</li>
          <li>{t('shortcuts.ctrlZ')}</li>
          <li>{t('shortcuts.ctrlShiftZ')}</li>
          <li>{t('shortcuts.ctrl0')}</li>
        </ul>
      </div>
    </div>
  );
}
