/**
 * SpinForge — Rod/Connector Generator
 * 
 * Generates connector geometry between the hub and arm tips.
 */

import * as THREE from 'three';
import type { RodsConfig } from '../types/spinner';
import { RodStyle } from '../types/enums';

/**
 * Generate a single rod/connector geometry
 * Rod extends from startRadius to endRadius along +X axis
 */
export function generateRod(
  config: RodsConfig,
  startRadius: number,
  endRadius: number
): THREE.BufferGeometry {
  const rodLength = endRadius - startRadius;
  const radius = config.diameter / 2;

  switch (config.style) {
    case RodStyle.Straight:
      return generateStraightRod(radius, rodLength, startRadius);
    case RodStyle.Rounded:
      return generateRoundedRod(radius, rodLength, startRadius);
    case RodStyle.Hex:
      return generateHexRod(radius, rodLength, startRadius);
    case RodStyle.Ball:
      return generateBallRod(radius, rodLength, startRadius);
    case RodStyle.Cylindrical:
      return generateCylindricalRod(radius, rodLength, startRadius);
    case RodStyle.Decorative:
      return generateDecorativeRod(radius, rodLength, startRadius);
    default:
      return generateStraightRod(radius, rodLength, startRadius);
  }
}

// ─── Straight Rod ────────────────────────────────────────────
function generateStraightRod(
  radius: number,
  length: number,
  startOffset: number
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius, length, 16);
  geo.rotateZ(Math.PI / 2);
  geo.translate(startOffset + length / 2, 0, 0);
  return geo;
}

// ─── Rounded Rod ─────────────────────────────────────────────
function generateRoundedRod(
  radius: number,
  length: number,
  startOffset: number
): THREE.BufferGeometry {
  const geo = new THREE.CapsuleGeometry(radius, length - radius * 2, 8, 16);
  geo.rotateZ(Math.PI / 2);
  geo.translate(startOffset + length / 2, 0, 0);
  return geo;
}

// ─── Hex Rod ─────────────────────────────────────────────────
function generateHexRod(
  radius: number,
  length: number,
  startOffset: number
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius, length, 6);
  geo.rotateZ(Math.PI / 2);
  geo.translate(startOffset + length / 2, 0, 0);
  return geo;
}

// ─── Ball Rod (sphere at midpoint) ───────────────────────────
function generateBallRod(
  radius: number,
  length: number,
  startOffset: number
): THREE.BufferGeometry {
  const { mergeGeometries } = require('three/examples/jsm/utils/BufferGeometryUtils.js');

  const rod = new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, length, 12);
  rod.rotateZ(Math.PI / 2);
  rod.translate(startOffset + length / 2, 0, 0);

  const ball = new THREE.SphereGeometry(radius * 1.3, 16, 16);
  ball.translate(startOffset + length / 2, 0, 0);

  const merged = mergeGeometries([rod, ball]);
  rod.dispose();
  ball.dispose();

  return merged || rod;
}

// ─── Cylindrical Rod ─────────────────────────────────────────
function generateCylindricalRod(
  radius: number,
  length: number,
  startOffset: number
): THREE.BufferGeometry {
  // Tapered cylinder
  const geo = new THREE.CylinderGeometry(radius * 0.7, radius, length, 16);
  geo.rotateZ(Math.PI / 2);
  geo.translate(startOffset + length / 2, 0, 0);
  return geo;
}

// ─── Decorative Rod ──────────────────────────────────────────
function generateDecorativeRod(
  radius: number,
  length: number,
  startOffset: number
): THREE.BufferGeometry {
  const { mergeGeometries } = require('three/examples/jsm/utils/BufferGeometryUtils.js');
  const geometries: THREE.BufferGeometry[] = [];

  // Main shaft
  const shaft = new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, length, 12);
  shaft.rotateZ(Math.PI / 2);
  shaft.translate(startOffset + length / 2, 0, 0);
  geometries.push(shaft);

  // Decorative rings along the shaft
  const ringCount = Math.max(2, Math.floor(length / 4));
  for (let i = 0; i < ringCount; i++) {
    const t = (i + 0.5) / ringCount;
    const ring = new THREE.TorusGeometry(radius * 0.8, radius * 0.2, 6, 16);
    ring.rotateY(Math.PI / 2);
    ring.translate(startOffset + length * t, 0, 0);
    geometries.push(ring);
  }

  const merged = mergeGeometries(geometries);
  geometries.forEach(g => g.dispose());

  return merged || shaft;
}
