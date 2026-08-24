/**
 * SpinForge — 3D Viewport
 * 
 * React Three Fiber canvas with studio lighting,
 * orbit controls, grid, and shadows.
 */

import { useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Grid,
  GizmoHelper,
  GizmoViewport,
} from '@react-three/drei';
import * as THREE from 'three';
import { useSpinnerStore } from '../../store/spinnerStore';
import { useUIStore } from '../../store/uiStore';
import type { SpinnerPart } from '../../types/spinner';

// ─── SpinnerModel: Renders all generated parts ──────────────
function SpinnerModel() {
  const spinner = useSpinnerStore((s) => s.spinner);
  const viewSettings = useSpinnerStore((s) => s.viewSettings);
  const selectedPartId = useSpinnerStore((s) => s.selectedPartId);
  const hoveredPartId = useSpinnerStore((s) => s.hoveredPartId);
  const setSelectedPart = useSpinnerStore((s) => s.setSelectedPart);
  const setHoveredPart = useSpinnerStore((s) => s.setHoveredPart);

  const groupRef = useRef<THREE.Group>(null);

  // Spin animation
  useFrame((_, delta) => {
    if (groupRef.current && viewSettings.spinPreview) {
      groupRef.current.rotation.z += delta * viewSettings.spinSpeed * 3;
    }
  });

  if (!spinner || !spinner.parts.length) return null;

  return (
    <group ref={groupRef}>
      {spinner.parts.map((part) => {
        if (part.type === 'bearing-hole' && !viewSettings.showBearingPreview) return null;
        return (
          <SpinnerPartMesh
            key={part.id}
            part={part}
            isSelected={selectedPartId === part.id}
            isHovered={hoveredPartId === part.id}
            wireframe={viewSettings.wireframe}
            xray={viewSettings.xray}
            explodedAmount={viewSettings.explodedAmount}
            onSelect={() => setSelectedPart(selectedPartId === part.id ? null : part.id)}
            onHover={(hovered) => setHoveredPart(hovered ? part.id : null)}
          />
        );
      })}
    </group>
  );
}

// ─── Individual Part Mesh ───────────────────────────────────
function SpinnerPartMesh({
  part,
  isSelected,
  isHovered,
  wireframe,
  xray,
  explodedAmount,
  onSelect,
  onHover,
}: {
  part: SpinnerPart;
  isSelected: boolean;
  isHovered: boolean;
  wireframe: boolean;
  xray: boolean;
  explodedAmount: number;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const material = useMemo(() => {
    const color = new THREE.Color(part.color);
    if (xray) {
      return new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
        side: THREE.DoubleSide,
        wireframe: false,
      });
    }
    return new THREE.MeshStandardMaterial({
      color,
      metalness: part.type === 'bearing-hole' ? 0.85 : 0.05,
      roughness: part.type === 'bearing-hole' ? 0.15 : 0.65,
      wireframe,
      emissive: isSelected
        ? new THREE.Color('#ffffff')
        : isHovered
        ? new THREE.Color('#ffffff')
        : new THREE.Color('#000000'),
      emissiveIntensity: isSelected ? 0.15 : isHovered ? 0.08 : 0,
      side: THREE.DoubleSide,
    });
  }, [part.color, wireframe, xray, isSelected, isHovered]);

  // Calculate exploded position
  const position = useMemo(() => {
    if (explodedAmount <= 0 || part.type === 'hub') {
      return part.position;
    }

    const explodeDir = new THREE.Vector3(
      part.position[0],
      part.position[1],
      0
    );

    // For arms: push outward radially
    if (part.type === 'arm') {
      const angle = part.rotation[2];
      explodeDir.set(Math.cos(angle), Math.sin(angle), 0);
      explodeDir.multiplyScalar(explodedAmount * 15);
    }

    // For rings: push along Z
    if (part.type === 'ring') {
      explodeDir.set(0, 0, explodedAmount * 10 * (parseInt(part.id.split('-')[1]) + 1));
    }

    // For rods: push outward
    if (part.type === 'rod') {
      const angle = part.rotation[2];
      explodeDir.set(Math.cos(angle), Math.sin(angle), 0);
      explodeDir.multiplyScalar(explodedAmount * 8);
    }

    return [
      part.position[0] + explodeDir.x,
      part.position[1] + explodeDir.y,
      part.position[2] + explodeDir.z,
    ] as [number, number, number];
  }, [part, explodedAmount]);

  return (
    <mesh
      ref={meshRef}
      geometry={part.geometry}
      material={material}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(false);
        document.body.style.cursor = 'default';
      }}
      castShadow
      receiveShadow
    />
  );
}

// ─── Auto Rotate Camera ─────────────────────────────────────
function AutoRotateCamera() {
  const autoRotate = useSpinnerStore((s) => s.viewSettings.autoRotate);
  const { camera } = useThree();

  useFrame(() => {
    if (autoRotate) {
      const radius = Math.sqrt(camera.position.x ** 2 + camera.position.y ** 2);
      const angle = Math.atan2(camera.position.y, camera.position.x) + 0.003;
      camera.position.x = radius * Math.cos(angle);
      camera.position.y = radius * Math.sin(angle);
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

// ─── Main Viewport Component ────────────────────────────────
export default function SpinnerViewport() {
  const viewSettings = useSpinnerStore((s) => s.viewSettings);
  const setSelectedPart = useSpinnerStore((s) => s.setSelectedPart);
  const theme = useUIStore((s) => s.theme);

  const bgColor = theme === 'light' ? '#e2e8f0' : '#111118';

  return (
    <div className="viewport-container" style={{ width: '100%', height: '100%' }}>
      <Canvas
        shadows
        camera={{
          position: [100, 80, 100],
          fov: 30,
          near: 0.1,
          far: 2000,
        }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        onPointerMissed={() => setSelectedPart(null)}
      >
        <color attach="background" args={[bgColor]} />

        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 15, 10]}
          intensity={1.4}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-far={100}
          shadow-camera-left={-50}
          shadow-camera-right={50}
          shadow-camera-top={50}
          shadow-camera-bottom={-50}
        />
        <directionalLight position={[-8, 5, -5]} intensity={0.4} />
        <pointLight position={[0, 10, 0]} intensity={0.2} />

        {/* Environment */}
        <Environment preset="studio" />

        {/* Spinner Model */}
        <SpinnerModel />

        {/* Ground & Grid */}
        {viewSettings.showGrid && (
          <Grid
            args={[200, 200]}
            position={[0, 0, -5]}
            cellSize={5}
            cellThickness={0.5}
            cellColor={theme === 'light' ? '#cbd5e1' : '#2a2a3a'}
            sectionSize={25}
            sectionThickness={1}
            sectionColor={theme === 'light' ? '#94a3b8' : '#3a3a4a'}
            fadeDistance={150}
            infiniteGrid
          />
        )}

        {/* Contact Shadows */}
        {viewSettings.showShadows && (
          <ContactShadows
            position={[0, 0, -4.5]}
            opacity={0.4}
            scale={100}
            blur={2}
            far={10}
          />
        )}

        {/* Controls */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={10}
          maxDistance={300}
          target={[0, 0, 0]}
        />

        <AutoRotateCamera />

        {/* Gizmo */}
        <GizmoHelper alignment="bottom-left" margin={[60, 60]}>
          <GizmoViewport labelColor="white" axisHeadScale={1} />
        </GizmoHelper>
      </Canvas>
    </div>
  );
}
