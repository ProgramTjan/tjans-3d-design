import type { CustomShape, ShapeKind } from './floorPlan';

export type ShapePreset = {
  id: string;
  labelKey: string;
  kind: ShapeKind;
  width: number;
  depth: number;
  height: number;
  elevation: number;
  cornerRadius: number;
  color: string;
  colorBottom: string;
  opacity: number;
};

export const SHAPE_PRESETS: ShapePreset[] = [
  {
    id: 'floor-zone',
    labelKey: 'shapes.floorZone',
    kind: 'rectangle',
    width: 2,
    depth: 2,
    height: 0.03,
    elevation: 0,
    cornerRadius: 0.08,
    color: '#93c5fd',
    colorBottom: '#60a5fa',
    opacity: 0.82,
  },
  {
    id: 'platform',
    labelKey: 'shapes.platform',
    kind: 'rectangle',
    width: 1.6,
    depth: 1,
    height: 0.35,
    elevation: 0,
    cornerRadius: 0.12,
    color: '#a8a29e',
    colorBottom: '#78716c',
    opacity: 1,
  },
  {
    id: 'column',
    labelKey: 'shapes.column',
    kind: 'circle',
    width: 0.5,
    depth: 0.5,
    height: 2.4,
    elevation: 0,
    cornerRadius: 0,
    color: '#d6d3d1',
    colorBottom: '#a8a29e',
    opacity: 1,
  },
  {
    id: 'partition',
    labelKey: 'shapes.partition',
    kind: 'rectangle',
    width: 2,
    depth: 0.12,
    height: 1.1,
    elevation: 0,
    cornerRadius: 0.02,
    color: '#fde68a',
    colorBottom: '#fbbf24',
    opacity: 1,
  },
  {
    id: 'island-deck',
    labelKey: 'shapes.islandDeck',
    kind: 'rectangle',
    width: 2.4,
    depth: 1.2,
    height: 0.08,
    elevation: 0.9,
    cornerRadius: 0.15,
    color: '#86efac',
    colorBottom: '#4ade80',
    opacity: 1,
  },
];

export const SHAPE_PRESET_BY_ID = Object.fromEntries(
  SHAPE_PRESETS.map((preset) => [preset.id, preset]),
) as Record<string, ShapePreset>;

export function createShapeFromPreset(
  presetId: string,
  position: { x: number; y: number },
  rotation = 0,
): CustomShape | null {
  const preset = SHAPE_PRESET_BY_ID[presetId];
  if (!preset) return null;
  return {
    id: crypto.randomUUID(),
    kind: preset.kind,
    position,
    rotation,
    width: preset.width,
    depth: preset.depth,
    height: preset.height,
    elevation: preset.elevation,
    cornerRadius: preset.cornerRadius,
    color: preset.color,
    colorBottom: preset.colorBottom,
    opacity: preset.opacity,
    label: '',
  };
}

export function createShapeFromRect(
  start: { x: number; y: number },
  end: { x: number; y: number },
  preset: ShapePreset,
): CustomShape {
  const width = Math.abs(end.x - start.x);
  const depth = Math.abs(end.y - start.y);
  return {
    id: crypto.randomUUID(),
    kind: 'rectangle',
    position: {
      x: (start.x + end.x) / 2,
      y: (start.y + end.y) / 2,
    },
    rotation: 0,
    width: Math.max(width, preset.width * 0.25),
    depth: Math.max(depth, preset.width * 0.25),
    height: preset.height,
    elevation: preset.elevation,
    cornerRadius: preset.cornerRadius,
    color: preset.color,
    colorBottom: preset.colorBottom,
    opacity: preset.opacity,
    label: '',
  };
}

export function shapeContainsPoint(shape: CustomShape, point: { x: number; y: number }): boolean {
  const dx = point.x - shape.position.x;
  const dy = point.y - shape.position.y;
  const cos = Math.cos(-shape.rotation);
  const sin = Math.sin(-shape.rotation);
  const localX = dx * cos - dy * sin;
  const localY = dx * sin + dy * cos;

  if (shape.kind === 'circle') {
    const radius = shape.width / 2;
    return Math.hypot(localX, localY) <= radius;
  }

  return Math.abs(localX) <= shape.width / 2 && Math.abs(localY) <= shape.depth / 2;
}
