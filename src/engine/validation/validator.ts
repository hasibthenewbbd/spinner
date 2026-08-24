/**
 * SpinForge — Validation Engine
 * 
 * Validates spinner configuration for printability.
 */

import type { SpinnerConfig, ValidationResult, ValidationMessage, SpinnerMetadata } from '../../types/spinner';

const MIN_WALL_THICKNESS = 1.0;
const MIN_ARM_LENGTH = 5;
const MAX_ARM_LENGTH = 100;
const MIN_HUB_DIAMETER = 8;

export function validateSpinner(config: SpinnerConfig): ValidationResult {
  const warnings: ValidationMessage[] = [];
  const errors: ValidationMessage[] = [];

  // ─── Check for NaN / Invalid values ────────────────────────
  checkPositive(config.hub.outerDiameter, 'Hub diameter', errors);
  checkPositive(config.hub.thickness, 'Hub thickness', errors);
  checkPositive(config.arms.length, 'Arm length', errors);
  checkPositive(config.arms.width, 'Arm width', errors);
  checkPositive(config.arms.thickness, 'Arm thickness', errors);

  // ─── Hub checks ────────────────────────────────────────────
  if (config.hub.outerDiameter < MIN_HUB_DIAMETER) {
    errors.push({
      code: 'HUB_TOO_SMALL',
      message: `Hub diameter (${config.hub.outerDiameter}mm) is below minimum (${MIN_HUB_DIAMETER}mm).`,
      field: 'hub.outerDiameter',
      value: config.hub.outerDiameter,
      suggestion: `Increase hub diameter to at least ${MIN_HUB_DIAMETER}mm.`,
    });
  }

  // Bearing vs hub diameter
  const bearingOD = config.hub.bearingDiameter + config.hub.tolerance * 2;
  if (bearingOD >= config.hub.outerDiameter) {
    errors.push({
      code: 'BEARING_TOO_LARGE',
      message: `Bearing (${bearingOD.toFixed(1)}mm with tolerance) exceeds hub diameter (${config.hub.outerDiameter}mm).`,
      field: 'hub.bearingDiameter',
      suggestion: 'Increase hub diameter or use a smaller bearing.',
    });
  } else if (bearingOD >= config.hub.outerDiameter - 2) {
    warnings.push({
      code: 'BEARING_TIGHT',
      message: 'Hub wall around bearing is very thin.',
      field: 'hub.outerDiameter',
      suggestion: 'Consider increasing hub diameter for structural integrity.',
    });
  }

  // Bearing depth vs hub thickness
  if (config.hub.bearingDepth > config.hub.thickness) {
    warnings.push({
      code: 'BEARING_DEEP',
      message: `Bearing depth (${config.hub.bearingDepth}mm) exceeds hub thickness (${config.hub.thickness}mm).`,
      field: 'hub.bearingDepth',
      suggestion: 'Increase hub thickness to fully enclose the bearing.',
    });
  }

  // ─── Arm checks ────────────────────────────────────────────
  if (config.arms.length < MIN_ARM_LENGTH) {
    errors.push({
      code: 'ARM_TOO_SHORT',
      message: `Arm length (${config.arms.length}mm) is below minimum (${MIN_ARM_LENGTH}mm).`,
      field: 'arms.length',
      suggestion: `Increase arm length to at least ${MIN_ARM_LENGTH}mm.`,
    });
  }

  if (config.arms.length > MAX_ARM_LENGTH) {
    warnings.push({
      code: 'ARM_VERY_LONG',
      message: `Arm length (${config.arms.length}mm) is very long. Print may be fragile.`,
      field: 'arms.length',
    });
  }

  if (config.arms.thickness < MIN_WALL_THICKNESS) {
    warnings.push({
      code: 'ARM_THIN',
      message: `Arm thickness (${config.arms.thickness}mm) is below recommended minimum (${MIN_WALL_THICKNESS}mm).`,
      field: 'arms.thickness',
      suggestion: `Increase arm thickness to at least ${MIN_WALL_THICKNESS}mm.`,
    });
  }

  if (config.arms.width < MIN_WALL_THICKNESS) {
    warnings.push({
      code: 'ARM_NARROW',
      message: `Arm width (${config.arms.width}mm) is very narrow.`,
      field: 'arms.width',
      suggestion: `Increase arm width to at least ${MIN_WALL_THICKNESS}mm.`,
    });
  }

  // ─── Arm collision check ───────────────────────────────────
  const armAngularWidth = Math.atan2(config.arms.width, config.hub.outerDiameter / 2 + config.arms.length / 2);
  const armAngularSpacing = (Math.PI * 2) / config.design.armCount;
  if (armAngularWidth * 2 > armAngularSpacing) {
    warnings.push({
      code: 'ARM_COLLISION',
      message: 'Arms may overlap near the hub. Try reducing arm width or count.',
      field: 'design.armCount',
      suggestion: 'Reduce arm count, arm width, or increase hub diameter.',
    });
  }

  // ─── Ring checks ───────────────────────────────────────────
  if (config.rings.enabled) {
    if (config.rings.thickness < MIN_WALL_THICKNESS) {
      warnings.push({
        code: 'RING_THIN',
        message: `Ring thickness (${config.rings.thickness}mm) is below recommended minimum.`,
        field: 'rings.thickness',
        suggestion: `Increase ring thickness to at least ${MIN_WALL_THICKNESS}mm.`,
      });
    }

    if (config.rings.spacing < 1) {
      warnings.push({
        code: 'RING_SPACING_SMALL',
        message: 'Ring spacing is very small. Rings may merge.',
        field: 'rings.spacing',
        suggestion: 'Increase ring spacing for better results.',
      });
    }
  }

  // ─── Overall size check ────────────────────────────────────
  const overallDiameter = config.hub.outerDiameter + config.arms.length * 2;
  if (overallDiameter > 250) {
    warnings.push({
      code: 'SIZE_LARGE',
      message: `Overall diameter (~${overallDiameter.toFixed(0)}mm) exceeds typical print bed size.`,
      suggestion: 'Consider reducing arm length or hub diameter.',
    });
  }

  // Compute basic stats for the validation result
  const stats: SpinnerMetadata = {
    overallDiameter,
    overallThickness: config.hub.thickness,
    bearingDiameter: config.hub.bearingDiameter,
    armLength: config.arms.length,
    estimatedWeight: 0,
    estimatedMaterialLength: 0,
    estimatedPrintTime: 0,
    estimatedCost: 0,
    partCount: 1 + config.design.armCount +
      (config.rings.enabled ? config.rings.count : 0) +
      (config.rods.enabled ? config.design.armCount : 0),
    vertexCount: 0,
    triangleCount: 0,
  };

  return {
    valid: errors.length === 0,
    warnings,
    errors,
    stats,
  };
}

function checkPositive(value: number, label: string, errors: ValidationMessage[]) {
  if (isNaN(value) || value <= 0) {
    errors.push({
      code: 'INVALID_VALUE',
      message: `${label} must be a positive number. Got: ${value}`,
      suggestion: 'Enter a valid positive number.',
    });
  }
}
