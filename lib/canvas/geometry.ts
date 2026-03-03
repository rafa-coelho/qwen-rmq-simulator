import { Position, Node } from '@/state/types';

export function getNodeCenter(node: Node): Position {
  return {
    x: node.position.x + node.width / 2,
    y: node.position.y + node.height / 2,
  };
}

export function getOutputPortPosition(node: Node): Position {
  // Output port is on the right side
  return {
    x: node.position.x + node.width,
    y: node.position.y + node.height / 2,
  };
}

export function getInputPortPosition(node: Node): Position {
  // Input port is on the left side
  return {
    x: node.position.x,
    y: node.position.y + node.height / 2,
  };
}

export function getBottomPortPosition(node: Node): Position {
  // Bottom port for exchange -> queue connections
  return {
    x: node.position.x + node.width / 2,
    y: node.position.y + node.height,
  };
}

export function getTopPortPosition(node: Node): Position {
  // Top port for queue -> consumer connections
  return {
    x: node.position.x + node.width / 2,
    y: node.position.y,
  };
}

export function getPortPosition(node: Node, portType: 'input' | 'output' | 'top' | 'bottom'): Position {
  switch (portType) {
    case 'input':
      return getInputPortPosition(node);
    case 'output':
      return getOutputPortPosition(node);
    case 'top':
      return getTopPortPosition(node);
    case 'bottom':
      return getBottomPortPosition(node);
  }
}

export function calculateBezierPath(
  start: Position,
  end: Position,
  curvature: number = 0.5
): string {
  const dx = Math.abs(end.x - start.x);
  const dy = Math.abs(end.y - start.y);
  
  // Control points for bezier curve
  const controlOffset = Math.max(dx * curvature, dy * curvature, 50);
  
  const control1 = {
    x: start.x + controlOffset,
    y: start.y,
  };
  
  const control2 = {
    x: end.x - controlOffset,
    y: end.y,
  };
  
  return `M ${start.x} ${start.y} C ${control1.x} ${control1.y}, ${control2.x} ${control2.y}, ${end.x} ${end.y}`;
}

export function calculateConnectionPath(fromNode: Node, toNode: Node): string {
  const fromPos = getOutputPortPosition(fromNode);
  const toPos = getInputPortPosition(toNode);
  
  return calculateBezierPath(fromPos, toPos);
}

export function getDistance(p1: Position, p2: Position): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}

export function getAngle(p1: Position, p2: Position): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

export function isPointInRect(
  point: Position,
  rect: { x: number; y: number; width: number; height: number }
): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

export function getRectOverlap(
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): { x: number; y: number } | null {
  const overlapX = Math.min(
    rect1.x + rect1.width,
    rect2.x + rect2.width
  ) - Math.max(rect1.x, rect2.x);
  
  const overlapY = Math.min(
    rect1.y + rect1.height,
    rect2.y + rect2.height
  ) - Math.max(rect1.y, rect2.y);
  
  if (overlapX > 0 && overlapY > 0) {
    return { x: overlapX, y: overlapY };
  }
  
  return null;
}

export function snapToGrid(position: Position, gridSize: number): Position {
  return {
    x: Math.round(position.x / gridSize) * gridSize,
    y: Math.round(position.y / gridSize) * gridSize,
  };
}

export function screenToWorld(screenPos: Position, viewport: { x: number; y: number; zoom: number }): Position {
  return {
    x: (screenPos.x - viewport.x) / viewport.zoom,
    y: (screenPos.y - viewport.y) / viewport.zoom,
  };
}

export function worldToScreen(worldPos: Position, viewport: { x: number; y: number; zoom: number }): Position {
  return {
    x: worldPos.x * viewport.zoom + viewport.x,
    y: worldPos.y * viewport.zoom + viewport.y,
  };
}
