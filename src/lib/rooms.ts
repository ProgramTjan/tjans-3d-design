import { collectWallEndpoints, pointsEqual } from './geometry';
import type { Point2D, Room, Wall } from '../types/floorPlan';
import { polygonArea, polygonCentroid } from './geometry';

type Edge = {
  from: number;
  to: number;
  wallId: string;
};

function vertexKey(point: Point2D): string {
  return `${point.x.toFixed(3)}:${point.y.toFixed(3)}`;
}

function angleOfVector(dx: number, dy: number): number {
  return Math.atan2(dy, dx);
}

function normalizeAngle(angle: number): number {
  let value = angle;
  while (value <= -Math.PI) value += Math.PI * 2;
  while (value > Math.PI) value -= Math.PI * 2;
  return value;
}

function nextEdgeIndex(edges: Edge[], current: Edge, vertexIndex: number, vertices: Point2D[]): number {
  const currentAngle = angleOfVector(
    vertices[current.to].x - vertices[current.from].x,
    vertices[current.to].y - vertices[current.from].y,
  );

  const candidates = edges
    .map((edge, index) => ({ edge, index }))
    .filter(({ edge }) => edge.from === vertexIndex && edge.to !== current.from)
    .map(({ edge, index }) => {
      const nextAngle = angleOfVector(
        vertices[edge.to].x - vertices[edge.from].x,
        vertices[edge.to].y - vertices[edge.from].y,
      );
      const turn = normalizeAngle(currentAngle - nextAngle);
      return { index, turn };
    })
    .sort((a, b) => a.turn - b.turn);

  return candidates[0]?.index ?? -1;
}

export function detectRooms(walls: Wall[]): Room[] {
  const vertices = collectWallEndpoints(walls);
  if (vertices.length < 3 || walls.length < 3) return [];

  const indexByKey = new Map<string, number>();
  vertices.forEach((vertex, index) => indexByKey.set(vertexKey(vertex), index));

  const edges: Edge[] = [];
  for (const wall of walls) {
    const startIndex = vertices.findIndex((vertex) => pointsEqual(vertex, wall.start));
    const endIndex = vertices.findIndex((vertex) => pointsEqual(vertex, wall.end));
    if (startIndex === -1 || endIndex === -1 || startIndex === endIndex) continue;
    edges.push({ from: startIndex, to: endIndex, wallId: wall.id });
    edges.push({ from: endIndex, to: startIndex, wallId: wall.id });
  }

  const used = new Set<string>();
  const rooms: Room[] = [];

  for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex += 1) {
    const startEdge = edges[edgeIndex];
    const traceKey = `${startEdge.from}-${startEdge.to}-${startEdge.wallId}`;
    if (used.has(traceKey)) continue;

    const polygonIndices: number[] = [startEdge.from];
    let currentEdge = startEdge;
    let currentVertex = startEdge.to;
    let guard = 0;

    while (guard < edges.length + 2) {
      guard += 1;
      used.add(`${currentEdge.from}-${currentEdge.to}-${currentEdge.wallId}`);
      polygonIndices.push(currentVertex);

      const nextIndex = nextEdgeIndex(edges, currentEdge, currentVertex, vertices);
      if (nextIndex === -1) break;

      const nextEdge = edges[nextIndex];
      if (nextEdge.from === startEdge.from && nextEdge.to === startEdge.to) {
        break;
      }

      currentEdge = nextEdge;
      currentVertex = nextEdge.to;
    }

    const uniqueIndices = polygonIndices.slice(0, -1);
    if (uniqueIndices.length < 3) continue;

    const polygon = uniqueIndices.map((index) => vertices[index]);
    const area = polygonArea(polygon);
    if (area < 1.5) continue;

    const signature = uniqueIndices.slice().sort((a, b) => a - b).join(',');
    if (rooms.some((room) => room.id === signature)) continue;

    rooms.push({
      id: signature,
      polygon,
      area,
      centroid: polygonCentroid(polygon),
    });
  }

  return rooms.sort((a, b) => b.area - a.area);
}
