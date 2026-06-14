import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Canvas } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import { FurnitureMesh } from './FurnitureMesh';
import { CustomShapeMesh, FloorSlab } from './CustomShapeMesh';
import { getWallSegments, pointOnWall, wallAngle } from '../../lib/geometry';
import { doubleSided } from '../../lib/materials3d';
import { useFloorPlanStore } from '../../store/floorPlanStore';
import type { Opening, Wall } from '../../types/floorPlan';
import './Scene3D.css';

function WallSegmentMesh({
  wall,
  startT,
  endT,
}: {
  wall: Wall;
  startT: number;
  endT: number;
}) {
  const { position, rotation, length } = useMemo(() => {
    const start = pointOnWall(wall, startT);
    const end = pointOnWall(wall, endT);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const segmentLength = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const midX = (start.x + end.x) / 2;
    const midZ = (start.y + end.y) / 2;

    return {
      length: segmentLength,
      position: [midX, wall.height / 2, midZ] as [number, number, number],
      rotation: [0, -angle, 0] as [number, number, number],
    };
  }, [endT, startT, wall]);

  if (length < 0.01) return null;

  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[length, wall.height, wall.thickness]} />
        <meshStandardMaterial {...doubleSided({ color: wall.color, roughness: 0.88 })} />
      </mesh>
      <mesh position={[0, wall.height / 2 - 0.03, 0]}>
        <boxGeometry args={[length, 0.06, wall.thickness + 0.02]} />
        <meshStandardMaterial {...doubleSided({ color: '#f8fafc' })} />
      </mesh>
      <mesh position={[0, -wall.height / 2 + 0.05, wall.thickness * 0.15]}>
        <boxGeometry args={[length, 0.1, 0.03]} />
        <meshStandardMaterial {...doubleSided({ color: wall.colorBottom })} />
      </mesh>
      <mesh position={[0, -wall.height / 2 + 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[length, wall.thickness]} />
        <meshStandardMaterial {...doubleSided({ color: wall.colorBottom, roughness: 0.95 })} />
      </mesh>
    </group>
  );
}

function WallWithOpenings({ wall, openings }: { wall: Wall; openings: Opening[] }) {
  const segments = useMemo(
    () => getWallSegments(wall, openings),
    [openings, wall],
  );

  return (
    <>
      {segments.map((segment, index) => (
        <WallSegmentMesh key={`${wall.id}-${index}`} wall={wall} startT={segment.startT} endT={segment.endT} />
      ))}
    </>
  );
}

function OpeningMesh({ opening, wall }: { opening: Opening; wall: Wall }) {
  const angle = wallAngle(wall);
  const center = pointOnWall(wall, opening.position);
  const isDoor = opening.kind === 'door';
  const frame = 0.06;

  return (
    <group position={[center.x, 0, center.y]} rotation={[0, -angle, 0]}>
      <mesh position={[0, opening.sillHeight + opening.height / 2, 0]}>
        <boxGeometry args={[opening.width + frame * 2, opening.height + frame, wall.thickness + 0.04]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.7} />
      </mesh>

      {isDoor ? (
        <>
          <mesh position={[opening.width * 0.32, opening.sillHeight + opening.height / 2, wall.thickness * 0.2]} castShadow>
            <boxGeometry args={[opening.width * 0.64, opening.height * 0.92, 0.05]} />
            <meshStandardMaterial color="#a16207" />
          </mesh>
          <mesh position={[opening.width * 0.46, opening.sillHeight + opening.height * 0.52, wall.thickness * 0.28]}>
            <boxGeometry args={[0.04, 0.12, 0.06]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.3} />
          </mesh>
          <mesh position={[-opening.width * 0.08, opening.sillHeight + opening.height * 0.45, wall.thickness * 0.3]}>
            <cylinderGeometry args={[0.025, 0.025, 0.03, 12]} />
            <meshStandardMaterial color="#78716c" metalness={0.6} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, opening.sillHeight + opening.height / 2, 0]}>
            <boxGeometry args={[opening.width, opening.height, wall.thickness * 0.35]} />
            <meshStandardMaterial
              color="#7dd3fc"
              transparent
              opacity={0.45}
              roughness={0.1}
              metalness={0.15}
            />
          </mesh>
          <mesh position={[0, opening.sillHeight + opening.height / 2, 0]}>
            <boxGeometry args={[0.04, opening.height, wall.thickness * 0.36]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[opening.width * 0.25, opening.sillHeight + opening.height / 2, 0]}>
            <boxGeometry args={[0.03, opening.height, wall.thickness * 0.36]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[-opening.width * 0.25, opening.sillHeight + opening.height / 2, 0]}>
            <boxGeometry args={[0.03, opening.height, wall.thickness * 0.36]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[0, opening.sillHeight + opening.height * 0.66, 0]}>
            <boxGeometry args={[opening.width, 0.03, wall.thickness * 0.36]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        </>
      )}
    </group>
  );
}

function SceneContent() {
  const plan = useFloorPlanStore((state) => state.plan);

  return (
    <>
      <color attach="background" args={['#0f172a']} />
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#dbeafe', '#1e293b', 0.55]} />
      <directionalLight position={[8, 12, 6]} intensity={1.15} castShadow />
      <directionalLight position={[-6, 4, -4]} intensity={0.35} />
      <Grid
        args={[50, 50]}
        cellSize={plan.settings.gridSize}
        sectionSize={plan.settings.gridSize * 2}
        fadeDistance={40}
        cellColor="#334155"
        sectionColor="#475569"
        position={[0, 0.001, 0]}
      />
      <FloorSlab />

      {plan.shapes.map((shape) => (
        <CustomShapeMesh key={shape.id} shape={shape} />
      ))}

      {plan.walls.map((wall) => (
        <WallWithOpenings
          key={wall.id}
          wall={wall}
          openings={plan.openings.filter((opening) => opening.wallId === wall.id)}
        />
      ))}

      {plan.openings.map((opening) => {
        const wall = plan.walls.find((candidate) => candidate.id === opening.wallId);
        if (!wall) return null;
        return <OpeningMesh key={opening.id} opening={opening} wall={wall} />;
      })}

      {plan.items.map((item) => (
        <FurnitureMesh key={item.id} item={item} />
      ))}

      <OrbitControls
        makeDefault
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
        minDistance={1}
        maxDistance={50}
        enableDamping
        dampingFactor={0.06}
      />
    </>
  );
}

export function Scene3D() {
  const { t } = useTranslation();

  return (
    <section className="scene-3d">
      <header className="panel-header">
        <h2>{t('panels.view3d')}</h2>
        <p className="panel-hint">{t('hints.view3d')}</p>
      </header>
      <div className="scene-3d__canvas">
        <Canvas shadows style={{ width: '100%', height: '100%' }} camera={{ position: [8, 6, 10], fov: 50 }}>
          <SceneContent />
        </Canvas>
      </div>
    </section>
  );
}
