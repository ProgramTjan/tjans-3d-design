import { create } from 'zustand';
import { detectRooms } from '../lib/rooms';
import {
  itemContainsPoint,
  moveWallEndpoint,
  openingPositionFromPoint,
  translateWall,
} from '../lib/dragHelpers';
import {
  distanceToWall,
  openingFitsOnWall,
  projectPointOnWall,
  snapToWallEndpoints,
} from '../lib/geometry';
import type { CatalogItemId } from '../types/catalog';
import { getCatalogItem } from '../types/catalog';
import {
  wallDefaultBottomColor,
  wallDefaultColor,
} from '../lib/materials3d';
import { createShapeFromPreset, createShapeFromRect, SHAPE_PRESET_BY_ID, shapeContainsPoint } from '../types/shapePresets';
import type {
  CustomShape,
  FloorPlan,
  Opening,
  PlacedItem,
  PlanSettings,
  Point2D,
  Room,
  Selection,
  Wall,
} from '../types/floorPlan';
import {
  clonePlan,
  createEmptyPlan,
  snapPoint,
  snapToGrid,
  wallLength,
} from '../types/floorPlan';

export type Tool = 'select' | 'wall' | 'pan' | 'place' | 'shape';

export type Viewport = {
  scale: number;
  offset: Point2D;
};

const HISTORY_LIMIT = 50;
export const BASE_SCALE = 80;
export const CANVAS_PADDING = 48;

export type FloorPlanState = {
  plan: FloorPlan;
  rooms: Room[];
  activeTool: Tool;
  activeCatalogItem: CatalogItemId | null;
  activeShapePreset: string;
  wallDraftStart: Point2D | null;
  shapeDraftStart: Point2D | null;
  selection: Selection;
  projectFileName: string | null;
  viewport: Viewport;
  historyPast: FloorPlan[];
  historyFuture: FloorPlan[];
  dragSnapshot: FloorPlan | null;
  setActiveTool: (tool: Tool) => void;
  setActiveCatalogItem: (catalogId: CatalogItemId | null) => void;
  select: (selection: Selection) => void;
  clearSelection: () => void;
  beginWall: (point: Point2D) => void;
  commitWall: (point: Point2D) => void;
  cancelWallDraft: () => void;
  placeOpeningOnWall: (wallId: string, point: Point2D) => void;
  placeItemAt: (point: Point2D) => void;
  removeSelection: () => void;
  updateSettings: (settings: Partial<PlanSettings>) => void;
  updateSelectedItem: (updates: Partial<Pick<PlacedItem, 'width' | 'depth' | 'height' | 'rotation'>>) => void;
  updateSelectedWall: (updates: Partial<Pick<Wall, 'height' | 'thickness' | 'color' | 'colorBottom'>>) => void;
  updateSelectedShape: (updates: Partial<CustomShape>) => void;
  rotateSelectedItem: (delta: number) => void;
  rotateSelectedShape: (delta: number) => void;
  setActiveShapePreset: (presetId: string) => void;
  beginShape: (point: Point2D) => void;
  commitShape: (point: Point2D) => void;
  placeShapeAt: (point: Point2D) => void;
  cancelShapeDraft: () => void;
  resetPlan: () => void;
  loadPlan: (plan: FloorPlan, fileName?: string | null) => void;
  loadExample: (plan: FloorPlan, name: string) => void;
  setProjectFileName: (fileName: string | null) => void;
  undo: () => void;
  redo: () => void;
  panBy: (delta: Point2D) => void;
  zoomAt: (factor: number, anchor: Point2D) => void;
  resetViewport: () => void;
  setCanvasHeight: (height: number) => void;
  beginDrag: () => void;
  commitDrag: () => void;
  cancelDrag: () => void;
  moveItemDuringDrag: (itemId: string, position: Point2D) => void;
  moveWallEndDuringDrag: (wallId: string, end: 'start' | 'end', point: Point2D) => void;
  moveWallDuringDrag: (wallId: string, delta: Point2D) => void;
  moveOpeningDuringDrag: (openingId: string, point: Point2D) => void;
  moveShapeDuringDrag: (shapeId: string, position: Point2D) => void;
};

function createId(): string {
  return crypto.randomUUID();
}

function hasMinimumWallLength(start: Point2D, end: Point2D, gridSize: number): boolean {
  return Math.hypot(end.x - start.x, end.y - start.y) >= gridSize * 0.5;
}

function withHistory(
  state: FloorPlanState,
  nextPlan: FloorPlan,
  extra: Partial<FloorPlanState> = {},
): Partial<FloorPlanState> {
  const past = [...state.historyPast, clonePlan(state.plan)].slice(-HISTORY_LIMIT);
  return {
    plan: nextPlan,
    rooms: detectRooms(nextPlan.walls),
    historyPast: past,
    historyFuture: [],
    ...extra,
  };
}

function replacePlan(_state: FloorPlanState, nextPlan: FloorPlan, extra: Partial<FloorPlanState> = {}) {
  return {
    plan: nextPlan,
    rooms: detectRooms(nextPlan.walls),
    ...extra,
  };
}

export const useFloorPlanStore = create<FloorPlanState>((set, get) => ({
  plan: createEmptyPlan(),
  rooms: [],
  activeTool: 'wall',
  activeCatalogItem: null,
  activeShapePreset: 'floor-zone',
  wallDraftStart: null,
  shapeDraftStart: null,
  selection: null,
  projectFileName: null,
  viewport: { scale: BASE_SCALE, offset: { x: CANVAS_PADDING, y: CANVAS_PADDING } },
  historyPast: [],
  historyFuture: [],
  dragSnapshot: null,

  setActiveTool: (tool) =>
    set({
      activeTool: tool,
      wallDraftStart: null,
      shapeDraftStart: null,
      activeCatalogItem: tool === 'place' ? get().activeCatalogItem : get().activeCatalogItem,
      selection: tool === 'select' ? get().selection : null,
    }),

  setActiveShapePreset: (presetId) =>
    set({
      activeShapePreset: presetId,
      activeTool: 'shape',
      selection: null,
    }),

  setActiveCatalogItem: (catalogId) =>
    set({
      activeCatalogItem: catalogId,
      activeTool: catalogId ? 'place' : get().activeTool,
      selection: null,
    }),

  select: (selection) => set({ selection, wallDraftStart: null, shapeDraftStart: null }),

  clearSelection: () => set({ selection: null }),

  beginWall: (point) => {
    const { plan } = get();
    const snapped = snapPoint(
      snapToWallEndpoints(point, plan.walls),
      plan.settings.gridSize,
    );
    set({ wallDraftStart: snapped, selection: null });
  },

  commitWall: (point) => {
    const state = get();
    const { wallDraftStart, plan } = state;
    if (!wallDraftStart) return;

    const end = snapPoint(
      snapToWallEndpoints(point, plan.walls),
      plan.settings.gridSize,
    );
    if (!hasMinimumWallLength(wallDraftStart, end, plan.settings.gridSize)) {
      set({ wallDraftStart: null });
      return;
    }

    const wall: Wall = {
      id: createId(),
      start: wallDraftStart,
      end,
      thickness: plan.settings.defaultWallThickness,
      height: plan.settings.defaultWallHeight,
      color: wallDefaultColor,
      colorBottom: wallDefaultBottomColor,
    };

    const nextPlan: FloorPlan = {
      ...plan,
      walls: [...plan.walls, wall],
    };

    set(withHistory(state, nextPlan, {
      wallDraftStart: null,
      selection: { type: 'wall', id: wall.id },
    }));
  },

  cancelWallDraft: () => set({ wallDraftStart: null }),

  beginShape: (point) => {
    const { plan, activeShapePreset } = get();
    const preset = SHAPE_PRESET_BY_ID[activeShapePreset];
    if (!preset) return;
    if (preset.kind === 'circle') {
      const snapped = snapPoint(point, plan.settings.gridSize);
      const shape = createShapeFromPreset(activeShapePreset, snapped);
      if (!shape) return;
      const nextPlan = { ...plan, shapes: [...plan.shapes, shape] };
      set(withHistory(get(), nextPlan, { selection: { type: 'shape', id: shape.id } }));
      return;
    }
    const snapped = snapPoint(point, plan.settings.gridSize);
    set({ shapeDraftStart: snapped, selection: null });
  },

  commitShape: (point) => {
    const state = get();
    const { shapeDraftStart, plan, activeShapePreset } = state;
    const preset = SHAPE_PRESET_BY_ID[activeShapePreset];
    if (!shapeDraftStart || !preset) return;
    const end = snapPoint(point, plan.settings.gridSize);
    const shape = createShapeFromRect(shapeDraftStart, end, preset);
    const nextPlan = { ...plan, shapes: [...plan.shapes, shape] };
    set(withHistory(state, nextPlan, {
      shapeDraftStart: null,
      selection: { type: 'shape', id: shape.id },
    }));
  },

  placeShapeAt: (point) => {
    const state = get();
    const preset = SHAPE_PRESET_BY_ID[state.activeShapePreset];
    if (!preset) return;
    const snapped = snapPoint(point, state.plan.settings.gridSize);
    const shape = createShapeFromPreset(state.activeShapePreset, snapped);
    if (!shape) return;
    const nextPlan = { ...state.plan, shapes: [...state.plan.shapes, shape] };
    set(withHistory(state, nextPlan, { selection: { type: 'shape', id: shape.id } }));
  },

  cancelShapeDraft: () => set({ shapeDraftStart: null }),

  placeOpeningOnWall: (wallId, point) => {
    const state = get();
    const catalog = state.activeCatalogItem ? getCatalogItem(state.activeCatalogItem) : null;
    if (!catalog || catalog.placement !== 'wall' || !catalog.openingKind) return;

    const wall = state.plan.walls.find((candidate) => candidate.id === wallId);
    if (!wall) return;

    const projection = projectPointOnWall(point, wall);
    if (!projection) return;

    const opening: Opening = {
      id: createId(),
      wallId,
      catalogId: catalog.id,
      kind: catalog.openingKind,
      position: projection.t,
      width: catalog.width,
      height: catalog.height,
      sillHeight: catalog.sillHeight ?? 0,
    };

    if (!openingFitsOnWall(wall, opening, state.plan.openings)) return;

    const nextPlan: FloorPlan = {
      ...state.plan,
      openings: [...state.plan.openings, opening],
    };

    set(withHistory(state, nextPlan, {
      selection: { type: 'opening', id: opening.id },
    }));
  },

  placeItemAt: (point) => {
    const state = get();
    const catalog = state.activeCatalogItem ? getCatalogItem(state.activeCatalogItem) : null;
    if (!catalog || catalog.placement !== 'floor') return;

    const snapped = snapPoint(point, state.plan.settings.gridSize);
    const item: PlacedItem = {
      id: createId(),
      catalogId: catalog.id,
      position: snapped,
      rotation: 0,
      width: catalog.width,
      depth: catalog.depth,
      height: catalog.height,
    };

    const nextPlan: FloorPlan = {
      ...state.plan,
      items: [...state.plan.items, item],
    };

    set(withHistory(state, nextPlan, {
      selection: { type: 'item', id: item.id },
    }));
  },

  removeSelection: () => {
    const state = get();
    const { selection, plan } = state;
    if (!selection) return;

    let nextPlan = plan;
    if (selection.type === 'wall') {
      nextPlan = {
        ...plan,
        walls: plan.walls.filter((wall) => wall.id !== selection.id),
        openings: plan.openings.filter((opening) => opening.wallId !== selection.id),
      };
    } else if (selection.type === 'opening') {
      nextPlan = {
        ...plan,
        openings: plan.openings.filter((opening) => opening.id !== selection.id),
      };
    } else if (selection.type === 'shape') {
      nextPlan = {
        ...plan,
        shapes: plan.shapes.filter((shape) => shape.id !== selection.id),
      };
    } else {
      nextPlan = {
        ...plan,
        items: plan.items.filter((item) => item.id !== selection.id),
      };
    }

    set(withHistory(state, nextPlan, { selection: null }));
  },

  updateSettings: (settings) => {
    const state = get();
    const nextPlan: FloorPlan = {
      ...state.plan,
      settings: { ...state.plan.settings, ...settings },
    };
    set(replacePlan(state, nextPlan));
  },

  updateSelectedItem: (updates) => {
    const state = get();
    if (state.selection?.type !== 'item') return;
    const nextPlan: FloorPlan = {
      ...state.plan,
      items: state.plan.items.map((item) =>
        item.id === state.selection?.id ? { ...item, ...updates } : item,
      ),
    };
    set(withHistory(state, nextPlan));
  },

  updateSelectedWall: (updates) => {
    const state = get();
    if (state.selection?.type !== 'wall') return;
    const nextPlan: FloorPlan = {
      ...state.plan,
      walls: state.plan.walls.map((wall) =>
        wall.id === state.selection?.id ? { ...wall, ...updates } : wall,
      ),
    };
    set(withHistory(state, nextPlan));
  },

  updateSelectedShape: (updates) => {
    const state = get();
    if (state.selection?.type !== 'shape') return;
    const nextPlan: FloorPlan = {
      ...state.plan,
      shapes: state.plan.shapes.map((shape) =>
        shape.id === state.selection?.id ? { ...shape, ...updates } : shape,
      ),
    };
    set(withHistory(state, nextPlan));
  },

  rotateSelectedShape: (delta) => {
    const state = get();
    if (state.selection?.type !== 'shape') return;
    const nextPlan: FloorPlan = {
      ...state.plan,
      shapes: state.plan.shapes.map((shape) =>
        shape.id === state.selection?.id
          ? { ...shape, rotation: shape.rotation + delta }
          : shape,
      ),
    };
    set(withHistory(state, nextPlan));
  },

  rotateSelectedItem: (delta) => {
    const state = get();
    if (state.selection?.type !== 'item') return;
    const nextPlan: FloorPlan = {
      ...state.plan,
      items: state.plan.items.map((item) =>
        item.id === state.selection?.id
          ? { ...item, rotation: item.rotation + delta }
          : item,
      ),
    };
    set(withHistory(state, nextPlan));
  },

  resetPlan: () =>
    set({
      plan: createEmptyPlan(),
      rooms: [],
      wallDraftStart: null,
      shapeDraftStart: null,
      selection: null,
      projectFileName: null,
      historyPast: [],
      historyFuture: [],
    }),

  loadPlan: (plan, fileName = null) =>
    set({
      ...replacePlan(get(), plan),
      wallDraftStart: null,
      shapeDraftStart: null,
      selection: null,
      projectFileName: fileName,
      historyPast: [],
      historyFuture: [],
    }),

  loadExample: (plan, name) =>
    set({
      ...replacePlan(get(), { ...clonePlan(plan), name }),
      wallDraftStart: null,
      shapeDraftStart: null,
      selection: null,
      projectFileName: null,
      historyPast: [],
      historyFuture: [],
    }),

  setProjectFileName: (fileName) => set({ projectFileName: fileName }),

  undo: () => {
    const state = get();
    const previous = state.historyPast.at(-1);
    if (!previous) return;
    set({
      plan: previous,
      rooms: detectRooms(previous.walls),
      historyPast: state.historyPast.slice(0, -1),
      historyFuture: [clonePlan(state.plan), ...state.historyFuture].slice(0, HISTORY_LIMIT),
      selection: null,
      wallDraftStart: null,
    });
  },

  redo: () => {
    const state = get();
    const next = state.historyFuture[0];
    if (!next) return;
    set({
      plan: next,
      rooms: detectRooms(next.walls),
      historyFuture: state.historyFuture.slice(1),
      historyPast: [...state.historyPast, clonePlan(state.plan)].slice(-HISTORY_LIMIT),
      selection: null,
      wallDraftStart: null,
    });
  },

  panBy: (delta) =>
    set((state) => ({
      viewport: {
        ...state.viewport,
        offset: {
          x: state.viewport.offset.x + delta.x,
          y: state.viewport.offset.y + delta.y,
        },
      },
    })),

  zoomAt: (factor, anchor) =>
    set((state) => {
      const nextScale = Math.min(240, Math.max(20, state.viewport.scale * factor));
      const worldBefore = canvasToWorld(anchor, state.viewport);
      const nextOffset = {
        x: anchor.x - worldBefore.x * nextScale,
        y: anchor.y + worldBefore.y * nextScale,
      };
      return {
        viewport: {
          scale: nextScale,
          offset: nextOffset,
        },
      };
    }),

  resetViewport: () =>
    set((state) => ({
      viewport: {
        scale: BASE_SCALE,
        offset: {
          x: CANVAS_PADDING,
          y: state.viewport.offset.y,
        },
      },
    })),

  setCanvasHeight: (height) =>
    set((state) => ({
      viewport: {
        ...state.viewport,
        offset: {
          x: state.viewport.offset.x,
          y: height - CANVAS_PADDING,
        },
      },
    })),

  beginDrag: () => {
    const state = get();
    if (state.dragSnapshot) return;
    set({ dragSnapshot: clonePlan(state.plan) });
  },

  commitDrag: () => {
    const state = get();
    if (!state.dragSnapshot) return;
    const snapshot = state.dragSnapshot;
    if (JSON.stringify(snapshot) === JSON.stringify(state.plan)) {
      set({ dragSnapshot: null });
      return;
    }
    set({
      ...withHistory({ ...state, plan: snapshot }, state.plan, {}),
      dragSnapshot: null,
      rooms: detectRooms(state.plan.walls),
    });
  },

  cancelDrag: () => {
    const state = get();
    if (!state.dragSnapshot) return;
    set({
      plan: state.dragSnapshot,
      rooms: detectRooms(state.dragSnapshot.walls),
      dragSnapshot: null,
    });
  },

  moveItemDuringDrag: (itemId, position) => {
    const state = get();
    const snapped = snapPoint(position, state.plan.settings.gridSize);
    set({
      plan: {
        ...state.plan,
        items: state.plan.items.map((item) =>
          item.id === itemId ? { ...item, position: snapped } : item,
        ),
      },
    });
  },

  moveWallEndDuringDrag: (wallId, end, point) => {
    const state = get();
    const wall = state.plan.walls.find((candidate) => candidate.id === wallId);
    if (!wall) return;
    const updated = moveWallEndpoint(wall, end, point, state.plan.walls, state.plan.settings.gridSize);
    if (wallLength(updated) < state.plan.settings.gridSize * 0.5) return;
    set({
      plan: {
        ...state.plan,
        walls: state.plan.walls.map((candidate) =>
          candidate.id === wallId ? updated : candidate,
        ),
      },
      rooms: detectRooms(
        state.plan.walls.map((candidate) => (candidate.id === wallId ? updated : candidate)),
      ),
    });
  },

  moveWallDuringDrag: (wallId, delta) => {
    const state = get();
    set({
      plan: {
        ...state.plan,
        walls: state.plan.walls.map((wall) =>
          wall.id === wallId ? translateWall(wall, delta) : wall,
        ),
      },
      rooms: detectRooms(
        state.plan.walls.map((wall) => (wall.id === wallId ? translateWall(wall, delta) : wall)),
      ),
    });
  },

  moveOpeningDuringDrag: (openingId, point) => {
    const state = get();
    const opening = state.plan.openings.find((candidate) => candidate.id === openingId);
    if (!opening) return;
    const wall = state.plan.walls.find((candidate) => candidate.id === opening.wallId);
    if (!wall) return;
    const position = openingPositionFromPoint(wall, point, opening.width);
    const candidate = { ...opening, position };
    if (!openingFitsOnWall(wall, candidate, state.plan.openings)) return;
    set({
      plan: {
        ...state.plan,
        openings: state.plan.openings.map((entry) =>
          entry.id === openingId ? candidate : entry,
        ),
      },
    });
  },

  moveShapeDuringDrag: (shapeId, position) => {
    const state = get();
    const snapped = snapPoint(position, state.plan.settings.gridSize);
    set({
      plan: {
        ...state.plan,
        shapes: state.plan.shapes.map((shape) =>
          shape.id === shapeId ? { ...shape, position: snapped } : shape,
        ),
      },
    });
  },
}));

export function findShapeAtPoint(
  point: Point2D,
  shapes: CustomShape[],
): CustomShape | null {
  return (
    [...shapes]
      .reverse()
      .find((shape) => shapeContainsPoint(shape, point)) ?? null
  );
}

export function worldToCanvas(point: Point2D, viewport: Viewport): Point2D {
  return {
    x: point.x * viewport.scale + viewport.offset.x,
    y: -point.y * viewport.scale + viewport.offset.y,
  };
}

export function canvasToWorld(point: Point2D, viewport: Viewport): Point2D {
  return {
    x: (point.x - viewport.offset.x) / viewport.scale,
    y: -(point.y - viewport.offset.y) / viewport.scale,
  };
}

export function canvasToWorldSnapped(
  point: Point2D,
  viewport: Viewport,
  gridSize: number,
): Point2D {
  const world = canvasToWorld(point, viewport);
  return {
    x: snapToGrid(world.x, gridSize),
    y: snapToGrid(world.y, gridSize),
  };
}

export function findWallAtPoint(point: Point2D, walls: Wall[], tolerance = 0.2): Wall | null {
  return (
    [...walls]
      .reverse()
      .find((wall) => distanceToWall(point, wall) <= tolerance) ?? null
  );
}

export function findItemAtPoint(
  point: Point2D,
  items: PlacedItem[],
): PlacedItem | null {
  return (
    [...items]
      .reverse()
      .find((item) => itemContainsPoint(item, point)) ?? null
  );
}

export function findOpeningAtPoint(
  point: Point2D,
  openings: Opening[],
  walls: Wall[],
  tolerance = 0.25,
): Opening | null {
  return (
    [...openings]
      .reverse()
      .find((opening) => {
        const wall = walls.find((candidate) => candidate.id === opening.wallId);
        if (!wall) return false;
        const center = projectPointOnWall(point, wall);
        if (!center) return false;
        const openingPoint = projectPointOnWall(
          {
            x: wall.start.x + (wall.end.x - wall.start.x) * opening.position,
            y: wall.start.y + (wall.end.y - wall.start.y) * opening.position,
          },
          wall,
        );
        if (!openingPoint) return false;
        return Math.hypot(point.x - openingPoint.point.x, point.y - openingPoint.point.y) <= tolerance;
      }) ?? null
  );
}
