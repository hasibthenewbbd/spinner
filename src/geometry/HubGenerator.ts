/**
 * SpinForge — Hub Generator
 * 
 * Generates the center hub geometry with a physical bearing hole.
 */

import * as THREE from 'three';
import type { HubConfig } from '../types/spinner';
import { extrudeShape } from './GeometryUtils';

export function generateHub(config: HubConfig): THREE.BufferGeometry {
  const outerRadius = config.outerDiameter / 2;
  const bearingRadius = (config.bearingDiameter + config.tolerance * 2) / 2;
  const thickness = config.thickness;

  const shape = new THREE.Shape();
  // Draw the outer circle
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  // If the bearing fits, cut a hole
  if (bearingRadius > 0.1 && bearingRadius < outerRadius - 0.5) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, bearingRadius, 0, Math.PI * 2, true); // True = counter-clockwise for hole
    shape.holes.push(hole);
  }

  // Extrude with a slight bevel for realism
  const geo = extrudeShape(shape, thickness, true, 0.4, 3);
  return geo;
}

/**
 * Generate just the bearing visualization (a metal ring)
 */
export function generateBearingVisualization(config: HubConfig): THREE.BufferGeometry {
  const bearingRadius = config.bearingDiameter / 2;
  const innerRadius = config.bearingInnerDiameter / 2;
  const depth = config.bearingDepth;

  const shape = new THREE.Shape();
  shape.absarc(0, 0, bearingRadius, 0, Math.PI * 2, false);

  if (innerRadius > 0.1) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = extrudeShape(shape, depth, false);
  return geo;
}
