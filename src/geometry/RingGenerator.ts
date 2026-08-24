/**
 * SpinForge — Ring Generator
 * 
 * Generates concentric outer ring geometries with various styles.
 */

import * as THREE from 'three';
import type { RingsConfig } from '../types/spinner';
import { RingStyle } from '../types/enums';
import { createKnurledTorus, createGearShape, createHexShape, extrudeShape } from './GeometryUtils';

/**
 * Generate ring geometry for the spinner
 */
export function generateRing(
  ringIndex: number,
  config: RingsConfig,
  baseRadius: number
): THREE.BufferGeometry {
  const ringRadius = baseRadius + config.spacing * (ringIndex + 1);
  const tubeRadius = config.thickness / 2;

  switch (config.style) {
    case RingStyle.Smooth:
      return generateSmoothRing(ringRadius, tubeRadius);
    case RingStyle.Knurled:
      return generateKnurledRing(ringRadius, tubeRadius);
    case RingStyle.Gear:
      return generateGearRing(ringRadius, tubeRadius);
    case RingStyle.Hex:
      return generateHexRing(ringRadius, tubeRadius);
    case RingStyle.Beaded:
      return generateBeadedRing(ringRadius, tubeRadius);
    case RingStyle.Wave:
      return generateWaveRing(ringRadius, tubeRadius);
    case RingStyle.Spiral:
      return generateSpiralRing(ringRadius, tubeRadius);
    default:
      return generateSmoothRing(ringRadius, tubeRadius);
  }
}

// ─── Smooth Ring ─────────────────────────────────────────────
function generateSmoothRing(ringRadius: number, tubeRadius: number): THREE.BufferGeometry {
  const geo = new THREE.TorusGeometry(ringRadius, tubeRadius, 16, 64);
  geo.rotateX(Math.PI / 2);
  return geo;
}

// ─── Knurled Ring ────────────────────────────────────────────
function generateKnurledRing(ringRadius: number, tubeRadius: number): THREE.BufferGeometry {
  const geo = createKnurledTorus(ringRadius, tubeRadius, 32, tubeRadius * 0.3);
  geo.rotateX(Math.PI / 2);
  return geo;
}

// ─── Gear Ring ───────────────────────────────────────────────
function generateGearRing(ringRadius: number, tubeRadius: number): THREE.BufferGeometry {
  const teeth = Math.max(12, Math.floor(ringRadius * 2));
  const gearShape = createGearShape(
    ringRadius + tubeRadius,
    ringRadius - tubeRadius,
    teeth,
    0.5
  );

  // Add center hole
  const hole = new THREE.Path();
  hole.absarc(0, 0, ringRadius - tubeRadius - 0.1, 0, Math.PI * 2, true);
  gearShape.holes.push(hole);

  const geo = extrudeShape(gearShape, tubeRadius * 2, false);
  return geo;
}

// ─── Hex Ring ────────────────────────────────────────────────
function generateHexRing(ringRadius: number, tubeRadius: number): THREE.BufferGeometry {
  // Create a ring using hexagonal cross-section
  const hexSize = tubeRadius * 1.2;
  const segments = 64;
  const hexProfile = createHexShape(hexSize);

  // Create ring by sweeping hex along circle
  // Use a series of hex extrusions placed around the ring
  const hexCount = Math.max(12, Math.floor(ringRadius * 1.5));
  const geometries: THREE.BufferGeometry[] = [];

  for (let i = 0; i < hexCount; i++) {
    const angle = (Math.PI * 2 * i) / hexCount;
    const x = ringRadius * Math.cos(angle);
    const y = ringRadius * Math.sin(angle);

    const hexGeo = extrudeShape(hexProfile, tubeRadius * 1.5, false);
    hexGeo.rotateX(Math.PI / 2);
    hexGeo.rotateZ(angle);
    hexGeo.translate(x, y, 0);
    geometries.push(hexGeo);
  }

  const merged = new THREE.TorusGeometry(ringRadius, tubeRadius, 6, 64);
  merged.rotateX(Math.PI / 2);
  // Dispose temporary geometries
  geometries.forEach(g => g.dispose());

  return merged;
}

// ─── Beaded Ring ─────────────────────────────────────────────
function generateBeadedRing(ringRadius: number, tubeRadius: number): THREE.BufferGeometry {
  const beadCount = Math.max(8, Math.floor(ringRadius * 1.2));
  const beadRadius = tubeRadius * 0.9;
  const geometries: THREE.BufferGeometry[] = [];

  // Base ring (thinner)
  const baseRing = new THREE.TorusGeometry(ringRadius, tubeRadius * 0.4, 8, 64);
  baseRing.rotateX(Math.PI / 2);
  geometries.push(baseRing);

  // Beads
  for (let i = 0; i < beadCount; i++) {
    const angle = (Math.PI * 2 * i) / beadCount;
    const x = ringRadius * Math.cos(angle);
    const y = ringRadius * Math.sin(angle);
    const bead = new THREE.SphereGeometry(beadRadius, 12, 12);
    bead.translate(x, y, 0);
    geometries.push(bead);
  }

  const { mergeGeometries } = require('three/examples/jsm/utils/BufferGeometryUtils.js');
  const merged = mergeGeometries(geometries);
  geometries.forEach(g => g.dispose());

  return merged || generateSmoothRing(ringRadius, tubeRadius);
}

// ─── Wave Ring ───────────────────────────────────────────────
function generateWaveRing(ringRadius: number, tubeRadius: number): THREE.BufferGeometry {
  const geo = new THREE.TorusGeometry(ringRadius, tubeRadius, 16, 64);

  // Deform vertices with wave pattern along Z
  const position = geo.getAttribute('position');
  const waveCount = 8;
  const waveHeight = tubeRadius * 0.5;

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const angle = Math.atan2(y, x);
    const wave = Math.sin(angle * waveCount) * waveHeight;
    position.setZ(i, position.getZ(i) + wave);
  }

  position.needsUpdate = true;
  geo.computeVertexNormals();
  geo.rotateX(Math.PI / 2);
  return geo;
}

// ─── Spiral Ring ─────────────────────────────────────────────
function generateSpiralRing(ringRadius: number, tubeRadius: number): THREE.BufferGeometry {
  // Create a spiral tube around the ring path
  const points: THREE.Vector3[] = [];
  const spiralTurns = 6;
  const segments = 200;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const mainAngle = t * Math.PI * 2;
    const spiralAngle = t * Math.PI * 2 * spiralTurns;

    const localRadius = ringRadius + Math.cos(spiralAngle) * tubeRadius * 0.5;
    const x = localRadius * Math.cos(mainAngle);
    const y = localRadius * Math.sin(mainAngle);
    const z = Math.sin(spiralAngle) * tubeRadius * 0.5;

    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points, true);
  const geo = new THREE.TubeGeometry(curve, segments, tubeRadius * 0.35, 8, true);
  // Add base torus for body
  const baseGeo = new THREE.TorusGeometry(ringRadius, tubeRadius * 0.5, 8, 64);
  baseGeo.rotateX(Math.PI / 2);

  const { mergeGeometries } = require('three/examples/jsm/utils/BufferGeometryUtils.js');
  const merged = mergeGeometries([baseGeo, geo]);
  baseGeo.dispose();
  geo.dispose();

  if (merged) {
    return merged;
  }

  return generateSmoothRing(ringRadius, tubeRadius);
}
