import type { PlacedItem } from '../../types/floorPlan';
import type { CatalogItemId } from '../../types/catalog';

type PartProps = {
  w: number;
  h: number;
  d: number;
  x?: number;
  y?: number;
  z?: number;
  color: string;
  roughness?: number;
  metalness?: number;
};

function Part({
  w,
  h,
  d,
  x = 0,
  y = 0,
  z = 0,
  color,
  roughness = 0.82,
  metalness = 0.04,
}: PartProps) {
  return (
    <mesh position={[x, y, z]} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

function CylinderPart({
  radius,
  height,
  x = 0,
  y = 0,
  z = 0,
  color,
  roughness = 0.75,
  metalness = 0.04,
}: {
  radius: number;
  height: number;
  x?: number;
  y?: number;
  z?: number;
  color: string;
  roughness?: number;
  metalness?: number;
}) {
  return (
    <mesh position={[x, y, z]} castShadow receiveShadow>
      <cylinderGeometry args={[radius, radius, height, 16]} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

function SofaMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  const arm = Math.min(0.16, w * 0.09);
  const back = Math.min(0.28, d * 0.28);
  const seatH = h * 0.38;
  const cushionH = h * 0.18;

  return (
    <group>
      <Part w={w - arm * 2} h={0.12} d={d - back} y={0.06} z={back / 2} color="#312e81" />
      <Part w={w - arm * 2} h={seatH} d={d - back} y={seatH / 2 + 0.06} z={back / 2} color="#4f46e5" />
      <Part w={w - arm * 2.4} h={cushionH} d={(d - back) * 0.42} y={seatH + cushionH / 2 + 0.04} z={back / 2 + 0.08} color="#818cf8" />
      <Part w={w - arm * 2.4} h={cushionH} d={(d - back) * 0.42} y={seatH + cushionH / 2 + 0.04} z={back / 2 - 0.22} color="#a5b4fc" />
      <Part w={w - arm * 2.4} h={cushionH * 0.9} d={(d - back) * 0.38} y={seatH + cushionH / 2 + 0.04} z={back / 2 + 0.34} color="#6366f1" />
      <Part w={arm} h={h * 0.78} d={d} x={-w / 2 + arm / 2} y={h * 0.39} color="#4338ca" />
      <Part w={arm} h={h * 0.78} d={d} x={w / 2 - arm / 2} y={h * 0.39} color="#4338ca" />
      <Part w={w - arm * 2} h={h * 0.62} d={back} y={h * 0.36} z={-d / 2 + back / 2} color="#3730a3" />
      <Part w={w - arm * 2.6} h={h * 0.34} d={0.1} y={h * 0.58} z={-d / 2 + back * 0.55} color="#312e81" />
    </group>
  );
}

function WardrobeMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  const plinth = 0.08;
  const crown = 0.06;
  return (
    <group>
      <Part w={w} h={plinth} d={d} y={plinth / 2} color="#475569" />
      <Part w={w - 0.04} h={h - plinth - crown} d={d} y={plinth + (h - plinth - crown) / 2} color="#64748b" />
      <Part w={w} h={crown} d={d} y={h - crown / 2} color="#334155" />
      <Part w={w / 2 - 0.06} h={h - plinth - crown - 0.1} d={0.04} x={-w / 4} y={h / 2} z={d / 2 - 0.02} color="#94a3b8" />
      <Part w={w / 2 - 0.06} h={h - plinth - crown - 0.1} d={0.04} x={w / 4} y={h / 2} z={d / 2 - 0.02} color="#cbd5e1" />
      <Part w={0.02} h={0.14} d={0.04} x={-0.04} y={h * 0.52} z={d / 2 + 0.01} color="#e2e8f0" metalness={0.35} />
      <Part w={0.02} h={0.14} d={0.04} x={w / 4 - 0.02} y={h * 0.52} z={d / 2 + 0.01} color="#e2e8f0" metalness={0.35} />
      <Part w={0.03} h={h - plinth - crown - 0.16} d={0.02} x={0} y={h / 2} z={d / 2 - 0.01} color="#334155" />
    </group>
  );
}

function BedMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  const head = Math.min(0.28, d * 0.2);
  const frameH = h * 0.32;
  const mattressH = h * 0.26;
  return (
    <group>
      <Part w={w} h={0.08} d={d} y={0.04} color="#4c1d95" />
      <Part w={w - 0.06} h={frameH} d={d - 0.06} y={frameH / 2 + 0.04} color="#6d28d9" />
      <Part w={w - 0.1} h={head} d={0.08} y={head / 2} z={-d / 2 + 0.04} color="#5b21b6" />
      <Part w={w - 0.14} h={mattressH} d={d - head - 0.08} y={frameH + mattressH / 2 + 0.04} z={head / 2} color="#ddd6fe" roughness={0.95} />
      <Part w={w - 0.5} h={0.1} d={0.38} y={frameH + mattressH + 0.08} z={head + 0.22} color="#f5f3ff" />
      <Part w={w - 0.62} h={0.08} d={0.3} y={frameH + mattressH + 0.12} z={head + 0.55} color="#ede9fe" />
      <CylinderPart radius={0.03} height={0.06} x={-w / 2 + 0.08} y={0.1} z={-d / 2 + 0.08} color="#312e81" />
      <CylinderPart radius={0.03} height={0.06} x={w / 2 - 0.08} y={0.1} z={-d / 2 + 0.08} color="#312e81" />
      <CylinderPart radius={0.03} height={0.06} x={-w / 2 + 0.08} y={0.1} z={d / 2 - 0.08} color="#312e81" />
      <CylinderPart radius={0.03} height={0.06} x={w / 2 - 0.08} y={0.1} z={d / 2 - 0.08} color="#312e81" />
    </group>
  );
}

function ChairMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  const back = d * 0.24;
  const seatH = h * 0.12;
  return (
    <group>
      {[
        [-w / 2 + 0.05, -d / 2 + 0.05],
        [w / 2 - 0.05, -d / 2 + 0.05],
        [-w / 2 + 0.05, d / 2 - back - 0.05],
        [w / 2 - 0.05, d / 2 - back - 0.05],
      ].map(([x, z], index) => (
        <CylinderPart key={index} radius={0.025} height={h * 0.42} x={x} y={h * 0.21} z={z} color="#065f46" />
      ))}
      <Part w={w} h={seatH} d={d - back} y={h * 0.42 + seatH / 2} z={back / 2} color="#10b981" />
      <Part w={w * 0.92} h={h * 0.06} d={d - back - 0.04} y={h * 0.42 + seatH + 0.03} z={back / 2} color="#34d399" />
      <Part w={w} h={h * 0.72} d={back} y={h * 0.52} z={-d / 2 + back / 2} color="#047857" />
      <Part w={w * 0.7} h={0.04} d={0.04} y={h * 0.62} z={-d / 2 + 0.04} color="#064e3b" />
    </group>
  );
}

function TableMesh({ item, color = '#d97706' }: { item: PlacedItem; color?: string }) {
  const { width: w, depth: d, height: h } = item;
  const top = h * 0.1;
  const legH = h - top;
  const inset = Math.min(0.1, w * 0.08);
  const legs: Array<[number, number]> = [
    [-w / 2 + inset, -d / 2 + inset],
    [w / 2 - inset, -d / 2 + inset],
    [-w / 2 + inset, d / 2 - inset],
    [w / 2 - inset, d / 2 - inset],
  ];
  return (
    <group>
      <Part w={w} h={top} d={d} y={h - top / 2} color={color} roughness={0.55} />
      <Part w={w - 0.08} h={top * 0.35} d={d - 0.08} y={h - top * 0.55} color="#fbbf24" />
      {legs.map(([x, z], index) => (
        <Part key={index} w={0.07} h={legH} d={0.07} x={x} y={legH / 2} z={z} color="#78350f" />
      ))}
      <Part w={w - inset * 2} h={0.04} d={0.05} y={legH * 0.35} color="#92400e" />
    </group>
  );
}

function KitchenMesh({ item, island = false }: { item: PlacedItem; island?: boolean }) {
  const { width: w, depth: d, height: h } = item;
  const topH = h * 0.07;
  const kickH = h * 0.1;
  const bodyH = h - topH - kickH;
  return (
    <group>
      <Part w={w} h={kickH} d={d} y={kickH / 2} color="#475569" />
      <Part w={w - 0.04} h={bodyH} d={d} y={kickH + bodyH / 2} color="#94a3b8" />
      <Part w={w - 0.06} h={topH} d={d - 0.04} y={h - topH / 2} color="#f1f5f9" roughness={0.35} metalness={0.08} />
      {!island && (
        <>
          <Part w={w / 3 - 0.06} h={bodyH - 0.12} d={0.04} x={-w / 3} y={kickH + bodyH / 2} z={d / 2 - 0.02} color="#cbd5e1" />
          <Part w={w / 3 - 0.06} h={bodyH - 0.12} d={0.04} x={0} y={kickH + bodyH / 2} z={d / 2 - 0.02} color="#e2e8f0" />
          <Part w={w / 3 - 0.06} h={bodyH - 0.12} d={0.04} x={w / 3} y={kickH + bodyH / 2} z={d / 2 - 0.02} color="#cbd5e1" />
        </>
      )}
      {island && (
        <Part w={w * 0.35} h={0.04} d={d * 0.5} y={h - topH - 0.02} color="#64748b" />
      )}
    </group>
  );
}

function ToiletMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  return (
    <group>
      <Part w={w * 0.7} h={h * 0.42} d={d * 0.55} y={h * 0.21} z={d * 0.12} color="#f8fafc" />
      <Part w={w * 0.55} h={h * 0.12} d={d * 0.42} y={h * 0.48} z={d * 0.1} color="#e2e8f0" />
      <Part w={w * 0.45} h={h * 0.5} d={d * 0.28} y={h * 0.58} z={-d * 0.18} color="#f1f5f9" />
      <Part w={w * 0.12} h={0.04} d={0.04} y={h * 0.52} z={d * 0.28} color="#cbd5e1" metalness={0.4} />
    </group>
  );
}

function SinkMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  return (
    <group>
      <Part w={w} h={h * 0.72} d={d} y={h * 0.36} color="#f8fafc" />
      <Part w={w - 0.06} h={h * 0.08} d={d - 0.04} y={h * 0.76} color="#e2e8f0" />
      <Part w={w * 0.55} h={h * 0.16} d={d * 0.45} y={h * 0.8} z={d * 0.05} color="#cbd5e1" />
      <CylinderPart radius={0.025} height={0.12} x={0} y={h * 0.9} z={-d * 0.15} color="#94a3b8" metalness={0.55} />
      <Part w={0.08} h={0.03} d={0.03} x={0} y={h * 0.96} z={-d * 0.15} color="#64748b" metalness={0.6} />
    </group>
  );
}

function BathtubMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  return (
    <group>
      <Part w={w} h={h * 0.55} d={d} y={h * 0.28} color="#e2e8f0" />
      <Part w={w - 0.12} h={h * 0.42} d={d - 0.12} y={h * 0.58} color="#bae6fd" roughness={0.25} metalness={0.05} />
      <Part w={w - 0.04} h={h * 0.12} d={0.06} y={h * 0.72} z={-d / 2 + 0.03} color="#f8fafc" />
      <CylinderPart radius={0.02} height={0.14} x={w * 0.2} y={h * 0.8} z={-d / 2 + 0.06} color="#94a3b8" metalness={0.5} />
    </group>
  );
}

function ShowerMesh({ item }: { item: PlacedItem }) {
  const { width: w, depth: d, height: h } = item;
  return (
    <group>
      <Part w={w} h={0.06} d={d} y={0.03} color="#64748b" />
      <Part w={0.05} h={h} d={0.05} x={-w / 2 + 0.04} y={h / 2} z={-d / 2 + 0.04} color="#94a3b8" metalness={0.25} />
      <Part w={0.05} h={h} d={0.05} x={w / 2 - 0.04} y={h / 2} z={-d / 2 + 0.04} color="#94a3b8" metalness={0.25} />
      <Part w={w - 0.08} h={h} d={0.025} y={h / 2} z={-d / 2 + 0.02} color="#7dd3fc" roughness={0.15} metalness={0.1} />
      <Part w={w - 0.08} h={0.04} d={0.025} y={h - 0.02} z={-d / 2 + 0.02} color="#cbd5e1" />
      <CylinderPart radius={0.035} height={0.04} x={0} y={h - 0.04} z={0} color="#64748b" metalness={0.45} />
    </group>
  );
}

function DefaultMesh({ item, color }: { item: PlacedItem; color: string }) {
  return (
    <mesh position={[0, item.height / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[item.width, item.height, item.depth]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function ItemModel({ item }: { item: PlacedItem }) {
  switch (item.catalogId as CatalogItemId) {
    case 'sofa':
      return <SofaMesh item={item} />;
    case 'wardrobe':
      return <WardrobeMesh item={item} />;
    case 'bed-double':
    case 'bed-single':
      return <BedMesh item={item} />;
    case 'chair':
      return <ChairMesh item={item} />;
    case 'dining-table':
      return <TableMesh item={item} />;
    case 'desk':
      return <TableMesh item={item} color="#b45309" />;
    case 'kitchen-counter':
      return <KitchenMesh item={item} />;
    case 'kitchen-island':
      return <KitchenMesh item={item} island />;
    case 'toilet':
      return <ToiletMesh item={item} />;
    case 'sink':
      return <SinkMesh item={item} />;
    case 'bathtub':
      return <BathtubMesh item={item} />;
    case 'shower':
      return <ShowerMesh item={item} />;
    default:
      return <DefaultMesh item={item} color="#64748b" />;
  }
}

export function FurnitureMesh({ item }: { item: PlacedItem }) {
  return (
    <group position={[item.position.x, 0, item.position.y]} rotation={[0, -item.rotation, 0]}>
      <ItemModel item={item} />
    </group>
  );
}
