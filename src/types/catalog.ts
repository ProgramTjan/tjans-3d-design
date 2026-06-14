import type { OpeningKind } from './floorPlan';

export type CatalogCategory = 'openings' | 'furniture' | 'kitchen' | 'bathroom';

export type CatalogItemId =
  | 'door-standard'
  | 'door-wide'
  | 'door-double'
  | 'window-standard'
  | 'window-wide'
  | 'window-narrow'
  | 'sofa'
  | 'bed-double'
  | 'bed-single'
  | 'dining-table'
  | 'desk'
  | 'chair'
  | 'wardrobe'
  | 'kitchen-counter'
  | 'kitchen-island'
  | 'toilet'
  | 'sink'
  | 'bathtub'
  | 'shower';

export type CatalogItem = {
  id: CatalogItemId;
  category: CatalogCategory;
  placement: 'wall' | 'floor';
  openingKind?: OpeningKind;
  labelKey: string;
  descriptionKey: string;
  width: number;
  depth: number;
  height: number;
  sillHeight?: number;
  color2d: string;
  color3d: string;
};

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'door-standard',
    category: 'openings',
    placement: 'wall',
    openingKind: 'door',
    labelKey: 'catalog.doorStandard',
    descriptionKey: 'catalog.doorStandardDesc',
    width: 0.9,
    depth: 0.1,
    height: 2.1,
    color2d: '#92400e',
    color3d: '#a16207',
  },
  {
    id: 'door-wide',
    category: 'openings',
    placement: 'wall',
    openingKind: 'door',
    labelKey: 'catalog.doorWide',
    descriptionKey: 'catalog.doorWideDesc',
    width: 1.0,
    depth: 0.1,
    height: 2.1,
    color2d: '#92400e',
    color3d: '#a16207',
  },
  {
    id: 'door-double',
    category: 'openings',
    placement: 'wall',
    openingKind: 'door',
    labelKey: 'catalog.doorDouble',
    descriptionKey: 'catalog.doorDoubleDesc',
    width: 1.6,
    depth: 0.1,
    height: 2.1,
    color2d: '#78350f',
    color3d: '#854d0e',
  },
  {
    id: 'window-standard',
    category: 'openings',
    placement: 'wall',
    openingKind: 'window',
    labelKey: 'catalog.windowStandard',
    descriptionKey: 'catalog.windowStandardDesc',
    width: 1.2,
    depth: 0.1,
    height: 1.2,
    sillHeight: 0.9,
    color2d: '#0369a1',
    color3d: '#38bdf8',
  },
  {
    id: 'window-wide',
    category: 'openings',
    placement: 'wall',
    openingKind: 'window',
    labelKey: 'catalog.windowWide',
    descriptionKey: 'catalog.windowWideDesc',
    width: 2.0,
    depth: 0.1,
    height: 1.2,
    sillHeight: 0.9,
    color2d: '#0369a1',
    color3d: '#38bdf8',
  },
  {
    id: 'window-narrow',
    category: 'openings',
    placement: 'wall',
    openingKind: 'window',
    labelKey: 'catalog.windowNarrow',
    descriptionKey: 'catalog.windowNarrowDesc',
    width: 0.6,
    depth: 0.1,
    height: 1.0,
    sillHeight: 1.1,
    color2d: '#0369a1',
    color3d: '#38bdf8',
  },
  {
    id: 'sofa',
    category: 'furniture',
    placement: 'floor',
    labelKey: 'catalog.sofa',
    descriptionKey: 'catalog.sofaDesc',
    width: 2.2,
    depth: 0.95,
    height: 0.85,
    color2d: '#4f46e5',
    color3d: '#6366f1',
  },
  {
    id: 'bed-double',
    category: 'furniture',
    placement: 'floor',
    labelKey: 'catalog.bedDouble',
    descriptionKey: 'catalog.bedDoubleDesc',
    width: 1.8,
    depth: 2.1,
    height: 0.55,
    color2d: '#7c3aed',
    color3d: '#8b5cf6',
  },
  {
    id: 'bed-single',
    category: 'furniture',
    placement: 'floor',
    labelKey: 'catalog.bedSingle',
    descriptionKey: 'catalog.bedSingleDesc',
    width: 1.0,
    depth: 2.0,
    height: 0.55,
    color2d: '#7c3aed',
    color3d: '#8b5cf6',
  },
  {
    id: 'dining-table',
    category: 'furniture',
    placement: 'floor',
    labelKey: 'catalog.diningTable',
    descriptionKey: 'catalog.diningTableDesc',
    width: 1.6,
    depth: 0.9,
    height: 0.75,
    color2d: '#b45309',
    color3d: '#d97706',
  },
  {
    id: 'desk',
    category: 'furniture',
    placement: 'floor',
    labelKey: 'catalog.desk',
    descriptionKey: 'catalog.deskDesc',
    width: 1.4,
    depth: 0.7,
    height: 0.75,
    color2d: '#b45309',
    color3d: '#d97706',
  },
  {
    id: 'chair',
    category: 'furniture',
    placement: 'floor',
    labelKey: 'catalog.chair',
    descriptionKey: 'catalog.chairDesc',
    width: 0.5,
    depth: 0.5,
    height: 0.9,
    color2d: '#059669',
    color3d: '#10b981',
  },
  {
    id: 'wardrobe',
    category: 'furniture',
    placement: 'floor',
    labelKey: 'catalog.wardrobe',
    descriptionKey: 'catalog.wardrobeDesc',
    width: 1.8,
    depth: 0.6,
    height: 2.2,
    color2d: '#475569',
    color3d: '#64748b',
  },
  {
    id: 'kitchen-counter',
    category: 'kitchen',
    placement: 'floor',
    labelKey: 'catalog.kitchenCounter',
    descriptionKey: 'catalog.kitchenCounterDesc',
    width: 2.4,
    depth: 0.65,
    height: 0.9,
    color2d: '#64748b',
    color3d: '#94a3b8',
  },
  {
    id: 'kitchen-island',
    category: 'kitchen',
    placement: 'floor',
    labelKey: 'catalog.kitchenIsland',
    descriptionKey: 'catalog.kitchenIslandDesc',
    width: 1.6,
    depth: 0.9,
    height: 0.9,
    color2d: '#64748b',
    color3d: '#94a3b8',
  },
  {
    id: 'toilet',
    category: 'bathroom',
    placement: 'floor',
    labelKey: 'catalog.toilet',
    descriptionKey: 'catalog.toiletDesc',
    width: 0.4,
    depth: 0.65,
    height: 0.8,
    color2d: '#e2e8f0',
    color3d: '#f8fafc',
  },
  {
    id: 'sink',
    category: 'bathroom',
    placement: 'floor',
    labelKey: 'catalog.sink',
    descriptionKey: 'catalog.sinkDesc',
    width: 0.6,
    depth: 0.45,
    height: 0.85,
    color2d: '#e2e8f0',
    color3d: '#f8fafc',
  },
  {
    id: 'bathtub',
    category: 'bathroom',
    placement: 'floor',
    labelKey: 'catalog.bathtub',
    descriptionKey: 'catalog.bathtubDesc',
    width: 1.7,
    depth: 0.75,
    height: 0.55,
    color2d: '#cbd5e1',
    color3d: '#e2e8f0',
  },
  {
    id: 'shower',
    category: 'bathroom',
    placement: 'floor',
    labelKey: 'catalog.shower',
    descriptionKey: 'catalog.showerDesc',
    width: 0.9,
    depth: 0.9,
    height: 2.0,
    color2d: '#94a3b8',
    color3d: '#cbd5e1',
  },
];

export const CATALOG_BY_ID = Object.fromEntries(
  CATALOG_ITEMS.map((item) => [item.id, item]),
) as Record<CatalogItemId, CatalogItem>;

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  'openings',
  'furniture',
  'kitchen',
  'bathroom',
];

export function getCatalogItem(id: string): CatalogItem | undefined {
  return CATALOG_BY_ID[id as CatalogItemId];
}
