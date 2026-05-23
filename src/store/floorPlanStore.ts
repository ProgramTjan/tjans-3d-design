import { create } from 'zustand';
import type { FloorPlan, Point2D, Wall } from '../types/floorPlan';
import {
  createEmptyPlan,
  snapPoint,
  snapToGrid,
} from '../types/floorPlan';

export type Tool = 'select' | 'wall';

type FloorPlanState = {
  plan: FloorPlan;
  activeTool: Tool;
  wallDraftStart: Point2D | null;
  selectedWallId: string | null;
  setActiveTool: (tool: Tool) => void;
  selectWall: (wallId: string | null) => void;
  beginWall: (point: Point2D) => void;
  updateWallDraft: (point: Point2D) => void;
  commitWall: (point: Point2D) => void;
  cancelWallDraft: () => void;
  removeWall: (wallId: string) => void;
  resetPlan: () => void;
};

function createWallId(): string {
  return crypto.randomUUID();
}

function hasMinimumWallLength(start: Point2D, end: Point2D, gridSize: number): boolean {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  return Math.hypot(dx, dy) >= gridSize * 0.5;
}

export const useFloorPlanStore = create<FloorPlanState>((set, get) => ({
  plan: createEmptyPlan(),
  activeTool: 'wall',
  wallDraftStart: null,
  selectedWallId: null,

  setActiveTool: (tool) =>
    set({
      activeTool: tool,
      wallDraftStart: null,
      selectedWallId: tool === 'select' ? get().selectedWallId : null,
    }),

  selectWall: (wallId) => set({ selectedWallId: wallId }),

  beginWall: (point) => {
    const { plan } = get();
    const snapped = snapPoint(point, plan.settings.gridSize);
    set({ wallDraftStart: snapped, selectedWallId: null });
  },

  updateWallDraft: (point) => {
    const { wallDraftStart, plan } = get();
    if (!wallDraftStart) return;
    const snapped = snapPoint(point, plan.settings.gridSize);
    if (snapped.x === wallDraftStart.x && snapped.y === wallDraftStart.y) return;
    set({ wallDraftStart });
  },

  commitWall: (point) => {
    const { wallDraftStart, plan } = get();
    if (!wallDraftStart) return;

    const end = snapPoint(point, plan.settings.gridSize);
    if (!hasMinimumWallLength(wallDraftStart, end, plan.settings.gridSize)) {
      set({ wallDraftStart: null });
      return;
    }

    const wall: Wall = {
      id: createWallId(),
      start: wallDraftStart,
      end,
      thickness: plan.settings.defaultWallThickness,
      height: plan.settings.defaultWallHeight,
    };

    set({
      plan: {
        ...plan,
        walls: [...plan.walls, wall],
        openings: plan.openings.filter((opening) => opening.wallId !== wall.id),
      },
      wallDraftStart: null,
      selectedWallId: wall.id,
    });
  },

  cancelWallDraft: () => set({ wallDraftStart: null }),

  removeWall: (wallId) =>
    set((state) => ({
      selectedWallId: state.selectedWallId === wallId ? null : state.selectedWallId,
      plan: {
        ...state.plan,
        walls: state.plan.walls.filter((wall) => wall.id !== wallId),
        openings: state.plan.openings.filter((opening) => opening.wallId !== wallId),
      },
    })),

  resetPlan: () =>
    set({
      plan: createEmptyPlan(),
      wallDraftStart: null,
      selectedWallId: null,
    }),
}));

export function worldToCanvas(point: Point2D, scale: number, offset: Point2D): Point2D {
  return {
    x: point.x * scale + offset.x,
    y: -point.y * scale + offset.y,
  };
}

export function canvasToWorld(point: Point2D, scale: number, offset: Point2D, gridSize: number): Point2D {
  const raw = {
    x: (point.x - offset.x) / scale,
    y: -(point.y - offset.y) / scale,
  };
  return {
    x: snapToGrid(raw.x, gridSize),
    y: snapToGrid(raw.y, gridSize),
  };
}
