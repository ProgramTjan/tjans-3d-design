import { useTranslation } from 'react-i18next';
import { useMemo, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid, OrbitControls } from '@react-three/drei';
import type { Mesh } from 'three';
import { useFloorPlanStore } from '../../store/floorPlanStore';
import type { Wall } from '../../types/floorPlan';
import './Scene3D.css';

function WallMesh({ wall }: { wall: Wall }) {
  const meshRef = useRef<Mesh>(null);

  const { position, rotation, length } = useMemo(() => {
    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const length = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const midX = (wall.start.x + wall.end.x) / 2;
    const midZ = (wall.start.y + wall.end.y) / 2;

    return {
      length,
      position: [midX, wall.height / 2, midZ] as [number, number, number],
      rotation: [0, -angle, 0] as [number, number, number],
    };
  }, [wall]);

  if (length === 0) return null;

  return (
    <mesh ref={meshRef} position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={[length, wall.height, wall.thickness]} />
      <meshStandardMaterial color="#e2e8f0" />
    </mesh>
  );
}

function SceneContent() {
  const walls = useFloorPlanStore((state) => state.plan.walls);
  const settings = useFloorPlanStore((state) => state.plan.settings);

  return (
    <>
      <color attach="background" args={['#0f172a']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[8, 12, 6]} intensity={1.1} castShadow />
      <Grid
        args={[40, 40]}
        cellSize={settings.gridSize}
        sectionSize={settings.gridSize * 2}
        fadeDistance={30}
        cellColor="#334155"
        sectionColor="#475569"
        position={[0, 0.001, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {walls.map((wall) => (
        <WallMesh key={wall.id} wall={wall} />
      ))}
      <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.05} minDistance={2} maxDistance={40} />
    </>
  );
}

export function Scene3D() {
  const { t } = useTranslation();

  return (
    <section className="scene-3d">
      <header className="panel-header">
        <h2>{t('panels.view3d')}</h2>
      </header>
      <div className="scene-3d__canvas">
        <Canvas shadows camera={{ position: [6, 5, 8], fov: 50 }}>
          <SceneContent />
        </Canvas>
      </div>
    </section>
  );
}
