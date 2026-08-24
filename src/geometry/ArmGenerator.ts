/**
 * SpinForge — Arm Generator
 * 
 * Generates arm geometry as physically coherent solids.
 * Each arm is a single 2D profile (arm body + outer weight merged)
 * extruded to the spinner thickness.
 * 
 * IMPORTANT GEOMETRY NOTES:
 * - The arm profile starts INSIDE the hub (at hubRadius * 0.65) to guarantee
 *   a solid overlap with the hub disc.
 * - The outer weight is an absarc integrated into the profile so the arm+weight
 *   is ONE continuous solid.
 * - After extrusion the arm points along +X and is centered on Z.
 *   SpinnerGenerator rotates copies around Z.
 */

import * as THREE from 'three';
import type { ArmsConfig } from '../types/spinner';
import { ArmStyle } from '../types/enums';
import { extrudeShape } from './GeometryUtils';

// ─── Public API ─────────────────────────────────────────────
export function generateArm(
  config: ArmsConfig,
  hubRadius: number,
  _bearingRadius: number
): THREE.BufferGeometry {
  const generators: Record<string, (c: ArmsConfig, hr: number) => THREE.BufferGeometry> = {
    [ArmStyle.Classic]:   generateClassicArm,
    [ArmStyle.Rounded]:   generateRoundedArm,
    [ArmStyle.Triangle]:  generateTriangleArm,
    [ArmStyle.Gear]:      generateGearArm,
    // Unsupported styles fall back to Classic
    [ArmStyle.Blade]:     generateClassicArm,
    [ArmStyle.Hex]:       generateClassicArm,
    [ArmStyle.Organic]:   generateRoundedArm,
    [ArmStyle.Circular]:  generateClassicArm,
    [ArmStyle.Lightning]: generateClassicArm,
    [ArmStyle.Split]:     generateClassicArm,
    [ArmStyle.Wave]:      generateRoundedArm,
    [ArmStyle.Minimal]:   generateClassicArm,
  };

  const gen = generators[config.style] || generateClassicArm;
  return gen(config, hubRadius);
}

// ─── Shared extrusion helper ────────────────────────────────
function extrudeArm(shape: THREE.Shape, thickness: number): THREE.BufferGeometry {
  return extrudeShape(shape, thickness, true, 0.35, 3);
}

/**
 * Build the common arm+weight 2D outline.
 *
 * Profile (right half, mirrored about X axis):
 *
 *   startX, +halfBase  ─── top edge ───>  weightCx, +halfTip
 *                                              │
 *                                         weight arc (semicircle)
 *                                              │
 *   startX, -halfBase  <── bot edge ───  weightCx, -halfTip
 *
 * @param startX       X where the arm profile begins (inside hub)
 * @param armLength    Total arm length from hub center
 * @param halfBase     Half-width of the arm at the hub end
 * @param halfTip      Half-width of the arm where it meets the weight
 * @param weightRadius Radius of the circular outer weight
 */
function buildStraightArmShape(
  startX: number,
  armLength: number,
  halfBase: number,
  halfTip: number,
  weightRadius: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  const weightCx = armLength;

  // Compute the angle where the arm edge meets the weight circle
  const tipAngle = Math.asin(Math.min(1, halfTip / weightRadius));

  // Start bottom-left, go clockwise
  shape.moveTo(startX, -halfBase);
  shape.lineTo(weightCx + weightRadius * Math.cos(-tipAngle + Math.PI * 2) - weightRadius, -halfTip);

  // Weight arc — sweep from -tipAngle to +tipAngle (going counter-clockwise on the right side)
  shape.absarc(
    weightCx,
    0,
    weightRadius,
    -Math.PI / 2,
    Math.PI / 2,
    false,
  );

  // Top edge back to hub
  shape.lineTo(startX, halfBase);

  // Close back edge (vertical line inside the hub)
  shape.lineTo(startX, -halfBase);

  return shape;
}

// ─── 1. Classic ─────────────────────────────────────────────
// Straight tapered arm ending in a circular weight
function generateClassicArm(config: ArmsConfig, hubRadius: number): THREE.BufferGeometry {
  const { length, width, thickness } = config;

  const startX = hubRadius * 0.6;          // overlap into hub
  const armEnd = hubRadius + length;       // where the weight center sits
  const halfBase = width * 0.5;
  const halfTip = width * 0.35;
  const weightR = width * 0.75;

  const shape = buildStraightArmShape(startX, armEnd, halfBase, halfTip, weightR);
  return extrudeArm(shape, thickness);
}

// ─── 2. Rounded ─────────────────────────────────────────────
// Smooth curved arm ending in a circular weight
function generateRoundedArm(config: ArmsConfig, hubRadius: number): THREE.BufferGeometry {
  const { length, width, thickness } = config;

  const startX = hubRadius * 0.6;
  const armEnd = hubRadius + length;
  const halfBase = width * 0.55;
  const halfTip = width * 0.28;
  const weightR = width * 0.75;

  const shape = new THREE.Shape();

  // Bottom edge — smooth bezier curve
  shape.moveTo(startX, -halfBase);
  shape.bezierCurveTo(
    startX + (armEnd - startX) * 0.3, -halfBase * 0.9,
    startX + (armEnd - startX) * 0.6, -halfTip * 1.1,
    armEnd,                            -halfTip,
  );

  // Weight arc
  shape.absarc(armEnd, 0, weightR, -Math.PI / 2, Math.PI / 2, false);

  // Top edge — smooth bezier curve
  shape.bezierCurveTo(
    startX + (armEnd - startX) * 0.6, halfTip * 1.1,
    startX + (armEnd - startX) * 0.3, halfBase * 0.9,
    startX,                            halfBase,
  );

  // Close
  shape.lineTo(startX, -halfBase);

  return extrudeArm(shape, thickness);
}

// ─── 3. Triangle ────────────────────────────────────────────
// Very wide at the hub, tapering sharply to a round weight
function generateTriangleArm(config: ArmsConfig, hubRadius: number): THREE.BufferGeometry {
  const { length, width, thickness } = config;

  const startX = hubRadius * 0.6;
  const armEnd = hubRadius + length;
  const halfBase = width * 0.85;          // extra wide base
  const halfTip = width * 0.2;
  const weightR = width * 0.65;

  const shape = buildStraightArmShape(startX, armEnd, halfBase, halfTip, weightR);
  return extrudeArm(shape, thickness);
}

// ─── 4. Gear ────────────────────────────────────────────────
// Straight arm ending in a gear-toothed weight
function generateGearArm(config: ArmsConfig, hubRadius: number): THREE.BufferGeometry {
  const { length, width, thickness } = config;

  const startX = hubRadius * 0.6;
  const armEnd = hubRadius + length;
  const halfBase = width * 0.5;
  const halfTip = width * 0.35;
  const weightInner = width * 0.65;
  const weightOuter = width * 0.85;

  const shape = new THREE.Shape();

  // Bottom arm edge
  shape.moveTo(startX, -halfBase);
  shape.lineTo(armEnd, -halfTip);

  // Gear-tooth semicircle (from -90° to +90°)
  const teethCount = 8;
  const totalSteps = teethCount * 2;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = -Math.PI / 2 + t * Math.PI;
    const r = i % 2 === 0 ? weightInner : weightOuter;
    shape.lineTo(
      armEnd + Math.cos(angle) * r,
      Math.sin(angle) * r,
    );
  }

  // Top arm edge
  shape.lineTo(armEnd, halfTip);
  shape.lineTo(startX, halfBase);

  // Close
  shape.lineTo(startX, -halfBase);

  return extrudeArm(shape, thickness);
}
