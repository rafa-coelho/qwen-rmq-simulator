import { Node, Message, QueueMessage, ExchangeType, Binding } from '@/state/types';

/**
 * Message routing engine for RabbitMQ simulation
 */
export class MessageEngine {
  /**
   * Route a message through an exchange to queues
   */
  static routeMessage(
    exchange: Node & { type: 'exchange' },
    message: Message,
    allNodes: Node[]
  ): QueueMessage[] {
    const queueMessage: QueueMessage = {
      ...message,
      status: 'pending',
      retryCount: 0,
    };

    switch (exchange.exchangeType) {
      case 'direct':
        return this.routeDirect(exchange, message, allNodes);
      case 'fanout':
        return this.routeFanout(exchange, message, allNodes);
      case 'topic':
        return this.routeTopic(exchange, message, allNodes);
      case 'headers':
        return this.routeHeaders(exchange, message, allNodes);
      default:
        return [];
    }
  }

  /**
   * Direct exchange: exact routing key match
   */
  private static routeDirect(
    exchange: Node & { type: 'exchange' },
    message: Message,
    allNodes: Node[]
  ): QueueMessage[] {
    const queueMessages: QueueMessage[] = [];
    
    const exchangeNode = exchange as Node & { type: 'exchange'; exchangeType: 'direct'; bindings: Binding[] };
    
    exchangeNode.bindings.forEach((binding) => {
      if (binding.routingKey === message.routingKey) {
        const queue = allNodes.find(
          (n) => n.type === 'queue' && exchangeNode.connectedQueueIds.includes(n.id)
        );
        
        if (queue) {
          queueMessages.push({
            ...message,
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            status: 'pending',
            retryCount: 0,
          });
        }
      }
    });

    return queueMessages;
  }

  /**
   * Fanout exchange: broadcast to all bound queues
   */
  private static routeFanout(
    exchange: Node & { type: 'exchange' },
    message: Message,
    allNodes: Node[]
  ): QueueMessage[] {
    const exchangeNode = exchange as Node & { type: 'exchange'; connectedQueueIds: string[] };
    const queueMessages: QueueMessage[] = [];

    exchangeNode.connectedQueueIds.forEach((queueId) => {
      const queue = allNodes.find((n) => n.id === queueId && n.type === 'queue');
      if (queue) {
        queueMessages.push({
          ...message,
          id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          status: 'pending',
          retryCount: 0,
        });
      }
    });

    return queueMessages;
  }

  /**
   * Topic exchange: wildcard pattern matching
   * * matches exactly one word
   * # matches zero or more words
   */
  private static routeTopic(
    exchange: Node & { type: 'exchange' },
    message: Message,
    allNodes: Node[]
  ): QueueMessage[] {
    const exchangeNode = exchange as Node & { type: 'exchange'; bindings: Binding[] };
    const queueMessages: QueueMessage[] = [];

    exchangeNode.bindings.forEach((binding) => {
      if (this.matchTopicPattern(binding.routingKey, message.routingKey)) {
        const queue = allNodes.find(
          (n) => n.type === 'queue' && exchangeNode.connectedQueueIds.includes(n.id)
        );
        
        if (queue) {
          queueMessages.push({
            ...message,
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            status: 'pending',
            retryCount: 0,
          });
        }
      }
    });

    return queueMessages;
  }

  /**
   * Match topic pattern with wildcards
   */
  private static matchTopicPattern(pattern: string, key: string): boolean {
    const patternParts = pattern.split('.');
    const keyParts = key.split('.');

    return this.matchParts(patternParts, keyParts);
  }

  private static matchParts(patternParts: string[], keyParts: string[]): boolean {
    if (patternParts.length === 0 && keyParts.length === 0) {
      return true;
    }

    if (patternParts.length === 0 || keyParts.length === 0) {
      // # can match zero or more words
      return patternParts[0] === '#' && patternParts.length === 1;
    }

    const patternPart = patternParts[0];
    const keyPart = keyParts[0];

    if (patternPart === '#') {
      // # matches zero or more words
      // Try matching zero words
      if (this.matchParts(patternParts.slice(1), keyParts)) {
        return true;
      }
      // Try matching one or more words
      if (this.matchParts(patternParts, keyParts.slice(1))) {
        return true;
      }
      return false;
    }

    if (patternPart === '*' || patternPart === keyPart) {
      // * matches exactly one word, or exact match
      return this.matchParts(patternParts.slice(1), keyParts.slice(1));
    }

    return false;
  }

  /**
   * Headers exchange: match by header key/value pairs
   */
  private static routeHeaders(
    exchange: Node & { type: 'exchange' },
    message: Message,
    allNodes: Node[]
  ): QueueMessage[] {
    const exchangeNode = exchange as Node & { type: 'exchange'; bindings: Binding[] };
    const queueMessages: QueueMessage[] = [];

    exchangeNode.bindings.forEach((binding) => {
      if (binding.headers && this.matchHeaders(binding.headers, message.headers)) {
        const queue = allNodes.find(
          (n) => n.type === 'queue' && exchangeNode.connectedQueueIds.includes(n.id)
        );
        
        if (queue) {
          queueMessages.push({
            ...message,
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            status: 'pending',
            retryCount: 0,
          });
        }
      }
    });

    return queueMessages;
  }

  /**
   * Match headers - all headers in binding must match
   */
  private static matchHeaders(bindingHeaders: Record<string, string>, messageHeaders: Record<string, string>): boolean {
    for (const [key, value] of Object.entries(bindingHeaders)) {
      if (messageHeaders[key] !== value) {
        return false;
      }
    }
    return true;
  }

  /**
   * Deliver message to consumer
   */
  static deliverToConsumer(
    queue: Node & { type: 'queue' },
    consumer: Node & { type: 'consumer' },
    message: QueueMessage,
    autoAck: boolean
  ): QueueMessage {
    return {
      ...message,
      status: autoAck ? 'acked' : 'processing',
      deliveredTo: consumer.id,
    };
  }

  /**
   * Send message to dead letter queue
   */
  static sendToDeadLetter(
    message: QueueMessage,
    dlqId: string
  ): QueueMessage {
    return {
      ...message,
      status: 'deadLettered',
    };
  }
}
