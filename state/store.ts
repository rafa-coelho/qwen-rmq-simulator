import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { produce } from 'immer';
import {
  Node,
  Connection,
  Viewport,
  GridSettings,
  SimulationSettings,
  PropertiesPanelState,
  ContextMenuState,
  Toast,
  Message,
  QueueMessage,
  createDefaultNode,
  NodeType,
  Position,
  Binding,
} from './types';

interface SimulatorState {
  // Diagram
  nodes: Node[];
  connections: Connection[];
  
  // Viewport
  viewport: Viewport;
  grid: GridSettings;
  
  // Selection
  selectedIds: string[];
  
  // Simulation
  messages: Message[];
  simulationSettings: SimulationSettings;
  isSimulating: boolean;
  
  // History (for undo/redo)
  history: Array<{ nodes: Node[]; connections: Connection[] }>;
  historyIndex: number;
  canUndo: boolean;
  canRedo: boolean;
  
  // UI
  propertiesPanel: PropertiesPanelState;
  contextMenu: ContextMenuState;
  toasts: Toast[];
  
  // Actions - Nodes
  addNode: (type: NodeType, position: Position) => void;
  updateNode: (id: string, updates: Partial<Node>) => void;
  deleteNode: (id: string) => void;
  moveNode: (id: string, position: Position) => void;
  duplicateNode: (id: string) => void;
  
  // Actions - Connections
  addConnection: (fromId: string, toId: string, type: Connection['type']) => void;
  deleteConnection: (id: string) => void;
  
  // Actions - Viewport
  setViewport: (viewport: Partial<Viewport>) => void;
  setGrid: (grid: Partial<GridSettings>) => void;
  
  // Actions - Selection
  setSelectedIds: (ids: string[]) => void;
  toggleSelection: (id: string, multi: boolean) => void;
  clearSelection: () => void;
  
  // Actions - Messages
  sendMessage: (message: Message) => void;
  addMessageToQueue: (queueId: string, message: QueueMessage) => void;
  updateQueueMessage: (queueId: string, messageId: string, updates: Partial<QueueMessage>) => void;
  removeMessageFromQueue: (queueId: string, messageId: string) => void;
  clearQueue: (queueId: string) => void;
  ackMessage: (queueId: string, messageId: string) => void;
  nackMessage: (queueId: string, messageId: string, requeue: boolean) => void;
  
  // Actions - History
  saveHistory: () => void;
  undo: () => void;
  redo: () => void;
  
  // Actions - UI
  setPropertiesPanel: (panel: Partial<PropertiesPanelState>) => void;
  setContextMenu: (menu: Partial<ContextMenuState>) => void;
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
  
  // Actions - Simulation
  setSimulationSettings: (settings: Partial<SimulationSettings>) => void;
  setIsSimulating: (isSimulating: boolean) => void;
  
  // Actions - Bulk
  loadDiagram: (nodes: Node[], connections: Connection[]) => void;
  clearCanvas: () => void;
}

const MAX_HISTORY = 50;

export const useSimulatorStore = create<SimulatorState>()(
  persist(
    (set, get) => ({
      // Initial state
      nodes: [],
      connections: [],
      viewport: { x: 0, y: 0, zoom: 1 },
      grid: { enabled: true, snap: true, size: 20 },
      selectedIds: [],
      messages: [],
      simulationSettings: { speed: 2, autoAck: true },
      isSimulating: false,
      history: [],
      historyIndex: -1,
      canUndo: false,
      canRedo: false,
      propertiesPanel: { open: false, tab: 'properties' },
      contextMenu: { open: false, x: 0, y: 0 },
      toasts: [],
      
      // History management
      saveHistory: () => {
        const { nodes, connections, history, historyIndex } = get();
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push({ nodes: JSON.parse(JSON.stringify(nodes)), connections: JSON.parse(JSON.stringify(connections)) });
        
        if (newHistory.length > MAX_HISTORY) {
          newHistory.shift();
        }
        
        set({
          history: newHistory,
          historyIndex: newHistory.length - 1,
          canUndo: newHistory.length > 1,
          canRedo: false,
        });
      },
      
      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex <= 0) return;
        
        const prevState = history[historyIndex - 1];
        set({
          nodes: JSON.parse(JSON.stringify(prevState.nodes)),
          connections: JSON.parse(JSON.stringify(prevState.connections)),
          historyIndex: historyIndex - 1,
          canUndo: historyIndex - 1 > 0,
          canRedo: true,
        });
      },
      
      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex >= history.length - 1) return;
        
        const nextState = history[historyIndex + 1];
        set({
          nodes: JSON.parse(JSON.stringify(nextState.nodes)),
          connections: JSON.parse(JSON.stringify(nextState.connections)),
          historyIndex: historyIndex + 1,
          canUndo: true,
          canRedo: historyIndex + 1 < history.length - 1,
        });
      },
      
      // Node actions
      addNode: (type, position) => {
        get().saveHistory();
        
        const { grid } = get();
        let finalPosition = { ...position };
        
        if (grid.snap) {
          finalPosition.x = Math.round(position.x / grid.size) * grid.size;
          finalPosition.y = Math.round(position.y / grid.size) * grid.size;
        }
        
        const newNode = createDefaultNode(type, finalPosition);
        
        set((state) => ({
          nodes: [...state.nodes, newNode],
        }));
        
        get().addToast(`Node added: ${type}`, 'success');
      },
      
      updateNode: (id, updates) => {
        get().saveHistory();

        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === id ? { ...node, ...updates } as Node : node
          ),
        }));
      },
      
      deleteNode: (id) => {
        get().saveHistory();
        
        set((state) => ({
          nodes: state.nodes.filter((node) => node.id !== id),
          connections: state.connections.filter(
            (conn) => conn.fromId !== id && conn.toId !== id
          ),
          selectedIds: state.selectedIds.filter((sid) => sid !== id),
        }));
        
        get().addToast('Node deleted', 'info');
      },
      
      moveNode: (id, position) => {
        const { grid } = get();
        let finalPosition = { ...position };
        
        if (grid.snap) {
          finalPosition.x = Math.round(position.x / grid.size) * grid.size;
          finalPosition.y = Math.round(position.y / grid.size) * grid.size;
        }
        
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.id === id ? { ...node, position: finalPosition } : node
          ),
        }));
      },
      
      duplicateNode: (id) => {
        const { nodes } = get();
        const nodeToDuplicate = nodes.find((n) => n.id === id);
        if (!nodeToDuplicate) return;
        
        get().saveHistory();
        
        const newNode = {
          ...JSON.parse(JSON.stringify(nodeToDuplicate)),
          id: `${nodeToDuplicate.type}-${Date.now()}`,
          name: `${nodeToDuplicate.name} (copy)`,
          position: {
            x: nodeToDuplicate.position.x + 50,
            y: nodeToDuplicate.position.y + 50,
          },
        } as Node;
        
        set((state) => ({
          nodes: [...state.nodes, newNode],
        }));
        
        get().addToast('Node duplicated', 'success');
      },
      
      // Connection actions
      addConnection: (fromId, toId, type) => {
        get().saveHistory();
        
        // Check if connection already exists
        const { connections } = get();
        const exists = connections.some(
          (conn) => conn.fromId === fromId && conn.toId === toId
        );
        
        if (exists) {
          get().addToast('Connection already exists', 'error');
          return;
        }
        
        const newConnection: Connection = {
          id: `conn-${Date.now()}`,
          fromId,
          toId,
          type,
        };
        
        set((state) => ({
          connections: [...state.connections, newConnection],
        }));
        
        // Update node connections
        const { nodes } = get();
        const fromNode = nodes.find((n) => n.id === fromId);
        const toNode = nodes.find((n) => n.id === toId);
        
        if (fromNode?.type === 'producer' && toNode?.type === 'exchange') {
          get().updateNode(fromId, { connectedExchangeId: toId });
        } else if (fromNode?.type === 'exchange' && toNode?.type === 'queue') {
          get().updateNode(fromId, {
            connectedQueueIds: [...(fromNode as any).connectedQueueIds, toId],
          });
        } else if (fromNode?.type === 'queue' && toNode?.type === 'consumer') {
          get().updateNode(toNode.id, { connectedQueueId: fromId });
        }
        
        get().addToast('Connection created', 'success');
      },
      
      deleteConnection: (id) => {
        get().saveHistory();
        
        const { connections } = get();
        const conn = connections.find((c) => c.id === id);
        
        if (conn) {
          // Clean up node references
          const { nodes } = get();
          const fromNode = nodes.find((n) => n.id === conn.fromId);
          const toNode = nodes.find((n) => n.id === conn.toId);
          
          if (fromNode?.type === 'producer') {
            get().updateNode(fromNode.id, { connectedExchangeId: undefined });
          } else if (fromNode?.type === 'exchange') {
            get().updateNode(fromNode.id, {
              connectedQueueIds: (fromNode as any).connectedQueueIds.filter(
                (qid: string) => qid !== conn.toId
              ),
            });
          } else if (toNode?.type === 'consumer') {
            get().updateNode(toNode.id, { connectedQueueId: undefined });
          }
        }
        
        set((state) => ({
          connections: state.connections.filter((c) => c.id !== id),
        }));
        
        get().addToast('Connection deleted', 'info');
      },
      
      // Viewport actions
      setViewport: (viewport) => {
        set((state) => ({
          viewport: { ...state.viewport, ...viewport },
        }));
      },
      
      setGrid: (grid) => {
        set((state) => ({
          grid: { ...state.grid, ...grid },
        }));
      },
      
      // Selection actions
      setSelectedIds: (ids) => {
        set({ selectedIds: ids });
      },
      
      toggleSelection: (id, multi) => {
        set((state) => {
          if (multi) {
            return {
              selectedIds: state.selectedIds.includes(id)
                ? state.selectedIds.filter((sid) => sid !== id)
                : [...state.selectedIds, id],
            };
          }
          return { selectedIds: [id] };
        });
      },
      
      clearSelection: () => {
        set({ selectedIds: [] });
      },
      
      // Message actions
      sendMessage: (message) => {
        set((state) => ({
          messages: [...state.messages, message],
        }));
      },
      
      addMessageToQueue: (queueId, message) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.type === 'queue' && node.id === queueId
              ? { ...node, messages: [...node.messages, message] }
              : node
          ),
        }));
      },
      
      updateQueueMessage: (queueId, messageId, updates) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.type === 'queue' && node.id === queueId
              ? {
                  ...node,
                  messages: node.messages.map((msg) =>
                    msg.id === messageId ? { ...msg, ...updates } : msg
                  ),
                }
              : node
          ),
        }));
      },
      
      removeMessageFromQueue: (queueId, messageId) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.type === 'queue' && node.id === queueId
              ? {
                  ...node,
                  messages: node.messages.filter((msg) => msg.id !== messageId),
                }
              : node
          ),
        }));
      },
      
      clearQueue: (queueId) => {
        set((state) => ({
          nodes: state.nodes.map((node) =>
            node.type === 'queue' && node.id === queueId
              ? { ...node, messages: [] }
              : node
          ),
        }));
        
        get().addToast('Queue cleared', 'info');
      },
      
      ackMessage: (queueId, messageId) => {
        get().updateQueueMessage(queueId, messageId, { status: 'acked' });
        get().removeMessageFromQueue(queueId, messageId);
        get().addToast('Message acknowledged', 'success');
      },
      
      nackMessage: (queueId, messageId, requeue) => {
        const { nodes } = get();
        const queue = nodes.find((n) => n.type === 'queue' && n.id === queueId) as any;
        const message = queue?.messages.find((m: any) => m.id === messageId);
        
        if (message && requeue) {
          get().updateQueueMessage(queueId, messageId, {
            status: 'pending',
            retryCount: (message as any).retryCount + 1,
          });
        } else if (message) {
          get().updateQueueMessage(queueId, messageId, { status: 'nacked' });
          get().removeMessageFromQueue(queueId, messageId);
          
          // Send to DLQ if configured
          if (queue?.deadLetterExchangeId) {
            // TODO: Implement DLQ logic
          }
        }
        
        get().addToast(requeue ? 'Message requeued' : 'Message nacked', 'info');
      },
      
      // UI actions
      setPropertiesPanel: (panel) => {
        set((state) => ({
          propertiesPanel: { ...state.propertiesPanel, ...panel },
        }));
      },
      
      setContextMenu: (menu) => {
        set((state) => ({
          contextMenu: { ...state.contextMenu, ...menu },
        }));
      },
      
      addToast: (message, type = 'info') => {
        const id = `toast-${Date.now()}`;
        set((state) => ({
          toasts: [...state.toasts, { id, message, type }],
        }));
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
          get().removeToast(id);
        }, 3000);
      },
      
      removeToast: (id) => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      },
      
      // Simulation actions
      setSimulationSettings: (settings) => {
        set((state) => ({
          simulationSettings: { ...state.simulationSettings, ...settings },
        }));
      },
      
      setIsSimulating: (isSimulating) => {
        set({ isSimulating });
      },
      
      // Bulk actions
      loadDiagram: (nodes, connections) => {
        get().saveHistory();
        set({ nodes, connections });
        get().addToast('Diagram loaded', 'success');
      },
      
      clearCanvas: () => {
        get().saveHistory();
        set({
          nodes: [],
          connections: [],
          selectedIds: [],
          messages: [],
        });
        get().addToast('Canvas cleared', 'info');
      },
    }),
    {
      name: 'rabbitmq-simulator',
      partialize: (state) => ({
        nodes: state.nodes,
        connections: state.connections,
        viewport: state.viewport,
        grid: state.grid,
        simulationSettings: state.simulationSettings,
      }),
    }
  )
);
