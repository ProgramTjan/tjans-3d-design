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
};

export type OpeningKind = 'door' | 'window';

export type Opening = {
  id: string;
  wallId: string;
  kind: OpeningKind;
  /** Position along the wall from start to end, 0–1 */
  position: number;
  width: number;
  height: number;
  sillHeight: number;
};

export type PlanSettings = {
  gridSize: number;
  defaultWallHeight: number;
  defaultWallThickness: number;
  unit: Unit;
};

export type FloorPlan = {
  walls: Wall[];
  openings: Opening[];
  settings: PlanSettings;
};

export const DEFAULT_SETTINGS: PlanSettings = {
  gridSize: 0.5,
  defaultWallHeight: 2.6,
  defaultWallThickness: 0.15,
  unit: 'm',
};

export function createEmptyPlan(): FloorPlan {
  return {
    walls: [],
    openings: [],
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
