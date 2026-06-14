import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getCatalogItem } from '../../types/catalog';
import { findWallHandleAtPoint } from '../../lib/dragHelpers';
import { getItemShape2D } from '../../lib/itemShapes2d';
import { itemCorners, pointOnWall, wallAngle } from '../../lib/geometry';
import {
  canvasToWorld,
  canvasToWorldSnapped,
  findItemAtPoint,
  findOpeningAtPoint,
  findShapeAtPoint,
  findWallAtPoint,
  useFloorPlanStore,
  worldToCanvas,
  type Viewport,
} from '../../store/floorPlanStore';
import type { CatalogItemId } from '../../types/catalog';
import type { CustomShape, Opening, PlacedItem, Point2D, Room, Wall } from '../../types/floorPlan';
import { formatArea, formatLength, wallLength } from '../../types/floorPlan';
import './FloorPlanEditor.css';

function buildGridLines(
  width: number,
  height: number,
  viewport: Viewport,
  gridSize: number,
) {
  const { scale, offset } = viewport;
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
    const canvasX = worldToCanvas({ x, y: 0 }, viewport).x;
    lines.push({ x1: canvasX, y1: 0, x2: canvasX, y2: height, major: Math.abs(x % (gridSize * 2)) < 0.001 });
  }

  for (let y = startY; y <= endY; y += gridSize) {
    const canvasY = worldToCanvas({ x: 0, y }, viewport).y;
    lines.push({ x1: 0, y1: canvasY, x2: width, y2: canvasY, major: Math.abs(y % (gridSize * 2)) < 0.001 });
  }

  return lines;
}

function WallShape({
  wall,
  viewport,
  selected,
  showDimensions,
  unit,
}: {
  wall: Wall;
  viewport: Viewport;
  selected: boolean;
  showDimensions: boolean;
  unit: 'm' | 'cm';
}) {
  const start = worldToCanvas(wall.start, viewport);
  const end = worldToCanvas(wall.end, viewport);
  const mid = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };

  return (
    <g className={selected ? 'wall-group wall-group--selected' : 'wall-group'}>
      <line
        className="wall-line"
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        strokeWidth={Math.max(4, wall.thickness * viewport.scale)}
      />
      {showDimensions && (
        <text className="wall-label" x={mid.x} y={mid.y - 8} textAnchor="middle">
          {formatLength(wallLength(wall), unit)}
        </text>
      )}
    </g>
  );
}

function OpeningShape({
  opening,
  wall,
  viewport,
  selected,
}: {
  opening: Opening;
  wall: Wall;
  viewport: Viewport;
  selected: boolean;
}) {
  const catalog = getCatalogItem(opening.catalogId);
  const center = pointOnWall(wall, opening.position);
  const canvas = worldToCanvas(center, viewport);
  const angleDeg = (wallAngle(wall) * 180) / Math.PI;
  const widthPx = opening.width * viewport.scale;
  const depthPx = Math.max(8, wall.thickness * viewport.scale * 1.5);

  return (
    <g
      className={selected ? 'opening-group opening-group--selected' : 'opening-group'}
      transform={`translate(${canvas.x} ${canvas.y}) rotate(${-angleDeg})`}
    >
      <rect
        x={-widthPx / 2}
        y={-depthPx / 2}
        width={widthPx}
        height={depthPx}
        fill={catalog?.color2d ?? '#2563eb'}
        rx={2}
      />
      <text className="opening-label" y={-depthPx} textAnchor="middle">
        {opening.kind === 'door' ? 'D' : 'R'}
      </text>
    </g>
  );
}

function WallHandles({
  wall,
  viewport,
}: {
  wall: Wall;
  viewport: Viewport;
}) {
  const start = worldToCanvas(wall.start, viewport);
  const end = worldToCanvas(wall.end, viewport);
  const radius = 7;

  return (
    <g className="wall-handles">
      <circle className="wall-handle" cx={start.x} cy={start.y} r={radius} />
      <circle className="wall-handle" cx={end.x} cy={end.y} r={radius} />
    </g>
  );
}

function ItemShape({
  item,
  viewport,
  selected,
}: {
  item: PlacedItem;
  viewport: Viewport;
  selected: boolean;
}) {
  const catalog = getCatalogItem(item.catalogId);
  const shape = getItemShape2D(item.catalogId as CatalogItemId, item.width, item.depth);
  const center = worldToCanvas(item.position, viewport);
  const angleDeg = (-item.rotation * 180) / Math.PI;
  const scale = viewport.scale;
  const bounds = itemCorners(item.position, item.width, item.depth, item.rotation)
    .map((corner) => worldToCanvas(corner, viewport))
    .map((corner) => `${corner.x},${corner.y}`)
    .join(' ');

  return (
    <g className={selected ? 'item-group item-group--selected' : 'item-group'}>
      <polygon className="item-hit-area" points={bounds} />
      <g transform={`translate(${center.x} ${center.y}) rotate(${angleDeg})`}>
        {shape.rects.map((rect, index) => (
          <rect
            key={`rect-${index}`}
            x={rect.x * scale}
            y={rect.y * scale}
            width={rect.w * scale}
            height={rect.h * scale}
            rx={(rect.rx ?? 0) * scale}
            fill={rect.fill ?? catalog?.color2d ?? '#64748b'}
            stroke={rect.stroke ?? (selected ? '#2563eb' : '#0f172a')}
            strokeWidth={selected ? 1.5 : 0.75}
          />
        ))}
        {shape.lines.map((line, index) => (
          <line
            key={`line-${index}`}
            x1={line.x1 * scale}
            y1={line.y1 * scale}
            x2={line.x2 * scale}
            y2={line.y2 * scale}
            stroke={line.stroke ?? '#334155'}
            strokeWidth={line.strokeWidth ?? 1}
          />
        ))}
        {shape.circles.map((circle, index) => (
          <circle
            key={`circle-${index}`}
            cx={circle.cx * scale}
            cy={circle.cy * scale}
            r={circle.r * scale}
            fill={circle.fill ?? 'transparent'}
            stroke={circle.stroke ?? '#334155'}
            strokeWidth={circle.stroke ? 1 : 0}
          />
        ))}
      </g>
    </g>
  );
}

function Shape2D({
  shape,
  viewport,
  selected,
}: {
  shape: CustomShape;
  viewport: Viewport;
  selected: boolean;
}) {
  const center = worldToCanvas(shape.position, viewport);
  const angleDeg = (-shape.rotation * 180) / Math.PI;
  const scale = viewport.scale;
  const fill = shape.color;
  const stroke = selected ? '#2563eb' : shape.colorBottom;

  if (shape.kind === 'circle') {
    const radius = (shape.width / 2) * scale;
    return (
      <g className={selected ? 'shape-group shape-group--selected' : 'shape-group'}>
        <circle
          cx={center.x}
          cy={center.y}
          r={radius}
          fill={fill}
          fillOpacity={shape.opacity}
          stroke={stroke}
          strokeWidth={selected ? 2 : 1}
        />
      </g>
    );
  }

  const widthPx = shape.width * scale;
  const depthPx = shape.depth * scale;
  const rx = Math.min(shape.cornerRadius * scale, widthPx / 4, depthPx / 4);

  return (
    <g className={selected ? 'shape-group shape-group--selected' : 'shape-group'}>
      <g transform={`translate(${center.x} ${center.y}) rotate(${angleDeg})`}>
        <rect
          x={-widthPx / 2}
          y={-depthPx / 2}
          width={widthPx}
          height={depthPx}
          rx={rx}
          fill={fill}
          fillOpacity={shape.opacity}
          stroke={stroke}
          strokeWidth={selected ? 2 : 1}
        />
      </g>
    </g>
  );
}

function RoomShape({
  room,
  viewport,
  showLabels,
  label,
  areaLabel,
}: {
  room: Room;
  viewport: Viewport;
  showLabels: boolean;
  label: string;
  areaLabel: string;
}) {
  const points = room.polygon
    .map((point) => worldToCanvas(point, viewport))
    .map((point) => `${point.x},${point.y}`)
    .join(' ');
  const center = worldToCanvas(room.centroid, viewport);

  return (
    <g className="room-group">
      <polygon points={points} className="room-fill" />
      {showLabels && (
        <>
          <text className="room-label" x={center.x} y={center.y - 8} textAnchor="middle">
            {label}
          </text>
          <text className="room-area" x={center.x} y={center.y + 10} textAnchor="middle">
            {areaLabel}
          </text>
        </>
      )}
    </g>
  );
}

export function FloorPlanEditor() {
  const { t } = useTranslation();
  const canvasAreaRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const panStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragRef = useRef<
    | { kind: 'item'; id: string }
    | { kind: 'wall-end'; id: string; end: 'start' | 'end' }
    | { kind: 'wall'; id: string; lastWorld: Point2D }
    | { kind: 'opening'; id: string }
    | { kind: 'shape'; id: string }
    | null
  >(null);
  const [size, setSize] = useState({ width: 800, height: 600 });
  const [cursorCanvas, setCursorCanvas] = useState<Point2D | null>(null);

  const plan = useFloorPlanStore((state) => state.plan);
  const rooms = useFloorPlanStore((state) => state.rooms);
  const activeTool = useFloorPlanStore((state) => state.activeTool);
  const activeCatalogItem = useFloorPlanStore((state) => state.activeCatalogItem);
  const wallDraftStart = useFloorPlanStore((state) => state.wallDraftStart);
  const shapeDraftStart = useFloorPlanStore((state) => state.shapeDraftStart);
  const selection = useFloorPlanStore((state) => state.selection);
  const viewport = useFloorPlanStore((state) => state.viewport);
  const beginWall = useFloorPlanStore((state) => state.beginWall);
  const commitWall = useFloorPlanStore((state) => state.commitWall);
  const cancelWallDraft = useFloorPlanStore((state) => state.cancelWallDraft);
  const beginShape = useFloorPlanStore((state) => state.beginShape);
  const commitShape = useFloorPlanStore((state) => state.commitShape);
  const cancelShapeDraft = useFloorPlanStore((state) => state.cancelShapeDraft);
  const placeOpeningOnWall = useFloorPlanStore((state) => state.placeOpeningOnWall);
  const placeItemAt = useFloorPlanStore((state) => state.placeItemAt);
  const select = useFloorPlanStore((state) => state.select);
  const removeSelection = useFloorPlanStore((state) => state.removeSelection);
  const undo = useFloorPlanStore((state) => state.undo);
  const redo = useFloorPlanStore((state) => state.redo);
  const panBy = useFloorPlanStore((state) => state.panBy);
  const zoomAt = useFloorPlanStore((state) => state.zoomAt);
  const setCanvasHeight = useFloorPlanStore((state) => state.setCanvasHeight);
  const beginDrag = useFloorPlanStore((state) => state.beginDrag);
  const commitDrag = useFloorPlanStore((state) => state.commitDrag);
  const cancelDrag = useFloorPlanStore((state) => state.cancelDrag);
  const moveItemDuringDrag = useFloorPlanStore((state) => state.moveItemDuringDrag);
  const moveWallEndDuringDrag = useFloorPlanStore((state) => state.moveWallEndDuringDrag);
  const moveWallDuringDrag = useFloorPlanStore((state) => state.moveWallDuringDrag);
  const moveOpeningDuringDrag = useFloorPlanStore((state) => state.moveOpeningDuringDrag);
  const moveShapeDuringDrag = useFloorPlanStore((state) => state.moveShapeDuringDrag);

  const activeCatalog = activeCatalogItem ? getCatalogItem(activeCatalogItem) : null;
  const origin = worldToCanvas({ x: 0, y: 0 }, viewport);

  const gridLines = useMemo(
    () => buildGridLines(size.width, size.height, viewport, plan.settings.gridSize),
    [size.width, size.height, viewport, plan.settings.gridSize],
  );

  useEffect(() => {
    const element = canvasAreaRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const nextHeight = Math.max(height, 240);
      const nextWidth = Math.max(width, 320);
      setSize({ width: nextWidth, height: nextHeight });
      setCanvasHeight(nextHeight);
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [setCanvasHeight]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        cancelWallDraft();
        cancelShapeDraft();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      }
      if ((event.ctrlKey || event.metaKey) && (event.key.toLowerCase() === 'y' || (event.key.toLowerCase() === 'z' && event.shiftKey))) {
        event.preventDefault();
        redo();
      }
      if (event.key === 'Delete') {
        removeSelection();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cancelShapeDraft, cancelWallDraft, redo, removeSelection, undo]);

  const getWorldFromCanvas = useCallback(
    (canvasPoint: Point2D) =>
      canvasToWorldSnapped(canvasPoint, viewport, plan.settings.gridSize),
    [plan.settings.gridSize, viewport],
  );

  const getWorldRaw = useCallback(
    (canvasPoint: Point2D) => canvasToWorld(canvasPoint, viewport),
    [viewport],
  );

  const getCanvasFromEvent = (clientX: number, clientY: number): Point2D => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDrag = (
    mode: NonNullable<typeof dragRef.current>,
    event: React.PointerEvent<SVGSVGElement>,
  ) => {
    beginDrag();
    dragRef.current = mode;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    const canvasPoint = getCanvasFromEvent(event.clientX, event.clientY);
    const world = getWorldFromCanvas(canvasPoint);
    const worldRaw = getWorldRaw(canvasPoint);

    if (activeTool === 'pan' || event.button === 1) {
      panStartRef.current = { x: event.clientX, y: event.clientY };
      return;
    }

    if (activeTool === 'wall') {
      if (!wallDraftStart) beginWall(world);
      else commitWall(world);
      return;
    }

    if (activeTool === 'shape') {
      if (!shapeDraftStart) beginShape(world);
      else commitShape(world);
      return;
    }

    if (activeTool === 'place' && activeCatalog) {
      if (activeCatalog.placement === 'wall') {
        const wall = findWallAtPoint(world, plan.walls);
        if (wall) placeOpeningOnWall(wall.id, world);
      } else {
        placeItemAt(world);
      }
      return;
    }

    if (activeTool === 'select') {
      const handle = findWallHandleAtPoint(
        world,
        plan.walls,
        selection?.type === 'wall' ? selection.id : null,
      );
      if (handle) {
        select({ type: 'wall', id: handle.wallId });
        startDrag({ kind: 'wall-end', id: handle.wallId, end: handle.end }, event);
        return;
      }

      const shape = findShapeAtPoint(world, plan.shapes);
      if (shape) {
        select({ type: 'shape', id: shape.id });
        startDrag({ kind: 'shape', id: shape.id }, event);
        return;
      }

      const item = findItemAtPoint(world, plan.items);
      if (item) {
        select({ type: 'item', id: item.id });
        startDrag({ kind: 'item', id: item.id }, event);
        return;
      }

      const opening = findOpeningAtPoint(world, plan.openings, plan.walls);
      if (opening) {
        select({ type: 'opening', id: opening.id });
        startDrag({ kind: 'opening', id: opening.id }, event);
        return;
      }

      const wall = findWallAtPoint(world, plan.walls);
      if (wall) {
        select({ type: 'wall', id: wall.id });
        startDrag({ kind: 'wall', id: wall.id, lastWorld: worldRaw }, event);
        return;
      }

      select(null);
      return;
    }

    const shape = findShapeAtPoint(world, plan.shapes);
    if (shape) {
      select({ type: 'shape', id: shape.id });
      return;
    }

    const item = findItemAtPoint(world, plan.items);
    if (item) {
      select({ type: 'item', id: item.id });
      return;
    }

    const opening = findOpeningAtPoint(world, plan.openings, plan.walls);
    if (opening) {
      select({ type: 'opening', id: opening.id });
      return;
    }

    const wall = findWallAtPoint(world, plan.walls);
    select(wall ? { type: 'wall', id: wall.id } : null);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const canvasPoint = getCanvasFromEvent(event.clientX, event.clientY);
    setCursorCanvas(canvasPoint);
    const worldRaw = getWorldRaw(canvasPoint);

    const drag = dragRef.current;
    if (drag) {
      if (drag.kind === 'item') {
        moveItemDuringDrag(drag.id, worldRaw);
      } else if (drag.kind === 'wall-end') {
        moveWallEndDuringDrag(drag.id, drag.end, worldRaw);
      } else if (drag.kind === 'wall') {
        const delta = {
          x: worldRaw.x - drag.lastWorld.x,
          y: worldRaw.y - drag.lastWorld.y,
        };
        if (Math.hypot(delta.x, delta.y) > 0.001) {
          moveWallDuringDrag(drag.id, delta);
          dragRef.current = { ...drag, lastWorld: worldRaw };
        }
      } else if (drag.kind === 'opening') {
        moveOpeningDuringDrag(drag.id, worldRaw);
      } else if (drag.kind === 'shape') {
        moveShapeDuringDrag(drag.id, worldRaw);
      }
      return;
    }

    if (panStartRef.current) {
      panBy({
        x: event.clientX - panStartRef.current.x,
        y: event.clientY - panStartRef.current.y,
      });
      panStartRef.current = { x: event.clientX, y: event.clientY };
    }
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current) {
      commitDrag();
      dragRef.current = null;
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    }
    panStartRef.current = null;
  };

  const handlePointerCancel = () => {
    if (dragRef.current) {
      cancelDrag();
      dragRef.current = null;
    }
    panStartRef.current = null;
  };

  const handleWheel = (event: React.WheelEvent<SVGSVGElement>) => {
    event.preventDefault();
    const canvasPoint = getCanvasFromEvent(event.clientX, event.clientY);
    const factor = event.deltaY < 0 ? 1.1 : 0.9;
    zoomAt(factor, canvasPoint);
  };

  const draftEnd =
    wallDraftStart && cursorCanvas ? getWorldFromCanvas(cursorCanvas) : null;
  const shapeDraftEnd =
    shapeDraftStart && cursorCanvas ? getWorldFromCanvas(cursorCanvas) : null;

  const hintKey =
    activeTool === 'wall'
      ? 'hints.wallTool'
      : activeTool === 'shape'
        ? 'hints.shapeTool'
        : activeTool === 'pan'
        ? 'hints.panTool'
        : activeTool === 'place' && activeCatalog?.placement === 'wall'
          ? 'hints.placeOpening'
          : activeTool === 'place'
            ? 'hints.placeItem'
            : 'hints.selectTool';

  return (
    <section className="floor-plan-editor">
      <header className="panel-header">
        <h2>{t('panels.plan2d')}</h2>
        <p className="panel-hint">{t(hintKey)}</p>
      </header>

      <div className="floor-plan-editor__canvas" ref={canvasAreaRef}>
        <svg
          ref={svgRef}
          className={`floor-plan-canvas floor-plan-canvas--${activeTool}`}
          width={size.width}
          height={size.height}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerCancel}
          onPointerCancel={handlePointerCancel}
          onWheel={handleWheel}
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
            x1={origin.x}
            y1={origin.y}
            x2={size.width}
            y2={origin.y}
          />
          <line
            className="axis-line axis-line--y"
            x1={origin.x}
            y1={0}
            x2={origin.x}
            y2={size.height}
          />

          {rooms.map((room, index) => (
            <RoomShape
              key={room.id}
              room={room}
              viewport={viewport}
              showLabels={plan.settings.showRoomLabels}
              label={t('inspector.room', { index: index + 1 })}
              areaLabel={formatArea(room.area, plan.settings.unit)}
            />
          ))}

          {plan.walls.map((wall) => (
            <WallShape
              key={wall.id}
              wall={wall}
              viewport={viewport}
              selected={selection?.type === 'wall' && selection.id === wall.id}
              showDimensions={plan.settings.showDimensions}
              unit={plan.settings.unit}
            />
          ))}

          {selection?.type === 'wall' && (() => {
            const wall = plan.walls.find((candidate) => candidate.id === selection.id);
            return wall ? <WallHandles wall={wall} viewport={viewport} /> : null;
          })()}

          {plan.openings.map((opening) => {
            const wall = plan.walls.find((candidate) => candidate.id === opening.wallId);
            if (!wall) return null;
            return (
              <OpeningShape
                key={opening.id}
                opening={opening}
                wall={wall}
                viewport={viewport}
                selected={selection?.type === 'opening' && selection.id === opening.id}
              />
            );
          })}

          {plan.shapes.map((shape) => (
            <Shape2D
              key={shape.id}
              shape={shape}
              viewport={viewport}
              selected={selection?.type === 'shape' && selection.id === shape.id}
            />
          ))}

          {plan.items.map((item) => (
            <ItemShape
              key={item.id}
              item={item}
              viewport={viewport}
              selected={selection?.type === 'item' && selection.id === item.id}
            />
          ))}

          {shapeDraftStart && shapeDraftEnd && (
            <rect
              className="shape-draft"
              x={worldToCanvas({
                x: Math.min(shapeDraftStart.x, shapeDraftEnd.x),
                y: Math.min(shapeDraftStart.y, shapeDraftEnd.y),
              }, viewport).x}
              y={worldToCanvas({
                x: Math.min(shapeDraftStart.x, shapeDraftEnd.x),
                y: Math.min(shapeDraftStart.y, shapeDraftEnd.y),
              }, viewport).y}
              width={Math.abs(shapeDraftEnd.x - shapeDraftStart.x) * viewport.scale}
              height={Math.abs(shapeDraftEnd.y - shapeDraftStart.y) * viewport.scale}
              fill="rgba(147, 197, 253, 0.35)"
              stroke="#2563eb"
              strokeWidth={1.5}
              strokeDasharray="6 4"
            />
          )}

          {wallDraftStart && draftEnd && (
            <line
              className="wall-draft"
              x1={worldToCanvas(wallDraftStart, viewport).x}
              y1={worldToCanvas(wallDraftStart, viewport).y}
              x2={worldToCanvas(draftEnd, viewport).x}
              y2={worldToCanvas(draftEnd, viewport).y}
              strokeWidth={Math.max(3, plan.settings.defaultWallThickness * viewport.scale)}
            />
          )}

          {plan.walls.length === 0 && !wallDraftStart && (
            <text className="empty-hint" x={size.width / 2} y={size.height / 2} textAnchor="middle">
              {t('hints.emptyPlan')}
            </text>
          )}
        </svg>
      </div>
    </section>
  );
}
