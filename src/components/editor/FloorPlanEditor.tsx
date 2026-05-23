import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  canvasToWorld,
  useFloorPlanStore,
  worldToCanvas,
} from '../../store/floorPlanStore';
import type { Point2D, Wall } from '../../types/floorPlan';
import { wallLength } from '../../types/floorPlan';
import './FloorPlanEditor.css';

const PIXELS_PER_METER = 80;
const CANVAS_PADDING = 48;

function formatLength(length: number, unit: 'm' | 'cm'): string {
  if (unit === 'cm') {
    return `${Math.round(length * 100)} cm`;
  }
  return `${length.toFixed(2)} m`;
}

function buildGridLines(
  width: number,
  height: number,
  scale: number,
  offset: Point2D,
  gridSize: number,
): Array<{ x1: number; y1: number; x2: number; y2: number; major: boolean }> {
  const lines: Array<{ x1: number; y1: number; x2: number; y2: number; major: boolean }> = [];
  const worldLeft = (0 - offset.x) / scale;
  const worldRight = (width - offset.x) / scale;
  const worldTop = -(0 - offset.y) / scale;
  const worldBottom = -(height - offset.y) / scale;

  const startX = Math.floor(Math.min(worldLeft, worldRight) / gridSize) * gridSize;
  const endX = Math.ceil(Math.max(worldLeft, worldRight) / gridSize) * gridSize;
  const startY = Math.floor(Math.min(worldTop, worldBottom) / gridSize) * gridSize;
  const endY = Math.ceil(Math.max(worldTop, worldBottom) / gridSize) * gridSize;

  for (let x = startX; x <= endX; x += gridSize) {
    const canvasX = worldToCanvas({ x, y: 0 }, scale, offset).x;
    lines.push({
      x1: canvasX,
      y1: 0,
      x2: canvasX,
      y2: height,
      major: Math.abs(x % (gridSize * 2)) < 0.001,
    });
  }

  for (let y = startY; y <= endY; y += gridSize) {
    const canvasY = worldToCanvas({ x: 0, y }, scale, offset).y;
    lines.push({
      x1: 0,
      y1: canvasY,
      x2: width,
      y2: canvasY,
      major: Math.abs(y % (gridSize * 2)) < 0.001,
    });
  }

  return lines;
}

function WallLine({
  wall,
  scale,
  offset,
  selected,
  unit,
}: {
  wall: Wall;
  scale: number;
  offset: Point2D;
  selected: boolean;
  unit: 'm' | 'cm';
}) {
  const start = worldToCanvas(wall.start, scale, offset);
  const end = worldToCanvas(wall.end, scale, offset);
  const mid = {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
  };

  return (
    <g className={selected ? 'wall-group wall-group--selected' : 'wall-group'}>
      <line
        className="wall-line"
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        strokeWidth={Math.max(4, wall.thickness * scale)}
      />
      <text className="wall-label" x={mid.x} y={mid.y - 8} textAnchor="middle">
        {formatLength(wallLength(wall), unit)}
      </text>
    </g>
  );
}

export function FloorPlanEditor() {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  const [cursorWorld, setCursorWorld] = useState<Point2D | null>(null);

  const plan = useFloorPlanStore((state) => state.plan);
  const activeTool = useFloorPlanStore((state) => state.activeTool);
  const wallDraftStart = useFloorPlanStore((state) => state.wallDraftStart);
  const selectedWallId = useFloorPlanStore((state) => state.selectedWallId);
  const beginWall = useFloorPlanStore((state) => state.beginWall);
  const commitWall = useFloorPlanStore((state) => state.commitWall);
  const cancelWallDraft = useFloorPlanStore((state) => state.cancelWallDraft);
  const selectWall = useFloorPlanStore((state) => state.selectWall);
  const removeWall = useFloorPlanStore((state) => state.removeWall);

  const scale = PIXELS_PER_METER;
  const offset = useMemo(
    () => ({
      x: CANVAS_PADDING,
      y: size.height - CANVAS_PADDING,
    }),
    [size.height],
  );

  const gridLines = useMemo(
    () => buildGridLines(size.width, size.height, scale, offset, plan.settings.gridSize),
    [size.width, size.height, scale, offset, plan.settings.gridSize],
  );

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.max(width, 320), height: Math.max(height, 240) });
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelWallDraft();
      }
      if (event.key === 'Delete' && selectedWallId) {
        removeWall(selectedWallId);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cancelWallDraft, removeWall, selectedWallId]);

  const getWorldFromEvent = useCallback(
    (clientX: number, clientY: number): Point2D => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return canvasToWorld(
        { x: clientX - rect.left, y: clientY - rect.top },
        scale,
        offset,
        plan.settings.gridSize,
      );
    },
    [offset, plan.settings.gridSize, scale],
  );

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    const world = getWorldFromEvent(event.clientX, event.clientY);

    if (activeTool === 'wall') {
      if (!wallDraftStart) {
        beginWall(world);
      } else {
        commitWall(world);
      }
      return;
    }

    const hitWall = [...plan.walls]
      .reverse()
      .find((wall) => distanceToWall(world, wall) <= plan.settings.defaultWallThickness * 1.5);

    selectWall(hitWall?.id ?? null);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    setCursorWorld(getWorldFromEvent(event.clientX, event.clientY));
  };

  const draftEnd = wallDraftStart && cursorWorld ? cursorWorld : null;

  return (
    <section className="floor-plan-editor" ref={containerRef}>
      <header className="panel-header">
        <h2>{t('panels.plan2d')}</h2>
        <p className="panel-hint">
          {activeTool === 'wall' ? t('hints.wallTool') : t('hints.selectTool')}
        </p>
      </header>

      <svg
        className="floor-plan-canvas"
        width={size.width}
        height={size.height}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <rect className="canvas-bg" width={size.width} height={size.height} />

        {gridLines.map((line, index) => (
          <line
            key={`grid-${index}`}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            className={line.major ? 'grid-line grid-line--major' : 'grid-line'}
          />
        ))}

        <line
          className="axis-line axis-line--x"
          x1={offset.x}
          y1={offset.y}
          x2={size.width}
          y2={offset.y}
        />
        <line
          className="axis-line axis-line--y"
          x1={offset.x}
          y1={0}
          x2={offset.x}
          y2={size.height}
        />

        {plan.walls.map((wall) => (
          <WallLine
            key={wall.id}
            wall={wall}
            scale={scale}
            offset={offset}
            selected={wall.id === selectedWallId}
            unit={plan.settings.unit}
          />
        ))}

        {wallDraftStart && draftEnd && (
          <line
            className="wall-draft"
            x1={worldToCanvas(wallDraftStart, scale, offset).x}
            y1={worldToCanvas(wallDraftStart, scale, offset).y}
            x2={worldToCanvas(draftEnd, scale, offset).x}
            y2={worldToCanvas(draftEnd, scale, offset).y}
            strokeWidth={Math.max(3, plan.settings.defaultWallThickness * scale)}
          />
        )}

        {plan.walls.length === 0 && !wallDraftStart && (
          <text className="empty-hint" x={size.width / 2} y={size.height / 2} textAnchor="middle">
            {t('hints.emptyPlan')}
          </text>
        )}
      </svg>
    </section>
  );
}

function distanceToWall(point: Point2D, wall: Wall): number {
  const { start, end } = wall;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }
  const t = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq));
  const projX = start.x + t * dx;
  const projY = start.y + t * dy;
  return Math.hypot(point.x - projX, point.y - projY);
}
