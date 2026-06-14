import type { PlacedItem, Point2D, Wall } from '../types/floorPlan';
import { itemCorners, snapToWallEndpoints } from './geometry';
import { snapPoint } from '../types/floorPlan';

export function pointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersects =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function itemContainsPoint(item: PlacedItem, point: Point2D): boolean {
  return pointInPolygon(point, itemCorners(item.position, item.width, item.depth, item.rotation));
}

export function distanceToPoint(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function snapWallPoint(
  point: Point2D,
  walls: Wall[],
  wallId: string,
  gridSize: number,
): Point2D {
  const others = walls.filter((wall) => wall.id !== wallId);
  return snapPoint(snapToWallEndpoints(point, others), gridSize);
}

export function moveWallEndpoint(
  wall: Wall,
  end: 'start' | 'end',
  point: Point2D,
  walls: Wall[],
  gridSize: number,
): Wall {
  const snapped = snapWallPoint(point, walls, wall.id, gridSize);
  return end === 'start' ? { ...wall, start: snapped } : { ...wall, end: snapped };
}

export function translateWall(wall: Wall, delta: Point2D): Wall {
  return {
    ...wall,
    start: { x: wall.start.x + delta.x, y: wall.start.y + delta.y },
    end: { x: wall.end.x + delta.x, y: wall.end.y + delta.y },
  };
}

export function wallMidpoint(wall: Wall): Point2D {
  return {
    x: (wall.start.x + wall.end.x) / 2,
    y: (wall.start.y + wall.end.y) / 2,
  };
}

export type WallHandle = {
  wallId: string;
  end: 'start' | 'end';
};

const HANDLE_HIT_RADIUS = 0.18;

export function findWallHandleAtPoint(
  point: Point2D,
  walls: Wall[],
  selectedWallId?: string | null,
): WallHandle | null {
  const candidates = selectedWallId
    ? walls.filter((wall) => wall.id === selectedWallId)
    : walls;

  for (const wall of [...candidates].reverse()) {
    if (distanceToPoint(point, wall.start) <= HANDLE_HIT_RADIUS) {
      return { wallId: wall.id, end: 'start' };
    }
    if (distanceToPoint(point, wall.end) <= HANDLE_HIT_RADIUS) {
      return { wallId: wall.id, end: 'end' };
    }
  }
  return null;
}

export function openingPositionFromPoint(
  wall: Wall,
  point: Point2D,
  openingWidth: number,
): number {
  const length = Math.hypot(wall.end.x - wall.start.x, wall.end.y - wall.start.y);
  if (length === 0) return 0.5;
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const t = ((point.x - wall.start.x) * dx + (point.y - wall.start.y) * dy) / (length * length);
  const half = openingWidth / length / 2;
  return Math.max(half, Math.min(1 - half, t));
}
