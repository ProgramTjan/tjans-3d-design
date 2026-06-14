import type { CustomShape, FloorPlan, Opening, PlacedItem, PlanSettings, Point2D, Wall } from '../types/floorPlan';
import { DEFAULT_SETTINGS } from '../types/floorPlan';
import { wallDefaultBottomColor, wallDefaultColor } from './materials3d';

export const PROJECT_FORMAT = 'tjans-3d-design';
export const PROJECT_VERSION = 3;
export const PROJECT_FILE_EXTENSION = '.tjans.json';

export type ProjectFile = {
  format: typeof PROJECT_FORMAT;
  version: number;
  savedAt: string;
  plan: FloorPlan;
};

export class ProjectFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProjectFileError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parsePoint2D(value: unknown, label: string): Point2D {
  if (!isRecord(value) || typeof value.x !== 'number' || typeof value.y !== 'number') {
    throw new ProjectFileError(`Invalid ${label}: expected an object with numeric x and y.`);
  }
  return { x: value.x, y: value.y };
}

function parseWall(value: unknown, index: number): Wall {
  if (!isRecord(value)) {
    throw new ProjectFileError(`Invalid wall at index ${index}.`);
  }
  if (typeof value.id !== 'string') {
    throw new ProjectFileError(`Wall at index ${index} is missing an id.`);
  }

  return {
    id: value.id,
    start: parsePoint2D(value.start, `wall ${index} start`),
    end: parsePoint2D(value.end, `wall ${index} end`),
    thickness: typeof value.thickness === 'number' ? value.thickness : DEFAULT_SETTINGS.defaultWallThickness,
    height: typeof value.height === 'number' ? value.height : DEFAULT_SETTINGS.defaultWallHeight,
    color: typeof value.color === 'string' ? value.color : wallDefaultColor,
    colorBottom: typeof value.colorBottom === 'string' ? value.colorBottom : wallDefaultBottomColor,
  };
}

function parseOpening(value: unknown, index: number): Opening {
  if (!isRecord(value)) {
    throw new ProjectFileError(`Invalid opening at index ${index}.`);
  }
  if (typeof value.id !== 'string' || typeof value.wallId !== 'string') {
    throw new ProjectFileError(`Opening at index ${index} is missing id or wallId.`);
  }
  if (value.kind !== 'door' && value.kind !== 'window') {
    throw new ProjectFileError(`Opening at index ${index} has an invalid kind.`);
  }

  return {
    id: value.id,
    wallId: value.wallId,
    catalogId: typeof value.catalogId === 'string' ? value.catalogId : value.kind === 'door' ? 'door-standard' : 'window-standard',
    kind: value.kind,
    position: typeof value.position === 'number' ? value.position : 0.5,
    width: typeof value.width === 'number' ? value.width : 0.9,
    height: typeof value.height === 'number' ? value.height : value.kind === 'door' ? 2.1 : 1.2,
    sillHeight: typeof value.sillHeight === 'number' ? value.sillHeight : 0,
  };
}

function parsePlacedItem(value: unknown, index: number): PlacedItem {
  if (!isRecord(value)) {
    throw new ProjectFileError(`Invalid item at index ${index}.`);
  }
  if (typeof value.id !== 'string' || typeof value.catalogId !== 'string') {
    throw new ProjectFileError(`Item at index ${index} is missing id or catalogId.`);
  }

  return {
    id: value.id,
    catalogId: value.catalogId,
    position: parsePoint2D(value.position, `item ${index} position`),
    rotation: typeof value.rotation === 'number' ? value.rotation : 0,
    width: typeof value.width === 'number' ? value.width : 1,
    depth: typeof value.depth === 'number' ? value.depth : 1,
    height: typeof value.height === 'number' ? value.height : 1,
  };
}

function parseCustomShape(value: unknown, index: number): CustomShape {
  if (!isRecord(value)) {
    throw new ProjectFileError(`Invalid shape at index ${index}.`);
  }
  if (typeof value.id !== 'string') {
    throw new ProjectFileError(`Shape at index ${index} is missing an id.`);
  }
  const kind = value.kind === 'circle' ? 'circle' : 'rectangle';

  return {
    id: value.id,
    kind,
    position: parsePoint2D(value.position, `shape ${index} position`),
    rotation: typeof value.rotation === 'number' ? value.rotation : 0,
    width: typeof value.width === 'number' ? value.width : 1,
    depth: typeof value.depth === 'number' ? value.depth : 1,
    height: typeof value.height === 'number' ? value.height : 0.1,
    elevation: typeof value.elevation === 'number' ? value.elevation : 0,
    cornerRadius: typeof value.cornerRadius === 'number' ? value.cornerRadius : 0,
    color: typeof value.color === 'string' ? value.color : '#93c5fd',
    colorBottom: typeof value.colorBottom === 'string' ? value.colorBottom : '#60a5fa',
    opacity: typeof value.opacity === 'number' ? value.opacity : 1,
    label: typeof value.label === 'string' ? value.label : '',
  };
}

function parseSettings(value: unknown): PlanSettings {
  if (!isRecord(value)) {
    return { ...DEFAULT_SETTINGS };
  }

  return {
    gridSize: typeof value.gridSize === 'number' ? value.gridSize : DEFAULT_SETTINGS.gridSize,
    defaultWallHeight:
      typeof value.defaultWallHeight === 'number'
        ? value.defaultWallHeight
        : DEFAULT_SETTINGS.defaultWallHeight,
    defaultWallThickness:
      typeof value.defaultWallThickness === 'number'
        ? value.defaultWallThickness
        : DEFAULT_SETTINGS.defaultWallThickness,
    unit: value.unit === 'cm' ? 'cm' : 'm',
    showRoomLabels:
      typeof value.showRoomLabels === 'boolean' ? value.showRoomLabels : DEFAULT_SETTINGS.showRoomLabels,
    showDimensions:
      typeof value.showDimensions === 'boolean' ? value.showDimensions : DEFAULT_SETTINGS.showDimensions,
  };
}

function parseFloorPlan(value: unknown): FloorPlan {
  if (!isRecord(value)) {
    throw new ProjectFileError('Project plan is missing or invalid.');
  }

  const walls = Array.isArray(value.walls)
    ? value.walls.map((wall, index) => parseWall(wall, index))
    : [];
  const wallIds = new Set(walls.map((wall) => wall.id));
  const openings = Array.isArray(value.openings)
    ? value.openings
        .map((opening, index) => parseOpening(opening, index))
        .filter((opening) => wallIds.has(opening.wallId))
    : [];
  const items = Array.isArray(value.items)
    ? value.items.map((item, index) => parsePlacedItem(item, index))
    : [];
  const shapes = Array.isArray(value.shapes)
    ? value.shapes.map((shape, index) => parseCustomShape(shape, index))
    : [];

  return {
    name: typeof value.name === 'string' ? value.name : '',
    walls,
    openings,
    items,
    shapes,
    settings: parseSettings(value.settings),
  };
}

export function serializeProjectFile(plan: FloorPlan): ProjectFile {
  return {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    savedAt: new Date().toISOString(),
    plan,
  };
}

export function parseProjectFile(raw: unknown): FloorPlan {
  if (!isRecord(raw)) {
    throw new ProjectFileError('File is not a valid JSON object.');
  }
  if (raw.format !== PROJECT_FORMAT) {
    throw new ProjectFileError('Unsupported project format.');
  }
  const version = raw.version;
  if (version !== 1 && version !== 2 && version !== 3) {
    throw new ProjectFileError(`Unsupported project version: ${String(version)}.`);
  }

  return parseFloorPlan(raw.plan);
}

export function downloadProjectFile(plan: FloorPlan, fileName: string): void {
  const payload = serializeProjectFile(plan);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName.endsWith('.json') ? fileName : `${fileName}${PROJECT_FILE_EXTENSION}`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function readProjectFileFromInput(file: File): Promise<FloorPlan> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ProjectFileError('File is not valid JSON.');
  }

  try {
    return parseProjectFile(parsed);
  } catch (error) {
    if (error instanceof ProjectFileError && error.message === 'Unsupported project format.' && isRecord(parsed) && Array.isArray(parsed.walls)) {
      return parseFloorPlan(parsed);
    }
    throw error;
  }
}

export function defaultProjectFileName(planName?: string): string {
  const base = planName?.trim() || 'tjans-plan';
  const safe = base.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${safe || 'tjans-plan'}${PROJECT_FILE_EXTENSION}`;
}

export function projectDisplayName(fileName: string | null): string {
  if (!fileName) {
    return '';
  }
  return fileName.replace(/\.tjans\.json$/i, '').replace(/\.json$/i, '');
}
