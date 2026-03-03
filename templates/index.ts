import { Node, Connection, Position } from '@/state/types';

export interface Template {
  id: string;
  name: string;
  description: string;
  nodes: Node[];
  connections: Connection[];
}

function createNode(
  type: Node['type'],
  name: string,
  x: number,
  y: number,
  extra?: Partial<Node>
): Node {
  const baseNode = {
    id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    type,
    name,
    position: { x, y },
    width: type === 'exchange' ? 160 : 140,
    height: type === 'exchange' || type === 'queue' ? 100 : 80,
  };

  switch (type) {
    case 'producer':
      return { ...baseNode, type: 'producer' } as Node;
    case 'exchange':
      return {
        ...baseNode,
        type: 'exchange',
        exchangeType: 'direct',
        bindings: [],
        connectedQueueIds: [],
        ...(extra as Partial<Node>),
      } as Node;
    case 'queue':
      return {
        ...baseNode,
        type: 'queue',
        messages: [],
        durable: true,
        exclusive: false,
        autoDelete: false,
        ...(extra as Partial<Node>),
      } as Node;
    case 'consumer':
      return {
        ...baseNode,
        type: 'consumer',
        autoAck: true,
        prefetchCount: 1,
        pendingMessages: [],
        ...(extra as Partial<Node>),
      } as Node;
  }
}

export const templates: Template[] = [
  {
    id: 'work-queue',
    name: 'Work Queue',
    description: 'One producer, one queue, multiple consumers for load balancing',
    nodes: [
      createNode('producer', 'Task Producer', 100, 250),
      createNode('queue', 'Task Queue', 400, 250),
      createNode('consumer', 'Worker 1', 700, 180),
      createNode('consumer', 'Worker 2', 700, 280),
      createNode('consumer', 'Worker 3', 700, 380),
    ],
    connections: [
      { id: 'conn-1', fromId: '', toId: '', type: 'producer-exchange' },
      { id: 'conn-2', fromId: '', toId: '', type: 'queue-consumer' },
      { id: 'conn-3', fromId: '', toId: '', type: 'queue-consumer' },
      { id: 'conn-4', fromId: '', toId: '', type: 'queue-consumer' },
    ].map((conn, i) => {
      if (i === 0) return { ...conn, fromId: 'producer-0', toId: 'queue-0', type: 'producer-queue' as any };
      if (i === 1) return { ...conn, fromId: 'queue-0', toId: 'consumer-0', type: 'queue-consumer' as any };
      if (i === 2) return { ...conn, fromId: 'queue-0', toId: 'consumer-1', type: 'queue-consumer' as any };
      if (i === 3) return { ...conn, fromId: 'queue-0', toId: 'consumer-2', type: 'queue-consumer' as any };
      return conn;
    }) as Connection[],
  },
  {
    id: 'pubsub',
    name: 'Pub/Sub (Fanout)',
    description: 'Broadcast messages to all subscribers using fanout exchange',
    nodes: [
      createNode('producer', 'Event Publisher', 100, 200),
      createNode('exchange', 'Events', 400, 200, { exchangeType: 'fanout' } as any),
      createNode('queue', 'Email Queue', 700, 120),
      createNode('queue', 'SMS Queue', 700, 220),
      createNode('queue', 'Push Queue', 700, 320),
      createNode('consumer', 'Email Service', 1000, 120),
      createNode('consumer', 'SMS Service', 1000, 220),
      createNode('consumer', 'Push Service', 1000, 320),
    ],
    connections: [
      { id: 'c1', fromId: 'producer-0', toId: 'exchange-0', type: 'producer-exchange' as any },
      { id: 'c2', fromId: 'exchange-0', toId: 'queue-0', type: 'exchange-queue' as any },
      { id: 'c3', fromId: 'exchange-0', toId: 'queue-1', type: 'exchange-queue' as any },
      { id: 'c4', fromId: 'exchange-0', toId: 'queue-2', type: 'exchange-queue' as any },
      { id: 'c5', fromId: 'queue-0', toId: 'consumer-0', type: 'queue-consumer' as any },
      { id: 'c6', fromId: 'queue-1', toId: 'consumer-1', type: 'queue-consumer' as any },
      { id: 'c7', fromId: 'queue-2', toId: 'consumer-2', type: 'queue-consumer' as any },
    ],
  },
  {
    id: 'direct-routing',
    name: 'Direct Routing',
    description: 'Route messages by exact routing key match',
    nodes: [
      createNode('producer', 'Order Service', 100, 250),
      createNode('exchange', 'Order Exchange', 400, 250, { exchangeType: 'direct' } as any),
      createNode('queue', 'Create Queue', 700, 150),
      createNode('queue', 'Update Queue', 700, 250),
      createNode('queue', 'Delete Queue', 700, 350),
      createNode('consumer', 'Create Handler', 1000, 150),
      createNode('consumer', 'Update Handler', 1000, 250),
      createNode('consumer', 'Delete Handler', 1000, 350),
    ],
    connections: [
      { id: 'c1', fromId: 'producer-0', toId: 'exchange-0', type: 'producer-exchange' as any },
      { id: 'c2', fromId: 'exchange-0', toId: 'queue-0', type: 'exchange-queue' as any },
      { id: 'c3', fromId: 'exchange-0', toId: 'queue-1', type: 'exchange-queue' as any },
      { id: 'c4', fromId: 'exchange-0', toId: 'queue-2', type: 'exchange-queue' as any },
      { id: 'c5', fromId: 'queue-0', toId: 'consumer-0', type: 'queue-consumer' as any },
      { id: 'c6', fromId: 'queue-1', toId: 'consumer-1', type: 'queue-consumer' as any },
      { id: 'c7', fromId: 'queue-2', toId: 'consumer-2', type: 'queue-consumer' as any },
    ],
  },
  {
    id: 'topic-routing',
    name: 'Topic Routing',
    description: 'Route messages using wildcard patterns (* and #)',
    nodes: [
      createNode('producer', 'Log Producer', 100, 250),
      createNode('exchange', 'Logs', 400, 250, { exchangeType: 'topic' } as any),
      createNode('queue', 'All Logs', 700, 150),
      createNode('queue', 'Error Logs', 700, 250),
      createNode('queue', 'App Errors', 700, 350),
      createNode('consumer', 'Log Archiver', 1000, 150),
      createNode('consumer', 'Alert Service', 1000, 250),
      createNode('consumer', 'App Monitor', 1000, 350),
    ],
    connections: [
      { id: 'c1', fromId: 'producer-0', toId: 'exchange-0', type: 'producer-exchange' as any },
      { id: 'c2', fromId: 'exchange-0', toId: 'queue-0', type: 'exchange-queue' as any },
      { id: 'c3', fromId: 'exchange-0', toId: 'queue-1', type: 'exchange-queue' as any },
      { id: 'c4', fromId: 'exchange-0', toId: 'queue-2', type: 'exchange-queue' as any },
      { id: 'c5', fromId: 'queue-0', toId: 'consumer-0', type: 'queue-consumer' as any },
      { id: 'c6', fromId: 'queue-1', toId: 'consumer-1', type: 'queue-consumer' as any },
      { id: 'c7', fromId: 'queue-2', toId: 'consumer-2', type: 'queue-consumer' as any },
    ],
  },
  {
    id: 'headers-routing',
    name: 'Headers Routing',
    description: 'Route messages based on header key/value pairs',
    nodes: [
      createNode('producer', 'Multi-tenant Producer', 100, 250),
      createNode('exchange', 'Tenant Exchange', 400, 250, { exchangeType: 'headers' } as any),
      createNode('queue', 'Premium Queue', 700, 180),
      createNode('queue', 'Standard Queue', 700, 320),
      createNode('consumer', 'Premium Processor', 1000, 180),
      createNode('consumer', 'Standard Processor', 1000, 320),
    ],
    connections: [
      { id: 'c1', fromId: 'producer-0', toId: 'exchange-0', type: 'producer-exchange' as any },
      { id: 'c2', fromId: 'exchange-0', toId: 'queue-0', type: 'exchange-queue' as any },
      { id: 'c3', fromId: 'exchange-0', toId: 'queue-1', type: 'exchange-queue' as any },
      { id: 'c4', fromId: 'queue-0', toId: 'consumer-0', type: 'queue-consumer' as any },
      { id: 'c5', fromId: 'queue-1', toId: 'consumer-1', type: 'queue-consumer' as any },
    ],
  },
];

/**
 * Get a template by ID with unique node IDs
 */
export function getTemplate(templateId: string): Template | undefined {
  const template = templates.find((t) => t.id === templateId);
  if (!template) return undefined;

  // Generate unique IDs for nodes and create a mapping
  const nodeMap = new Map<number, string>();
  const nodes = template.nodes.map((node, index) => {
    const newId = `${node.type}-${Date.now()}-${index}`;
    nodeMap.set(index, newId);
    return { ...node, id: newId };
  });

  // Update connection IDs to match new node IDs based on template order
  const connections = template.connections.map((conn, index) => {
    // Find the node indices from the original template
    const fromIndex = template.nodes.findIndex(n => n.id === conn.fromId);
    const toIndex = template.nodes.findIndex(n => n.id === conn.toId);
    
    // Use the mapped IDs, or fallback to the first node of matching type
    const newFromId = fromIndex >= 0 ? nodeMap.get(fromIndex)! : nodes.find(n => n.id.startsWith(conn.fromId.split('-')[0]))?.id || conn.fromId;
    const newToId = toIndex >= 0 ? nodeMap.get(toIndex)! : nodes.find(n => n.id.startsWith(conn.toId.split('-')[0]))?.id || conn.toId;
    
    return {
      ...conn,
      id: `conn-${Date.now()}-${index}`,
      fromId: newFromId,
      toId: newToId,
    };
  });

  return { ...template, nodes, connections };
}
