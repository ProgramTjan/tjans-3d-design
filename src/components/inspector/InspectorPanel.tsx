import { useTranslation } from 'react-i18next';
import { getCatalogItem } from '../../types/catalog';
import { formatArea, formatLength } from '../../types/floorPlan';
import { useFloorPlanStore } from '../../store/floorPlanStore';
import './InspectorPanel.css';

export function InspectorPanel() {
  const { t } = useTranslation();
  const plan = useFloorPlanStore((state) => state.plan);
  const rooms = useFloorPlanStore((state) => state.rooms);
  const selection = useFloorPlanStore((state) => state.selection);
  const updateSettings = useFloorPlanStore((state) => state.updateSettings);
  const updateSelectedItem = useFloorPlanStore((state) => state.updateSelectedItem);
  const updateSelectedWall = useFloorPlanStore((state) => state.updateSelectedWall);
  const updateSelectedShape = useFloorPlanStore((state) => state.updateSelectedShape);
  const rotateSelectedItem = useFloorPlanStore((state) => state.rotateSelectedItem);
  const rotateSelectedShape = useFloorPlanStore((state) => state.rotateSelectedShape);

  const selectedWall =
    selection?.type === 'wall'
      ? plan.walls.find((wall) => wall.id === selection.id)
      : null;
  const selectedOpening =
    selection?.type === 'opening'
      ? plan.openings.find((opening) => opening.id === selection.id)
      : null;
  const selectedItem =
    selection?.type === 'item'
      ? plan.items.find((item) => item.id === selection.id)
      : null;
  const selectedShape =
    selection?.type === 'shape'
      ? plan.shapes.find((shape) => shape.id === selection.id)
      : null;

  const openingCatalog = selectedOpening ? getCatalogItem(selectedOpening.catalogId) : null;
  const itemCatalog = selectedItem ? getCatalogItem(selectedItem.catalogId) : null;

  return (
    <aside className="inspector-panel">
      <header className="inspector-panel__header">
        <h2>{t('panels.inspector')}</h2>
        <p>{plan.name || t('inspector.untitled')}</p>
      </header>

      <section className="inspector-section">
        <h3>{t('inspector.settings')}</h3>
        <label className="inspector-field">
          <span>{t('inspector.gridSize')}</span>
          <select
            value={plan.settings.gridSize}
            onChange={(event) => updateSettings({ gridSize: Number(event.target.value) })}
          >
            <option value={0.1}>0.1 m</option>
            <option value={0.25}>0.25 m</option>
            <option value={0.5}>0.5 m</option>
            <option value={1}>1 m</option>
          </select>
        </label>
        <label className="inspector-field">
          <span>{t('inspector.wallHeight')}</span>
          <input
            type="number"
            min={2}
            max={4}
            step={0.1}
            value={plan.settings.defaultWallHeight}
            onChange={(event) =>
              updateSettings({ defaultWallHeight: Number(event.target.value) })
            }
          />
        </label>
        <label className="inspector-field">
          <span>{t('inspector.wallThickness')}</span>
          <input
            type="number"
            min={0.05}
            max={0.5}
            step={0.01}
            value={plan.settings.defaultWallThickness}
            onChange={(event) =>
              updateSettings({ defaultWallThickness: Number(event.target.value) })
            }
          />
        </label>
        <label className="inspector-field">
          <span>{t('inspector.unit')}</span>
          <select
            value={plan.settings.unit}
            onChange={(event) => updateSettings({ unit: event.target.value as 'm' | 'cm' })}
          >
            <option value="m">{t('units.meters')}</option>
            <option value="cm">{t('units.centimeters')}</option>
          </select>
        </label>
        <label className="inspector-toggle">
          <input
            type="checkbox"
            checked={plan.settings.showRoomLabels}
            onChange={(event) => updateSettings({ showRoomLabels: event.target.checked })}
          />
          <span>{t('inspector.showRooms')}</span>
        </label>
        <label className="inspector-toggle">
          <input
            type="checkbox"
            checked={plan.settings.showDimensions}
            onChange={(event) => updateSettings({ showDimensions: event.target.checked })}
          />
          <span>{t('inspector.showDimensions')}</span>
        </label>
      </section>

      <section className="inspector-section">
        <h3>{t('inspector.rooms')}</h3>
        {rooms.length === 0 ? (
          <p className="inspector-empty">{t('inspector.noRooms')}</p>
        ) : (
          <ul className="inspector-list">
            {rooms.map((room, index) => (
              <li key={room.id}>
                <strong>{t('inspector.room', { index: index + 1 })}</strong>
                <span>{formatArea(room.area, plan.settings.unit)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="inspector-section">
        <h3>{t('inspector.selection')}</h3>
        {!selection && <p className="inspector-empty">{t('inspector.nothingSelected')}</p>}

        {selectedWall && (
          <div className="inspector-card">
            <strong>{t('inspector.wall')}</strong>
            <span>
              {formatLength(
                Math.hypot(
                  selectedWall.end.x - selectedWall.start.x,
                  selectedWall.end.y - selectedWall.start.y,
                ),
                plan.settings.unit,
              )}
            </span>
            <label className="inspector-field">
              <span>{t('inspector.height')}</span>
              <input
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={selectedWall.height}
                onChange={(event) => updateSelectedWall({ height: Number(event.target.value) })}
              />
            </label>
            <label className="inspector-field">
              <span>{t('inspector.wallThickness')}</span>
              <input
                type="number"
                min={0.05}
                max={0.5}
                step={0.01}
                value={selectedWall.thickness}
                onChange={(event) => updateSelectedWall({ thickness: Number(event.target.value) })}
              />
            </label>
            <label className="inspector-field inspector-field--color">
              <span>{t('inspector.colorTop')}</span>
              <input
                type="color"
                value={selectedWall.color}
                onChange={(event) => updateSelectedWall({ color: event.target.value })}
              />
            </label>
            <label className="inspector-field inspector-field--color">
              <span>{t('inspector.colorBottom')}</span>
              <input
                type="color"
                value={selectedWall.colorBottom}
                onChange={(event) => updateSelectedWall({ colorBottom: event.target.value })}
              />
            </label>
          </div>
        )}

        {selectedShape && (
          <div className="inspector-card">
            <strong>{t('inspector.shape')}</strong>
            <label className="inspector-field">
              <span>{t('inspector.shapeKind')}</span>
              <select
                value={selectedShape.kind}
                onChange={(event) =>
                  updateSelectedShape({
                    kind: event.target.value as 'rectangle' | 'circle',
                  })
                }
              >
                <option value="rectangle">{t('inspector.shapeRectangle')}</option>
                <option value="circle">{t('inspector.shapeCircle')}</option>
              </select>
            </label>
            <label className="inspector-field">
              <span>{t('inspector.width')}</span>
              <input
                type="number"
                min={0.1}
                step={0.05}
                value={selectedShape.width}
                onChange={(event) => updateSelectedShape({ width: Number(event.target.value) })}
              />
            </label>
            {selectedShape.kind === 'rectangle' && (
              <label className="inspector-field">
                <span>{t('inspector.depth')}</span>
                <input
                  type="number"
                  min={0.1}
                  step={0.05}
                  value={selectedShape.depth}
                  onChange={(event) => updateSelectedShape({ depth: Number(event.target.value) })}
                />
              </label>
            )}
            <label className="inspector-field">
              <span>{t('inspector.height')}</span>
              <input
                type="number"
                min={0.01}
                step={0.05}
                value={selectedShape.height}
                onChange={(event) => updateSelectedShape({ height: Number(event.target.value) })}
              />
            </label>
            <label className="inspector-field">
              <span>{t('inspector.elevation')}</span>
              <input
                type="number"
                min={0}
                step={0.05}
                value={selectedShape.elevation}
                onChange={(event) => updateSelectedShape({ elevation: Number(event.target.value) })}
              />
            </label>
            {selectedShape.kind === 'rectangle' && (
              <label className="inspector-field">
                <span>{t('inspector.cornerRadius')}</span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.02}
                  value={selectedShape.cornerRadius}
                  onChange={(event) =>
                    updateSelectedShape({ cornerRadius: Number(event.target.value) })
                  }
                />
              </label>
            )}
            <label className="inspector-field">
              <span>{t('inspector.opacity')}</span>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={selectedShape.opacity}
                onChange={(event) => updateSelectedShape({ opacity: Number(event.target.value) })}
              />
            </label>
            <label className="inspector-field inspector-field--color">
              <span>{t('inspector.colorTop')}</span>
              <input
                type="color"
                value={selectedShape.color}
                onChange={(event) => updateSelectedShape({ color: event.target.value })}
              />
            </label>
            <label className="inspector-field inspector-field--color">
              <span>{t('inspector.colorBottom')}</span>
              <input
                type="color"
                value={selectedShape.colorBottom}
                onChange={(event) => updateSelectedShape({ colorBottom: event.target.value })}
              />
            </label>
            <div className="inspector-actions">
              <button type="button" onClick={() => rotateSelectedShape(-Math.PI / 2)}>
                {t('inspector.rotateLeft')}
              </button>
              <button type="button" onClick={() => rotateSelectedShape(Math.PI / 2)}>
                {t('inspector.rotateRight')}
              </button>
            </div>
          </div>
        )}

        {selectedOpening && openingCatalog && (
          <div className="inspector-card">
            <strong>{t(openingCatalog.labelKey)}</strong>
            <span>{t('inspector.openingWidth')}: {formatLength(selectedOpening.width, plan.settings.unit)}</span>
            <span>{t('inspector.openingHeight')}: {formatLength(selectedOpening.height, plan.settings.unit)}</span>
          </div>
        )}

        {selectedItem && itemCatalog && (
          <div className="inspector-card">
            <strong>{t(itemCatalog.labelKey)}</strong>
            <label className="inspector-field">
              <span>{t('inspector.width')}</span>
              <input
                type="number"
                min={0.2}
                step={0.05}
                value={selectedItem.width}
                onChange={(event) => updateSelectedItem({ width: Number(event.target.value) })}
              />
            </label>
            <label className="inspector-field">
              <span>{t('inspector.depth')}</span>
              <input
                type="number"
                min={0.2}
                step={0.05}
                value={selectedItem.depth}
                onChange={(event) => updateSelectedItem({ depth: Number(event.target.value) })}
              />
            </label>
            <label className="inspector-field">
              <span>{t('inspector.height')}</span>
              <input
                type="number"
                min={0.2}
                step={0.05}
                value={selectedItem.height}
                onChange={(event) => updateSelectedItem({ height: Number(event.target.value) })}
              />
            </label>
            <div className="inspector-actions">
              <button type="button" onClick={() => rotateSelectedItem(-Math.PI / 2)}>
                {t('inspector.rotateLeft')}
              </button>
              <button type="button" onClick={() => rotateSelectedItem(Math.PI / 2)}>
                {t('inspector.rotateRight')}
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="inspector-section inspector-section--stats">
        <h3>{t('inspector.summary')}</h3>
        <ul className="inspector-list">
          <li>
            <span>{t('status.walls', { count: plan.walls.length })}</span>
          </li>
          <li>
            <span>{t('status.openings', { count: plan.openings.length })}</span>
          </li>
          <li>
            <span>{t('status.items', { count: plan.items.length })}</span>
          </li>
          <li>
            <span>{t('status.shapes', { count: plan.shapes.length })}</span>
          </li>
          <li>
            <span>{t('status.rooms', { count: rooms.length })}</span>
          </li>
        </ul>
      </section>
    </aside>
  );
}
