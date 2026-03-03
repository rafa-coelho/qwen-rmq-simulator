import { v4 as uuidv4 } from 'uuid';

export type NodeType = 'producer' | 'exchange' | 'queue' | 'consumer';
export type ExchangeType = 'direct' | 'fanout' | 'topic' | 'headers';

export interface Position {
  x: number;
  y: number;
}

export interface NodeBase {
  id: string;
  type: NodeType;
  name: string;
  position: Position;
  width: number;
  height: number;
}

export interface ProducerNode extends NodeBase {
  type: 'producer';
  connectedExchangeId?: string;
}

export interface ExchangeNode extends NodeBase {
  type: 'exchange';
  exchangeType: ExchangeType;
  bindings: Binding[];
  connectedQueueIds: string[];
}

export interface QueueNode extends NodeBase {
  type: 'queue';
  messages: QueueMessage[];
  deadLetterExchangeId?: string;
  durable: boolean;
  exclusive: boolean;
  autoDelete: boolean;
}

export interface ConsumerNode extends NodeBase {
  type: 'consumer';
  connectedQueueId?: string;
  autoAck: boolean;
  prefetchCount: number;
  pendingMessages: QueueMessage[];
}

export type Node = ProducerNode | ExchangeNode | QueueNode | ConsumerNode;

export interface Binding {
  id: string;
  routingKey: string;
  headers?: Record<string, string>;
}

export interface Message {
  id: string;
  payload: string;
  routingKey: string;
  headers: Record<string, string>;
  timestamp: number;
  producerId: string;
}

export interface QueueMessage extends Message {
  status: 'pending' | 'processing' | 'acked' | 'nacked' | 'deadLettered';
  retryCount: number;
  deliveredTo?: string;
}

export interface Connection {
  id: string;
  fromId: string;
  toId: string;
  type: 'producer-exchange' | 'exchange-queue' | 'queue-consumer';
}

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export interface GridSettings {
  enabled: boolean;
  snap: boolean;
  size: number;
}

export interface SimulationSettings {
  speed: number; // 1-3 (slow, normal, fast)
  autoAck: boolean;
}

export interface HistorySnapshot {
  nodes: Node[];
  connections: Connection[];
  timestamp: number;
}

export interface PropertiesPanelState {
  open: boolean;
  nodeId?: string;
  tab: 'properties' | 'bindings' | 'messages';
}

export interface ContextMenuState {
  open: boolean;
  x: number;
  y: number;
  nodeId?: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export function createNodeId(type: NodeType): string {
  return `${type}-${uuidv4().slice(0, 8)}`;
}

export function createDefaultNode(type: NodeType, position: Position): Node {
  switch (type) {
    case 'producer':
      return {
        id: createNodeId('producer'),
        type: 'producer',
        name: 'Producer',
        position,
        width: 140,
        height: 80,
      };
    case 'exchange':
      return {
        id: createNodeId('exchange'),
        type: 'exchange',
        name: 'Exchange',
        position,
        width: 160,
        height: 100,
        exchangeType: 'direct',
        bindings: [],
        connectedQueueIds: [],
      };
    case 'queue':
      return {
        id: createNodeId('queue'),
        type: 'queue',
        name: 'Queue',
        position,
        width: 140,
        height: 100,
        messages: [],
        durable: true,
        exclusive: false,
        autoDelete: false,
      };
    case 'consumer':
      return {
        id: createNodeId('consumer'),
        type: 'consumer',
        name: 'Consumer',
        position,
        width: 140,
        height: 80,
        autoAck: true,
        prefetchCount: 1,
        pendingMessages: [],
      };
  }
}
