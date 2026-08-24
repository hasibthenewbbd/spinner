/**
 * SpinForge — Spinner Generator (Orchestrator)
 * 
 * Main geometry engine that takes a SpinnerConfig and produces
 * all parts with their geometries, materials, and positions.
 */

import * as THREE from 'three';
import type {
  SpinnerConfig,
  SpinnerPart,
  GeneratedSpinner,
  SpinnerMetadata,
} from '../types/spinner';
import { ColorMode } from '../types/enums';
import { generateHub, generateBearingVisualization } from './HubGenerator';
import { generateArm } from './ArmGenerator';
import { generateRing } from './RingGenerator';
import { generateRod } from './RodGenerator';
import { computeVolume } from './GeometryUtils';

/**
 * Generate a complete spinner from configuration
 */
export function generateSpinner(config: SpinnerConfig): GeneratedSpinner {
  const parts: SpinnerPart[] = [];
  let totalVolume = 0;
  let totalVertices = 0;
  let totalTriangles = 0;

  // 1. Generate hub
  const hubGeo = generateHub(config.hub);
  const hubColor = resolvePartColor(config, 'hub', 0);
  parts.push({
    id: 'hub',
    name: 'Center Hub',
    type: 'hub',
    geometry: hubGeo,
    color: hubColor,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
  });
  totalVolume += computeVolumeSafe(hubGeo);
  totalVertices += hubGeo.getAttribute('position')?.count || 0;
  totalTriangles += getTriangleCount(hubGeo);

  // Bearing Preview
  const bearingGeo = generateBearingVisualization(config.hub);
  parts.push({
    id: 'bearing-preview',
    name: 'Bearing',
    type: 'bearing-hole',
    geometry: bearingGeo,
    color: '#9ca3af', // Metallic grey
    position: [0, 0, 0],
    rotation: [0, 0, 0],
  });

  // 2. Generate arms
  const hubRadius = config.hub.outerDiameter / 2;
  const bearingRadius = (config.hub.bearingDiameter + config.hub.tolerance * 2) / 2;
  const armCount = Math.max(2, Math.min(12, config.design.armCount));
  const angleStep = (Math.PI * 2) / armCount;

  for (let i = 0; i < armCount; i++) {
    const angle = angleStep * i;
    const armGeo = generateArm(config.arms, hubRadius, bearingRadius);
    armGeo.rotateZ(angle);

    const armColor = resolvePartColor(config, 'arm', i);
    parts.push({
      id: `arm-${i}`,
      name: `Arm ${i + 1}`,
      type: 'arm',
      geometry: armGeo,
      color: armColor,
      position: [0, 0, 0],
      rotation: [0, 0, angle],
    });

    totalVolume += computeVolumeSafe(armGeo);
    totalVertices += armGeo.getAttribute('position')?.count || 0;
    totalTriangles += getTriangleCount(armGeo);
  }

  // 3. Generate rings (if enabled)
  if (config.rings.enabled && config.rings.count > 0) {
    const armTipRadius = hubRadius + config.arms.length;

    for (let i = 0; i < config.rings.count; i++) {
      const ringGeo = generateRing(i, config.rings, armTipRadius);
      const ringColor = resolvePartColor(config, 'ring', i);

      parts.push({
        id: `ring-${i}`,
        name: `Ring ${i + 1}`,
        type: 'ring',
        geometry: ringGeo,
        color: ringColor,
        position: [0, 0, 0],
        rotation: [0, 0, 0],
      });

      totalVolume += computeVolumeSafe(ringGeo);
      totalVertices += ringGeo.getAttribute('position')?.count || 0;
      totalTriangles += getTriangleCount(ringGeo);
    }
  }

  // 4. Generate rods (if enabled)
  if (config.rods.enabled) {
    const armTipRadius = hubRadius + config.arms.length;

    for (let i = 0; i < armCount; i++) {
      const angle = angleStep * i;
      const rodGeo = generateRod(
        config.rods,
        hubRadius - 1,
        armTipRadius
      );
      rodGeo.rotateZ(angle);

      const rodColor = resolvePartColor(config, 'rod', i);
      parts.push({
        id: `rod-${i}`,
        name: `Rod ${i + 1}`,
        type: 'rod',
        geometry: rodGeo,
        color: rodColor,
        position: [0, 0, 0],
        rotation: [0, 0, angle],
      });

      totalVolume += computeVolumeSafe(rodGeo);
      totalVertices += rodGeo.getAttribute('position')?.count || 0;
      totalTriangles += getTriangleCount(rodGeo);
    }
  }

  // Calculate metadata
  const overallDiameter = calculateOverallDiameter(config);
  const metadata = calculateMetadata(config, totalVolume, totalVertices, totalTriangles);

  return { parts, metadata };
}

/**
 * Resolve the color for a specific part based on color mode
 */
function resolvePartColor(config: SpinnerConfig, partType: string, index: number): string {
  const { colors } = config;

  switch (colors.mode) {
    case ColorMode.Single:
      return colors.hub; // Use hub color for everything

    case ColorMode.Multi:
      switch (partType) {
        case 'hub': return colors.hub;
        case 'arm': return colors.arms;
        case 'ring': return colors.rings;
        case 'rod': return colors.rods;
        default: return colors.hub;
      }

    case ColorMode.Alternating:
      if (partType === 'arm') {
        return colors.alternateColors[index % 2];
      }
      switch (partType) {
        case 'hub': return colors.hub;
        case 'ring': return colors.rings;
        case 'rod': return colors.rods;
        default: return colors.hub;
      }

    case ColorMode.Rainbow: {
      if (partType === 'arm') {
        const hue = (index / config.design.armCount) * 360;
        return `hsl(${hue}, 70%, 55%)`;
      }
      switch (partType) {
        case 'hub': return colors.hub;
        case 'ring': return colors.rings;
        case 'rod': return colors.rods;
        default: return colors.hub;
      }
    }

    case ColorMode.CustomPalette: {
      if (colors.palette.length > 0) {
        return colors.palette[index % colors.palette.length];
      }
      return colors.hub;
    }

    default:
      return colors.hub;
  }
}

/**
 * Calculate overall spinner diameter
 */
function calculateOverallDiameter(config: SpinnerConfig): number {
  let diameter = config.hub.outerDiameter + config.arms.length * 2;

  if (config.rings.enabled && config.rings.count > 0) {
    const ringOuterRadius = (config.hub.outerDiameter / 2 + config.arms.length) +
      config.rings.spacing * config.rings.count +
      config.rings.thickness;
    diameter = Math.max(diameter, ringOuterRadius * 2);
  }

  return diameter;
}

/**
 * Calculate spinner metadata
 */
function calculateMetadata(
  config: SpinnerConfig,
  totalVolume: number,
  totalVertices: number,
  totalTriangles: number
): SpinnerMetadata {
  const overallDiameter = calculateOverallDiameter(config);

  // Volume is in mm³ from the geometry, convert to cm³ for weight
  const volumeCm3 = totalVolume / 1000;
  const estimatedWeight = volumeCm3 * config.print.filamentDensity;

  // Estimate material length (assumes 1.75mm filament)
  const filamentCrossSectionArea = Math.PI * (0.175 / 2) ** 2; // cm²
  const estimatedMaterialLength = volumeCm3 / filamentCrossSectionArea; // cm

  // Very rough print time estimate
  const layerCount = config.hub.thickness / config.print.layerHeight;
  const estimatedPrintTime = (totalVolume / 1000) * 2 + layerCount * 0.5; // rough minutes

  // Cost estimate
  const estimatedCost = (estimatedWeight / 1000) * config.print.filamentPricePerKg;

  return {
    overallDiameter,
    overallThickness: config.hub.thickness,
    bearingDiameter: config.hub.bearingDiameter,
    armLength: config.arms.length,
    estimatedWeight,
    estimatedMaterialLength: estimatedMaterialLength / 100, // convert to meters
    estimatedPrintTime,
    estimatedCost,
    partCount: 1 + config.design.armCount +
      (config.rings.enabled ? config.rings.count : 0) +
      (config.rods.enabled ? config.design.armCount : 0),
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
  };
}

/**
 * Safe volume computation
 */
function computeVolumeSafe(geometry: THREE.BufferGeometry): number {
  try {
    return computeVolume(geometry);
  } catch {
    return 0;
  }
}

/**
 * Get triangle count from a geometry
 */
function getTriangleCount(geometry: THREE.BufferGeometry): number {
  const index = geometry.getIndex();
  if (index) {
    return index.count / 3;
  }
  const position = geometry.getAttribute('position');
  return position ? position.count / 3 : 0;
}
