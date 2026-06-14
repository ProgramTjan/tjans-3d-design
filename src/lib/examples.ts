import type { FloorPlan } from '../types/floorPlan';
import { createEmptyPlan } from '../types/floorPlan';
import { wallDefaultBottomColor, wallDefaultColor } from './materials3d';

export type ExampleProject = {
  id: string;
  labelKey: string;
  descriptionKey: string;
  plan: FloorPlan;
};

type WallDraft = {
  id: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
  thickness?: number;
  height?: number;
  color?: string;
  colorBottom?: string;
};

function walls(entries: WallDraft[]) {
  return entries.map((wall) => ({
    id: wall.id,
    start: wall.start,
    end: wall.end,
    thickness: wall.thickness ?? 0.15,
    height: wall.height ?? 2.6,
    color: wall.color ?? wallDefaultColor,
    colorBottom: wall.colorBottom ?? wallDefaultBottomColor,
  }));
}

function studioApartment(): FloorPlan {
  const plan = createEmptyPlan('Studio appartement');
  plan.walls = walls([
    { id: 'w1', start: { x: 0, y: 0 }, end: { x: 6, y: 0 }, thickness: 0.15, height: 2.6 },
    { id: 'w2', start: { x: 6, y: 0 }, end: { x: 6, y: 4 }, thickness: 0.15, height: 2.6 },
    { id: 'w3', start: { x: 6, y: 4 }, end: { x: 0, y: 4 }, thickness: 0.15, height: 2.6 },
    { id: 'w4', start: { x: 0, y: 4 }, end: { x: 0, y: 0 }, thickness: 0.15, height: 2.6 },
    { id: 'w5', start: { x: 4.5, y: 0 }, end: { x: 4.5, y: 2 }, thickness: 0.1, height: 2.6 },
    { id: 'w6', start: { x: 4.5, y: 2 }, end: { x: 6, y: 2 }, thickness: 0.1, height: 2.6 },
  ]);
  plan.openings = [
    {
      id: 'o1',
      wallId: 'w1',
      catalogId: 'door-standard',
      kind: 'door',
      position: 0.2,
      width: 0.9,
      height: 2.1,
      sillHeight: 0,
    },
    {
      id: 'o2',
      wallId: 'w2',
      catalogId: 'window-wide',
      kind: 'window',
      position: 0.5,
      width: 2.0,
      height: 1.2,
      sillHeight: 0.9,
    },
    {
      id: 'o3',
      wallId: 'w5',
      catalogId: 'door-standard',
      kind: 'door',
      position: 0.5,
      width: 0.8,
      height: 2.1,
      sillHeight: 0,
    },
  ];
  plan.items = [
    {
      id: 'i1',
      catalogId: 'sofa',
      position: { x: 2, y: 3 },
      rotation: 0,
      width: 2.2,
      depth: 0.95,
      height: 0.85,
    },
    {
      id: 'i2',
      catalogId: 'bed-double',
      position: { x: 2, y: 1 },
      rotation: 0,
      width: 1.8,
      depth: 2.0,
      height: 0.55,
    },
    {
      id: 'i3',
      catalogId: 'kitchen-counter',
      position: { x: 5.2, y: 1 },
      rotation: Math.PI / 2,
      width: 2.0,
      depth: 0.65,
      height: 0.9,
    },
    {
      id: 'i4',
      catalogId: 'toilet',
      position: { x: 5.3, y: 3.3 },
      rotation: 0,
      width: 0.4,
      depth: 0.65,
      height: 0.8,
    },
    {
      id: 'i5',
      catalogId: 'shower',
      position: { x: 5.3, y: 2.5 },
      rotation: 0,
      width: 0.9,
      depth: 0.9,
      height: 2.0,
    },
  ];
  return plan;
}

function livingKitchen(): FloorPlan {
  const plan = createEmptyPlan('Woonkamer + keuken');
  plan.walls = walls([
    { id: 'w1', start: { x: 0, y: 0 }, end: { x: 8, y: 0 }, thickness: 0.15, height: 2.6 },
    { id: 'w2', start: { x: 8, y: 0 }, end: { x: 8, y: 5 }, thickness: 0.15, height: 2.6 },
    { id: 'w3', start: { x: 8, y: 5 }, end: { x: 0, y: 5 }, thickness: 0.15, height: 2.6 },
    { id: 'w4', start: { x: 0, y: 5 }, end: { x: 0, y: 0 }, thickness: 0.15, height: 2.6 },
    { id: 'w5', start: { x: 0, y: 3 }, end: { x: 4.5, y: 3 }, thickness: 0.15, height: 2.6 },
  ]);
  plan.openings = [
    {
      id: 'o1',
      wallId: 'w1',
      catalogId: 'door-double',
      kind: 'door',
      position: 0.15,
      width: 1.6,
      height: 2.1,
      sillHeight: 0,
    },
    {
      id: 'o2',
      wallId: 'w2',
      catalogId: 'window-wide',
      kind: 'window',
      position: 0.35,
      width: 2.0,
      height: 1.2,
      sillHeight: 0.9,
    },
    {
      id: 'o3',
      wallId: 'w3',
      catalogId: 'window-standard',
      kind: 'window',
      position: 0.7,
      width: 1.2,
      height: 1.2,
      sillHeight: 0.9,
    },
  ];
  plan.items = [
    {
      id: 'i1',
      catalogId: 'sofa',
      position: { x: 2, y: 1.3 },
      rotation: 0,
      width: 2.2,
      depth: 0.95,
      height: 0.85,
    },
    {
      id: 'i2',
      catalogId: 'dining-table',
      position: { x: 6, y: 1.5 },
      rotation: 0,
      width: 1.6,
      depth: 0.9,
      height: 0.75,
    },
    {
      id: 'i3',
      catalogId: 'chair',
      position: { x: 5.4, y: 1.5 },
      rotation: 0,
      width: 0.5,
      depth: 0.5,
      height: 0.9,
    },
    {
      id: 'i4',
      catalogId: 'chair',
      position: { x: 6.6, y: 1.5 },
      rotation: Math.PI,
      width: 0.5,
      depth: 0.5,
      height: 0.9,
    },
    {
      id: 'i5',
      catalogId: 'kitchen-counter',
      position: { x: 6.5, y: 4.2 },
      rotation: 0,
      width: 3.0,
      depth: 0.65,
      height: 0.9,
    },
    {
      id: 'i6',
      catalogId: 'kitchen-island',
      position: { x: 6, y: 3.2 },
      rotation: 0,
      width: 1.6,
      depth: 0.9,
      height: 0.9,
    },
  ];
  return plan;
}

function bedroom(): FloorPlan {
  const plan = createEmptyPlan('Slaapkamer');
  plan.walls = walls([
    { id: 'w1', start: { x: 0, y: 0 }, end: { x: 4.5, y: 0 }, thickness: 0.15, height: 2.6 },
    { id: 'w2', start: { x: 4.5, y: 0 }, end: { x: 4.5, y: 3.5 }, thickness: 0.15, height: 2.6 },
    { id: 'w3', start: { x: 4.5, y: 3.5 }, end: { x: 0, y: 3.5 }, thickness: 0.15, height: 2.6 },
    { id: 'w4', start: { x: 0, y: 3.5 }, end: { x: 0, y: 0 }, thickness: 0.15, height: 2.6 },
  ]);
  plan.openings = [
    {
      id: 'o1',
      wallId: 'w1',
      catalogId: 'door-standard',
      kind: 'door',
      position: 0.85,
      width: 0.9,
      height: 2.1,
      sillHeight: 0,
    },
    {
      id: 'o2',
      wallId: 'w2',
      catalogId: 'window-standard',
      kind: 'window',
      position: 0.5,
      width: 1.2,
      height: 1.2,
      sillHeight: 0.9,
    },
  ];
  plan.items = [
    {
      id: 'i1',
      catalogId: 'bed-double',
      position: { x: 2.2, y: 1.2 },
      rotation: 0,
      width: 1.8,
      depth: 2.1,
      height: 0.55,
    },
    {
      id: 'i2',
      catalogId: 'wardrobe',
      position: { x: 0.9, y: 3.0 },
      rotation: 0,
      width: 1.8,
      depth: 0.6,
      height: 2.2,
    },
    {
      id: 'i3',
      catalogId: 'desk',
      position: { x: 3.5, y: 2.8 },
      rotation: Math.PI / 2,
      width: 1.2,
      depth: 0.7,
      height: 0.75,
    },
    {
      id: 'i4',
      catalogId: 'chair',
      position: { x: 3.5, y: 2.1 },
      rotation: 0,
      width: 0.5,
      depth: 0.5,
      height: 0.9,
    },
  ];
  return plan;
}

function bathroom(): FloorPlan {
  const plan = createEmptyPlan('Badkamer');
  plan.walls = walls([
    { id: 'w1', start: { x: 0, y: 0 }, end: { x: 2.5, y: 0 }, thickness: 0.1, height: 2.6 },
    { id: 'w2', start: { x: 2.5, y: 0 }, end: { x: 2.5, y: 2.5 }, thickness: 0.1, height: 2.6 },
    { id: 'w3', start: { x: 2.5, y: 2.5 }, end: { x: 0, y: 2.5 }, thickness: 0.1, height: 2.6 },
    { id: 'w4', start: { x: 0, y: 2.5 }, end: { x: 0, y: 0 }, thickness: 0.1, height: 2.6 },
  ]);
  plan.openings = [
    {
      id: 'o1',
      wallId: 'w1',
      catalogId: 'door-standard',
      kind: 'door',
      position: 0.5,
      width: 0.8,
      height: 2.1,
      sillHeight: 0,
    },
    {
      id: 'o2',
      wallId: 'w2',
      catalogId: 'window-narrow',
      kind: 'window',
      position: 0.5,
      width: 0.6,
      height: 1.0,
      sillHeight: 1.1,
    },
  ];
  plan.items = [
    {
      id: 'i1',
      catalogId: 'toilet',
      position: { x: 0.6, y: 0.6 },
      rotation: 0,
      width: 0.4,
      depth: 0.65,
      height: 0.8,
    },
    {
      id: 'i2',
      catalogId: 'sink',
      position: { x: 1.5, y: 0.6 },
      rotation: 0,
      width: 0.6,
      depth: 0.45,
      height: 0.85,
    },
    {
      id: 'i3',
      catalogId: 'shower',
      position: { x: 1.8, y: 1.8 },
      rotation: 0,
      width: 0.9,
      depth: 0.9,
      height: 2.0,
    },
    {
      id: 'i4',
      catalogId: 'bathtub',
      position: { x: 0.9, y: 1.8 },
      rotation: 0,
      width: 1.5,
      depth: 0.75,
      height: 0.55,
    },
  ];
  return plan;
}

function officeRoom(): FloorPlan {
  const plan = createEmptyPlan('Kantoor / studeerkamer');
  plan.walls = walls([
    { id: 'w1', start: { x: 0, y: 0 }, end: { x: 3.5, y: 0 }, thickness: 0.15, height: 2.6 },
    { id: 'w2', start: { x: 3.5, y: 0 }, end: { x: 3.5, y: 3 }, thickness: 0.15, height: 2.6 },
    { id: 'w3', start: { x: 3.5, y: 3 }, end: { x: 0, y: 3 }, thickness: 0.15, height: 2.6 },
    { id: 'w4', start: { x: 0, y: 3 }, end: { x: 0, y: 0 }, thickness: 0.15, height: 2.6 },
  ]);
  plan.openings = [
    {
      id: 'o1',
      wallId: 'w1',
      catalogId: 'door-standard',
      kind: 'door',
      position: 0.2,
      width: 0.9,
      height: 2.1,
      sillHeight: 0,
    },
    {
      id: 'o2',
      wallId: 'w2',
      catalogId: 'window-wide',
      kind: 'window',
      position: 0.5,
      width: 2.0,
      height: 1.2,
      sillHeight: 0.9,
    },
  ];
  plan.items = [
    {
      id: 'i1',
      catalogId: 'desk',
      position: { x: 1.8, y: 2.2 },
      rotation: 0,
      width: 1.6,
      depth: 0.8,
      height: 0.75,
    },
    {
      id: 'i2',
      catalogId: 'chair',
      position: { x: 1.8, y: 1.5 },
      rotation: 0,
      width: 0.5,
      depth: 0.5,
      height: 0.9,
    },
    {
      id: 'i3',
      catalogId: 'wardrobe',
      position: { x: 0.9, y: 0.5 },
      rotation: 0,
      width: 1.6,
      depth: 0.6,
      height: 2.2,
    },
  ];
  return plan;
}

export const EXAMPLE_PROJECTS: ExampleProject[] = [
  {
    id: 'studio',
    labelKey: 'examples.studio',
    descriptionKey: 'examples.studioDesc',
    plan: studioApartment(),
  },
  {
    id: 'living-kitchen',
    labelKey: 'examples.livingKitchen',
    descriptionKey: 'examples.livingKitchenDesc',
    plan: livingKitchen(),
  },
  {
    id: 'bedroom',
    labelKey: 'examples.bedroom',
    descriptionKey: 'examples.bedroomDesc',
    plan: bedroom(),
  },
  {
    id: 'bathroom',
    labelKey: 'examples.bathroom',
    descriptionKey: 'examples.bathroomDesc',
    plan: bathroom(),
  },
  {
    id: 'office',
    labelKey: 'examples.office',
    descriptionKey: 'examples.officeDesc',
    plan: officeRoom(),
  },
];

export function getExampleProject(id: string): ExampleProject | undefined {
  return EXAMPLE_PROJECTS.find((example) => example.id === id);
}
