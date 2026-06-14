import type { CatalogItemId } from '../types/catalog';
import type { Point2D } from '../types/floorPlan';

type LocalRect = {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  fill?: string;
  stroke?: string;
};

type LocalLine = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke?: string;
  strokeWidth?: number;
};

type LocalCircle = {
  cx: number;
  cy: number;
  r: number;
  fill?: string;
  stroke?: string;
};

export type ItemShape2D = {
  rects: LocalRect[];
  lines: LocalLine[];
  circles: LocalCircle[];
};

function sofaShape(width: number, depth: number): ItemShape2D {
  const arm = Math.min(0.16, width * 0.09);
  const back = Math.min(0.28, depth * 0.28);
  return {
    rects: [
      { x: -width / 2 + arm, y: -depth / 2 + back, w: width - arm * 2, h: depth - back, rx: 0.08, fill: '#4f46e5' },
      { x: -width / 2, y: -depth / 2, w: arm, h: depth, rx: 0.06, fill: '#4338ca' },
      { x: width / 2 - arm, y: -depth / 2, w: arm, h: depth, rx: 0.06, fill: '#4338ca' },
      { x: -width / 2 + arm, y: -depth / 2, w: width - arm * 2, h: back, rx: 0.06, fill: '#3730a3' },
      { x: -width / 2 + arm * 1.3, y: -depth / 2 + back + 0.05, w: (width - arm * 2.6) * 0.48, h: (depth - back) * 0.42, rx: 0.05, fill: '#818cf8' },
      { x: width / 2 - arm * 1.3 - (width - arm * 2.6) * 0.48, y: -depth / 2 + back + 0.05, w: (width - arm * 2.6) * 0.48, h: (depth - back) * 0.42, rx: 0.05, fill: '#a5b4fc' },
      { x: -width / 2 + arm * 1.5, y: -depth / 2 + back + 0.08, w: width - arm * 3, h: (depth - back) * 0.35, rx: 0.04, fill: '#6366f1' },
    ],
    lines: [
      { x1: -width / 2 + arm * 1.5, y1: -depth / 2 + back + 0.22, x2: width / 2 - arm * 1.5, y2: -depth / 2 + back + 0.22, stroke: '#312e81' },
    ],
    circles: [],
  };
}

function wardrobeShape(width: number, depth: number): ItemShape2D {
  return {
    rects: [
      { x: -width / 2, y: -depth / 2, w: width, h: 0.08, fill: '#475569' },
      { x: -width / 2, y: -depth / 2 + 0.08, w: width, h: depth - 0.14, fill: '#64748b', stroke: '#334155' },
      { x: -width / 2, y: depth / 2 - 0.06, w: width, h: 0.06, fill: '#334155' },
      { x: -width / 2 + 0.05, y: -depth / 2 + 0.12, w: width / 2 - 0.1, h: depth - 0.2, rx: 0.02, fill: '#94a3b8' },
      { x: 0.05, y: -depth / 2 + 0.12, w: width / 2 - 0.1, h: depth - 0.2, rx: 0.02, fill: '#cbd5e1' },
    ],
    lines: [
      { x1: 0, y1: -depth / 2 + 0.12, x2: 0, y2: depth / 2 - 0.08, stroke: '#334155', strokeWidth: 1.5 },
      { x1: -width / 2 + 0.12, y1: -depth / 2 + 0.2, x2: -width / 2 + 0.12, y2: depth / 2 - 0.12, stroke: '#475569' },
      { x1: width / 2 - 0.12, y1: -depth / 2 + 0.2, x2: width / 2 - 0.12, y2: depth / 2 - 0.12, stroke: '#475569' },
    ],
    circles: [
      { cx: -width * 0.12, cy: 0, r: 0.03, fill: '#e2e8f0' },
      { cx: width * 0.18, cy: 0, r: 0.03, fill: '#e2e8f0' },
    ],
  };
}

function bedShape(width: number, depth: number): ItemShape2D {
  const head = Math.min(0.28, depth * 0.2);
  return {
    rects: [
      { x: -width / 2, y: -depth / 2, w: width, h: depth, rx: 0.04, fill: '#6d28d9' },
      { x: -width / 2 + 0.06, y: -depth / 2 + head, w: width - 0.12, h: depth - head - 0.06, rx: 0.05, fill: '#ddd6fe' },
      { x: -width / 2 + 0.04, y: -depth / 2, w: width - 0.08, h: head, rx: 0.04, fill: '#5b21b6' },
      { x: -width / 2 + 0.18, y: -depth / 2 + head + 0.06, w: width - 0.36, h: 0.34, rx: 0.08, fill: '#ede9fe' },
      { x: -width / 2 + 0.28, y: -depth / 2 + head + 0.1, w: width - 0.56, h: 0.24, rx: 0.06, fill: '#f5f3ff' },
    ],
    lines: [],
    circles: [
      { cx: -width / 2 + 0.1, cy: -depth / 2 + 0.1, r: 0.035, fill: '#4c1d95' },
      { cx: width / 2 - 0.1, cy: -depth / 2 + 0.1, r: 0.035, fill: '#4c1d95' },
      { cx: -width / 2 + 0.1, cy: depth / 2 - 0.1, r: 0.035, fill: '#4c1d95' },
      { cx: width / 2 - 0.1, cy: depth / 2 - 0.1, r: 0.035, fill: '#4c1d95' },
    ],
  };
}

function chairShape(width: number, depth: number): ItemShape2D {
  const back = depth * 0.24;
  return {
    rects: [
      { x: -width / 2, y: -depth / 2 + back, w: width, h: depth - back, rx: 0.05, fill: '#10b981' },
      { x: -width / 2 + 0.03, y: -depth / 2 + back + 0.03, w: width - 0.06, h: depth - back - 0.06, rx: 0.04, fill: '#34d399' },
      { x: -width / 2, y: -depth / 2, w: width, h: back, rx: 0.04, fill: '#047857' },
    ],
    lines: [],
    circles: [
      { cx: -width / 2 + 0.06, cy: -depth / 2 + 0.06, r: 0.03, fill: '#065f46' },
      { cx: width / 2 - 0.06, cy: -depth / 2 + 0.06, r: 0.03, fill: '#065f46' },
      { cx: -width / 2 + 0.06, cy: depth / 2 - back - 0.06, r: 0.03, fill: '#065f46' },
      { cx: width / 2 - 0.06, cy: depth / 2 - back - 0.06, r: 0.03, fill: '#065f46' },
    ],
  };
}

function tableShape(width: number, depth: number, color = '#d97706'): ItemShape2D {
  const inset = Math.min(0.1, width * 0.08);
  return {
    rects: [
      { x: -width / 2, y: -depth / 2, w: width, h: depth, rx: 0.03, fill: color },
      { x: -width / 2 + inset * 0.6, y: -depth / 2 + inset * 0.6, w: width - inset * 1.2, h: depth - inset * 1.2, rx: 0.02, fill: '#fbbf24' },
    ],
    lines: [
      { x1: -width / 2 + inset, y1: -depth / 2 + inset, x2: -width / 2 + inset, y2: depth / 2 - inset, stroke: '#78350f' },
      { x1: width / 2 - inset, y1: -depth / 2 + inset, x2: width / 2 - inset, y2: depth / 2 - inset, stroke: '#78350f' },
      { x1: -width / 2 + inset, y1: -depth / 2 + inset, x2: width / 2 - inset, y2: -depth / 2 + inset, stroke: '#92400e' },
      { x1: -width / 2 + inset, y1: depth / 2 - inset, x2: width / 2 - inset, y2: depth / 2 - inset, stroke: '#92400e' },
    ],
    circles: [
      { cx: -width / 2 + inset, cy: -depth / 2 + inset, r: 0.04, fill: '#78350f' },
      { cx: width / 2 - inset, cy: -depth / 2 + inset, r: 0.04, fill: '#78350f' },
      { cx: -width / 2 + inset, cy: depth / 2 - inset, r: 0.04, fill: '#78350f' },
      { cx: width / 2 - inset, cy: depth / 2 - inset, r: 0.04, fill: '#78350f' },
    ],
  };
}

function kitchenShape(width: number, depth: number, island = false): ItemShape2D {
  return {
    rects: [
      { x: -width / 2, y: -depth / 2, w: width, h: 0.1, fill: '#475569' },
      { x: -width / 2, y: -depth / 2 + 0.1, w: width, h: depth - 0.17, fill: '#94a3b8', stroke: '#475569' },
      { x: -width / 2 + 0.03, y: -depth / 2 + 0.13, w: width - 0.06, h: depth * 0.32, fill: '#f1f5f9' },
      { x: -width / 2 + 0.05, y: depth / 2 - 0.12, w: width - 0.1, h: 0.07, fill: '#64748b' },
    ],
    lines: island
      ? [{ x1: -width * 0.15, y1: -depth / 2 + 0.13, x2: width * 0.15, y2: -depth / 2 + 0.13, stroke: '#cbd5e1' }]
      : [
          { x1: -width / 4, y1: -depth / 2 + 0.13, x2: -width / 4, y2: -depth / 2 + depth * 0.32, stroke: '#cbd5e1' },
          { x1: width / 4, y1: -depth / 2 + 0.13, x2: width / 4, y2: -depth / 2 + depth * 0.32, stroke: '#cbd5e1' },
          { x1: 0, y1: -depth / 2 + 0.13, x2: 0, y2: -depth / 2 + depth * 0.32, stroke: '#e2e8f0' },
        ],
    circles: [],
  };
}

function toiletShape(width: number, depth: number): ItemShape2D {
  return {
    rects: [
      { x: -width * 0.35, y: -depth * 0.1, w: width * 0.7, h: depth * 0.55, rx: 0.12, fill: '#f8fafc', stroke: '#94a3b8' },
      { x: -width * 0.22, y: -depth * 0.35, w: width * 0.44, h: depth * 0.28, rx: 0.06, fill: '#e2e8f0' },
    ],
    lines: [],
    circles: [{ cx: 0, cy: depth * 0.18, r: width * 0.16, fill: '#e0f2fe', stroke: '#94a3b8' }],
  };
}

function sinkShape(width: number, depth: number): ItemShape2D {
  return {
    rects: [
      { x: -width / 2, y: -depth / 2, w: width, h: depth, rx: 0.05, fill: '#f8fafc', stroke: '#94a3b8' },
      { x: -width / 2 + 0.04, y: -depth / 2 + 0.04, w: width - 0.08, h: depth * 0.35, fill: '#e2e8f0' },
    ],
    lines: [],
    circles: [
      { cx: 0, cy: depth * 0.08, r: width * 0.22, fill: '#cbd5e1', stroke: '#64748b' },
      { cx: 0, cy: -depth * 0.28, r: 0.035, fill: '#94a3b8' },
    ],
  };
}

function bathtubShape(width: number, depth: number): ItemShape2D {
  return {
    rects: [
      { x: -width / 2, y: -depth / 2, w: width, h: depth, rx: 0.22, fill: '#e2e8f0', stroke: '#94a3b8' },
      { x: -width / 2 + 0.1, y: -depth / 2 + 0.1, w: width - 0.2, h: depth - 0.2, rx: 0.18, fill: '#bae6fd' },
      { x: -width / 2 + 0.04, y: -depth / 2 + 0.04, w: width - 0.08, h: 0.06, fill: '#f8fafc' },
    ],
    lines: [],
    circles: [{ cx: width * 0.18, cy: -depth / 2 + 0.08, r: 0.025, fill: '#94a3b8' }],
  };
}

function showerShape(width: number, depth: number): ItemShape2D {
  return {
    rects: [
      { x: -width / 2, y: -depth / 2, w: width, h: depth, fill: '#cbd5e1', stroke: '#64748b' },
      { x: -width / 2 + 0.06, y: -depth / 2 + 0.06, w: width - 0.12, h: depth - 0.12, fill: '#e0f2fe' },
    ],
    lines: [
      { x1: -width / 2 + 0.12, y1: -depth / 2 + 0.12, x2: width / 2 - 0.12, y2: depth / 2 - 0.12, stroke: '#7dd3fc' },
      { x1: width / 2 - 0.12, y1: -depth / 2 + 0.12, x2: -width / 2 + 0.12, y2: depth / 2 - 0.12, stroke: '#7dd3fc' },
      { x1: 0, y1: -depth / 2 + 0.12, x2: 0, y2: depth / 2 - 0.12, stroke: '#bae6fd' },
    ],
    circles: [{ cx: 0, cy: 0, r: 0.04, fill: '#64748b' }],
  };
}

function defaultShape(width: number, depth: number, fill: string): ItemShape2D {
  return {
    rects: [{ x: -width / 2, y: -depth / 2, w: width, h: depth, rx: 0.04, fill }],
    lines: [],
    circles: [],
  };
}

export function getItemShape2D(catalogId: CatalogItemId, width: number, depth: number): ItemShape2D {
  switch (catalogId) {
    case 'sofa':
      return sofaShape(width, depth);
    case 'wardrobe':
      return wardrobeShape(width, depth);
    case 'bed-double':
    case 'bed-single':
      return bedShape(width, depth);
    case 'chair':
      return chairShape(width, depth);
    case 'dining-table':
      return tableShape(width, depth);
    case 'desk':
      return tableShape(width, depth, '#b45309');
    case 'kitchen-counter':
      return kitchenShape(width, depth);
    case 'kitchen-island':
      return kitchenShape(width, depth, true);
    case 'toilet':
      return toiletShape(width, depth);
    case 'sink':
      return sinkShape(width, depth);
    case 'bathtub':
      return bathtubShape(width, depth);
    case 'shower':
      return showerShape(width, depth);
    default:
      return defaultShape(width, depth, '#64748b');
  }
}

export function localToWorld(
  local: Point2D,
  center: { x: number; y: number },
  rotation: number,
): Point2D {
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  return {
    x: center.x + local.x * cos - local.y * sin,
    y: center.y + local.x * sin + local.y * cos,
  };
}
