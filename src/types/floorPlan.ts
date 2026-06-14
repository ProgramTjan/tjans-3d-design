export type Point2D = {
  x: number;
  y: number;
};

export type Unit = 'm' | 'cm';

export type Wall = {
  id: string;
  start: Point2D;
  end: Point2D;
  thickness: number;
  height: number;
  color: string;
  colorBottom: string;
};

export type ShapeKind = 'rectangle' | 'circle';

export type CustomShape = {
  id: string;
  kind: ShapeKind;
  position: Point2D;
  rotation: number;
  width: number;
  depth: number;
  height: number;
  elevation: number;
  cornerRadius: number;
  color: string;
  colorBottom: string;
  opacity: number;
  label: string;
};

export type OpeningKind = 'door' | 'window';

export type Opening = {
  id: string;
  wallId: string;
  catalogId: string;
  kind: OpeningKind;
  /** Position along the wall from start to end, 0–1 */
  position: number;
  width: number;
  height: number;
  sillHeight: number;
};

export type PlacedItem = {
  id: string;
  catalogId: string;
  position: Point2D;
  rotation: number;
  width: number;
  depth: number;
  height: number;
};

export type PlanSettings = {
  gridSize: number;
  defaultWallHeight: number;
  defaultWallThickness: number;
  unit: Unit;
  showRoomLabels: boolean;
  showDimensions: boolean;
};

export type FloorPlan = {
  name: string;
  walls: Wall[];
  openings: Opening[];
  items: PlacedItem[];
  shapes: CustomShape[];
  settings: PlanSettings;
};

export type Room = {
  id: string;
  polygon: Point2D[];
  area: number;
  centroid: Point2D;
};

export type Selection =
  | { type: 'wall'; id: string }
  | { type: 'opening'; id: string }
  | { type: 'item'; id: string }
  | { type: 'shape'; id: string }
  | null;

export const DEFAULT_SETTINGS: PlanSettings = {
  gridSize: 0.5,
  defaultWallHeight: 2.6,
  defaultWallThickness: 0.15,
  unit: 'm',
  showRoomLabels: true,
  showDimensions: true,
};

export function createEmptyPlan(name = ''): FloorPlan {
  return {
    name,
    walls: [],
    openings: [],
    items: [],
    shapes: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function wallLength(wall: Wall): number {
  const dx = wall.end.x - wall.start.x;
  const dy = wall.end.y - wall.start.y;
  return Math.hypot(dx, dy);
}

export function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

export function snapPoint(point: Point2D, gridSize: number): Point2D {
  return {
    x: snapToGrid(point.x, gridSize),
    y: snapToGrid(point.y, gridSize),
  };
}

export function formatLength(length: number, unit: Unit): string {
  if (unit === 'cm') {
    return `${Math.round(length * 100)} cm`;
  }
  return `${length.toFixed(2)} m`;
}

export function formatArea(area: number, unit: Unit): string {
  if (unit === 'cm') {
    return `${Math.round(area * 10_000)} cm²`;
  }
  return `${area.toFixed(1)} m²`;
}

export function clonePlan(plan: FloorPlan): FloorPlan {
  return JSON.parse(JSON.stringify(plan)) as FloorPlan;
}
