import { useTranslation } from 'react-i18next';
import {
  CATALOG_CATEGORIES,
  CATALOG_ITEMS,
  type CatalogCategory,
  type CatalogItemId,
} from '../../types/catalog';
import { SHAPE_PRESETS } from '../../types/shapePresets';
import { useFloorPlanStore } from '../../store/floorPlanStore';
import './ItemCatalog.css';

const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  openings: 'catalog.categories.openings',
  furniture: 'catalog.categories.furniture',
  kitchen: 'catalog.categories.kitchen',
  bathroom: 'catalog.categories.bathroom',
};

export function ItemCatalog() {
  const { t } = useTranslation();
  const activeCatalogItem = useFloorPlanStore((state) => state.activeCatalogItem);
  const activeShapePreset = useFloorPlanStore((state) => state.activeShapePreset);
  const activeTool = useFloorPlanStore((state) => state.activeTool);
  const setActiveCatalogItem = useFloorPlanStore((state) => state.setActiveCatalogItem);
  const setActiveShapePreset = useFloorPlanStore((state) => state.setActiveShapePreset);
  const setActiveTool = useFloorPlanStore((state) => state.setActiveTool);

  return (
    <aside className="item-catalog">
      <header className="item-catalog__header">
        <h2>{t('panels.catalog')}</h2>
        <p>{activeTool === 'shape' ? t('hints.shapeCatalog') : t('hints.catalog')}</p>
      </header>

      <section className="item-catalog__section">
        <h3>{t('catalog.categories.shapes')}</h3>
        <div className="item-catalog__grid">
          {SHAPE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={
                activeTool === 'shape' && activeShapePreset === preset.id
                  ? 'catalog-card catalog-card--active'
                  : 'catalog-card'
              }
              onClick={() => {
                if (activeShapePreset === preset.id && activeTool === 'shape') {
                  setActiveTool('select');
                } else {
                  setActiveShapePreset(preset.id);
                }
              }}
            >
              <span
                className="catalog-card__swatch"
                style={{ backgroundColor: preset.color }}
              />
              <span className="catalog-card__title">{t(preset.labelKey)}</span>
              <span className="catalog-card__meta">
                {preset.kind === 'circle'
                  ? `Ø ${preset.width.toFixed(1)} m`
                  : `${preset.width.toFixed(1)} × ${preset.depth.toFixed(1)} m`}
              </span>
            </button>
          ))}
        </div>
      </section>

      {CATALOG_CATEGORIES.map((category) => {
        const items = CATALOG_ITEMS.filter((item) => item.category === category);
        return (
          <section key={category} className="item-catalog__section">
            <h3>{t(CATEGORY_LABELS[category])}</h3>
            <div className="item-catalog__grid">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    activeCatalogItem === item.id
                      ? 'catalog-card catalog-card--active'
                      : 'catalog-card'
                  }
                  onClick={() => {
                    setActiveCatalogItem(
                      activeCatalogItem === item.id ? null : (item.id as CatalogItemId),
                    );
                    if (activeCatalogItem !== item.id) {
                      setActiveTool('place');
                    }
                  }}
                >
                  <span
                    className="catalog-card__swatch"
                    style={{ backgroundColor: item.color2d }}
                  />
                  <span className="catalog-card__title">{t(item.labelKey)}</span>
                  <span className="catalog-card__meta">
                    {item.width.toFixed(1)} × {item.depth.toFixed(1)} m
                  </span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </aside>
  );
}
