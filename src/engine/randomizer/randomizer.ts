/**
 * SpinForge — Random Spinner Generator
 * 
 * Generates valid random SpinnerConfig.
 */

import type { SpinnerConfig } from '../../types/spinner';
import { DEFAULT_CONFIG } from '../../types/spinner';
import {
  ArmStyle,
  SpinnerType,
  BearingPreset,
  RingStyle,
  RodStyle,
  ColorMode,
  DecorationPattern,
  PrintMaterial,
  FILAMENT_COLORS,
} from '../../types/enums';

function rand(min: number, max: number, step: number = 1): number {
  const steps = Math.floor((max - min) / step);
  return min + Math.floor(Math.random() * (steps + 1)) * step;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomColor(): string {
  return pick(FILAMENT_COLORS).hex;
}

export function generateRandomConfig(): SpinnerConfig {
  const armCount = rand(2, 8);
  const armStyle = pick(Object.values(ArmStyle));
  const colorMode = pick(Object.values(ColorMode));
  const hubDiameter = rand(18, 32, 2);
  const thickness = rand(5, 12);
  const enableRings = Math.random() > 0.6;
  const enableRods = Math.random() > 0.7;

  const config: SpinnerConfig = {
    design: {
      spinnerType: SpinnerType.Standard,
      armCount,
      symmetry: true,
    },
    hub: {
      outerDiameter: hubDiameter,
      thickness,
      bearingPreset: BearingPreset.B608,
      bearingDiameter: 22,
      bearingDepth: 7,
      bearingInnerDiameter: 8,
      tolerance: 0.15,
    },
    arms: {
      style: armStyle,
      length: rand(15, 50, 5),
      width: rand(8, 20, 2),
      thickness,
      taper: rand(0, 0.5, 0.1),
      curvature: rand(0, 0.8, 0.1),
      cornerRadius: rand(1, 5),
    },
    rings: {
      enabled: enableRings,
      count: enableRings ? rand(1, 3) : 0,
      diameter: rand(10, 30, 2),
      thickness: rand(2, 5),
      style: pick(Object.values(RingStyle)),
      spacing: rand(3, 10),
    },
    rods: {
      enabled: enableRods,
      style: pick(Object.values(RodStyle)),
      diameter: rand(2, 6),
      length: rand(3, 8),
    },
    decoration: {
      pattern: DecorationPattern.None,
      holeCount: 3,
      holeSize: 3,
      depth: 2,
    },
    colors: {
      mode: colorMode,
      hub: randomColor(),
      arms: randomColor(),
      rings: randomColor(),
      rods: randomColor(),
      accents: randomColor(),
      palette: [randomColor(), randomColor(), randomColor(), randomColor()],
      alternateColors: [randomColor(), randomColor()],
    },
    print: { ...DEFAULT_CONFIG.print },
  };

  // Ensure bearing fits in hub
  if (config.hub.bearingDiameter + config.hub.tolerance * 2 >= config.hub.outerDiameter) {
    config.hub.outerDiameter = config.hub.bearingDiameter + 4;
  }

  return config;
}
