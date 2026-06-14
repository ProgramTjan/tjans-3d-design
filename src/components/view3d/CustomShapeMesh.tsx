import { RoundedBox } from '@react-three/drei';
import type { CustomShape } from '../../types/floorPlan';
import {
  doubleSided,
  FLOOR_THICKNESS,
  floorBottomColor,
  floorTopColor,
} from '../../lib/materials3d';

function ShapeBody({
  shape,
  isTop,
}: {
  shape: CustomShape;
  isTop: boolean;
}) {
  const color = isTop ? shape.color : shape.colorBottom;
  const y = shape.elevation + shape.height / 2;
  const material = doubleSided({
    color,
    transparent: shape.opacity < 1,
    opacity: shape.opacity,
    roughness: isTop ? 0.72 : 0.9,
  });

  if (shape.kind === 'circle') {
    return (
      <mesh position={[0, y, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[shape.width / 2, shape.width / 2, shape.height, 32]} />
        <meshStandardMaterial {...material} />
      </mesh>
    );
  }

  const radius = Math.min(shape.cornerRadius, shape.width / 4, shape.depth / 4, shape.height / 2);

  if (radius > 0.01) {
    return (
      <RoundedBox
        args={[shape.width, shape.height, shape.depth]}
        radius={radius}
        smoothness={4}
        position={[0, y, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial {...material} />
      </RoundedBox>
    );
  }

  return (
    <mesh position={[0, y, 0]} castShadow receiveShadow>
      <boxGeometry args={[shape.width, shape.height, shape.depth]} />
      <meshStandardMaterial {...material} />
    </mesh>
  );
}

export function CustomShapeMesh({ shape }: { shape: CustomShape }) {
  return (
    <group position={[shape.position.x, 0, shape.position.y]} rotation={[0, -shape.rotation, 0]}>
      <ShapeBody shape={shape} isTop />
    </group>
  );
}

export function FloorSlab() {
  return (
    <group position={[0, -FLOOR_THICKNESS / 2, 0]}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[50, FLOOR_THICKNESS, 50]} />
        <meshStandardMaterial {...doubleSided({ color: floorTopColor, roughness: 0.92 })} />
      </mesh>
      <mesh position={[0, -FLOOR_THICKNESS / 2 + 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial {...doubleSided({ color: floorBottomColor, roughness: 0.95 })} />
      </mesh>
    </group>
  );
}
