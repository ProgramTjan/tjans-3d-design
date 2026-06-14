import type { Opening, Point2D, Wall } from '../types/floorPlan';
import { wallLength } from '../types/floorPlan';

const ENDPOINT_TOLERANCE = 0.05;

export function pointsEqual(a: Point2D, b: Point2D, tolerance = ENDPOINT_TOLERANCE): boolean {
  return Math.hypot(a.x - b.x, a.y - b.y) <= tolerance;
}

export function distanceBetweenPoints(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function distanceToWall(point: Point2D, wall: Wall): number {
  const projection = projectPointOnWall(point, wall);
  if (!projection) return Infinity;
  return Math.hypot(point.x - projection.point.x, point.y - projection.point.y);
}

export function projectPointOnWall(
  point: Point2D,
  wall: Wall,
): { point: Point2D; t: number } | null {
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return null;

  const t = Math.max(
    0,
    Math.min(1, ((point.x - wall.start.x) * dx + (point.y - wall.start.y) * dy) / lengthSq),
  );

  return {
    t,
    point: {
      x: wall.start.x + t * dx,
      y: wall.start.y + t * dy,
    },
  };
}

export function pointOnWall(wall: Wall, t: number): Point2D {
  return {
    x: wall.start.x + (wall.end.x - wall.start.x) * t,
    y: wall.start.y + (wall.end.y - wall.start.y) * t,
  };
}

export function wallAngle(wall: Wall): number {
  return Math.atan2(wall.end.y - wall.start.y, wall.end.x - wall.start.x);
}

export function snapToWallEndpoints(
  point: Point2D,
  walls: Wall[],
  tolerance = ENDPOINT_TOLERANCE,
): Point2D {
  for (const wall of walls) {
    if (distanceBetweenPoints(point, wall.start) <= tolerance) return wall.start;
    if (distanceBetweenPoints(point, wall.end) <= tolerance) return wall.end;
  }
  return point;
}

export function collectWallEndpoints(walls: Wall[], tolerance = ENDPOINT_TOLERANCE): Point2D[] {
  const endpoints: Point2D[] = [];
  for (const wall of walls) {
    let start = wall.start;
    let end = wall.end;
    for (const existing of endpoints) {
      if (pointsEqual(start, existing, tolerance)) start = existing;
      if (pointsEqual(end, existing, tolerance)) end = existing;
    }
    if (!endpoints.some((point) => pointsEqual(point, start, tolerance))) endpoints.push(start);
    if (!endpoints.some((point) => pointsEqual(point, end, tolerance))) endpoints.push(end);
  }
  return endpoints;
}

export type WallSegment = {
  startT: number;
  endT: number;
};

export function getWallSegments(wall: Wall, openings: Opening[]): WallSegment[] {
  const length = wallLength(wall);
  if (length === 0) return [];

  const wallOpenings = openings
    .filter((opening) => opening.wallId === wall.id)
    .map((opening) => {
      const half = opening.width / length / 2;
      return {
        start: Math.max(0, opening.position - half),
        end: Math.min(1, opening.position + half),
      };
    })
    .sort((a, b) => a.start - b.start);

  const segments: WallSegment[] = [];
  let cursor = 0;

  for (const gap of wallOpenings) {
    if (gap.start > cursor + 0.01) {
      segments.push({ startT: cursor, endT: gap.start });
    }
    cursor = Math.max(cursor, gap.end);
  }

  if (cursor < 0.99) {
    segments.push({ startT: cursor, endT: 1 });
  }

  return segments.length > 0 ? segments : [{ startT: 0, endT: 1 }];
}

export function openingFitsOnWall(wall: Wall, opening: Opening, openings: Opening[]): boolean {
  const length = wallLength(wall);
  if (length === 0 || opening.width > length - 0.1) return false;

  const half = opening.width / length / 2;
  const start = opening.position - half;
  const end = opening.position + half;

  return !openings
    .filter((candidate) => candidate.wallId === wall.id && candidate.id !== opening.id)
    .some((candidate) => {
      const candidateHalf = candidate.width / length / 2;
      const candidateStart = candidate.position - candidateHalf;
      const candidateEnd = candidate.position + candidateHalf;
      return start < candidateEnd - 0.02 && end > candidateStart + 0.02;
    });
}

export function polygonArea(points: Point2D[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i += 1) {
    const next = points[(i + 1) % points.length];
    sum += points[i].x * next.y - next.x * points[i].y;
  }
  return Math.abs(sum) / 2;
}

export function polygonCentroid(points: Point2D[]): Point2D {
  if (points.length === 0) return { x: 0, y: 0 };
  const sum = points.reduce(
    (acc, point) => ({ x: acc.x + point.x, y: acc.y + point.y }),
    { x: 0, y: 0 },
  );
  return { x: sum.x / points.length, y: sum.y / points.length };
}

export function rotatePoint(point: Point2D, center: Point2D, angle: number): Point2D {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

export function itemCorners(
  position: Point2D,
  width: number,
  depth: number,
  rotation: number,
): Point2D[] {
  const halfW = width / 2;
  const halfD = depth / 2;
  const corners = [
    { x: -halfW, y: -halfD },
    { x: halfW, y: -halfD },
    { x: halfW, y: halfD },
    { x: -halfW, y: halfD },
  ];
  return corners.map((corner) => rotatePoint(
    { x: position.x + corner.x, y: position.y + corner.y },
    position,
    rotation,
  ));
}
