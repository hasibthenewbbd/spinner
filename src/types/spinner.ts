/**
 * SpinForge — Core Type Definitions
 * 
 * Central TypeScript types for the entire application.
 * All geometry generators, stores, and UI components reference these types.
 */

import type { BufferGeometry } from 'three';
import {
  ArmStyle,
  RingStyle,
  RodStyle,
  ColorMode,
  BearingPreset,
  DecorationPattern,
  SpinnerType,
  PrintMaterial,
} from './enums';

// ─── Spinner Configuration ───────────────────────────────────
export interface SpinnerConfig {
  design: DesignConfig;
  hub: HubConfig;
  arms: ArmsConfig;
  rings: RingsConfig;
  rods: RodsConfig;
  decoration: DecorationConfig;
  colors: ColorsConfig;
  print: PrintConfig;
}

export interface DesignConfig {
  spinnerType: SpinnerType;
  armCount: number;
  symmetry: boolean;
}

export interface HubConfig {
  outerDiameter: number;
  thickness: number;
  bearingPreset: BearingPreset;
  bearingDiameter: number;
  bearingDepth: number;
  bearingInnerDiameter: number;
  tolerance: number;
}

export interface ArmsConfig {
  style: ArmStyle;
  length: number;
  width: number;
  thickness: number;
  taper: number;        // 0 = none, 1 = full taper to tip
  curvature: number;    // 0 = straight, 1 = max curve
  cornerRadius: number;
}

export interface RingsConfig {
  enabled: boolean;
  count: number;
  diameter: number;
  thickness: number;
  style: RingStyle;
  spacing: number;
}

export interface RodsConfig {
  enabled: boolean;
  style: RodStyle;
  diameter: number;
  length: number;
}

export interface DecorationConfig {
  pattern: DecorationPattern;
  holeCount: number;
  holeSize: number;
  depth: number;
}

export interface ColorsConfig {
  mode: ColorMode;
  hub: string;
  arms: string;
  rings: string;
  rods: string;
  accents: string;
  palette: string[];
  alternateColors: [string, string];
}

export interface PrintConfig {
  tolerance: number;
  layerHeight: number;
  nozzleDiameter: number;
  material: PrintMaterial;
  infill: number;         // 0-100 percent
  walls: number;
  speed: number;          // mm/s
  filamentDensity: number; // g/cm³
  filamentPricePerKg: number; // currency per kg
}

// ─── Generated Spinner ──────────────────────────────────────

export interface SpinnerPart {
  id: string;
  name: string;
  type: PartType;
  geometry: BufferGeometry;
  color: string;
  position: [number, number, number];
  rotation: [number, number, number];
}

export type PartType = 'hub' | 'arm' | 'ring' | 'rod' | 'decoration' | 'bearing-hole';

export interface GeneratedSpinner {
  parts: SpinnerPart[];
  metadata: SpinnerMetadata;
}

export interface SpinnerMetadata {
  overallDiameter: number;
  overallThickness: number;
  bearingDiameter: number;
  armLength: number;
  estimatedWeight: number;
  estimatedMaterialLength: number;
  estimatedPrintTime: number;
  estimatedCost: number;
  partCount: number;
  vertexCount: number;
  triangleCount: number;
}

// ─── Validation ──────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  warnings: ValidationMessage[];
  errors: ValidationMessage[];
  stats: SpinnerMetadata;
}

export interface ValidationMessage {
  code: string;
  message: string;
  field?: string;
  value?: number;
  suggestion?: string;
}

// ─── Export ──────────────────────────────────────────────────

export interface ExportOptions {
  format: 'stl' | '3mf';
  mode: 'combined' | 'individual';
  includeColors: boolean;
  filename: string;
}

// ─── History ─────────────────────────────────────────────────

export interface HistoryEntry {
  config: SpinnerConfig;
  timestamp: number;
  label?: string;
}

// ─── Default Configuration ──────────────────────────────────

export const DEFAULT_CONFIG: SpinnerConfig = {
  design: {
    spinnerType: SpinnerType.Standard,
    armCount: 3,
    symmetry: true,
  },
  hub: {
    outerDiameter: 30,
    thickness: 7,
    bearingPreset: BearingPreset.B608,
    bearingDiameter: 22,
    bearingDepth: 7,
    bearingInnerDiameter: 8,
    tolerance: 0.15,
  },
  arms: {
    style: ArmStyle.Classic,
    length: 30,
    width: 14,
    thickness: 7,
    taper: 0.2,
    curvature: 0,
    cornerRadius: 3,
  },
  rings: {
    enabled: false,
    count: 1,
    diameter: 12,
    thickness: 3,
    style: RingStyle.Smooth,
    spacing: 5,
  },
  rods: {
    enabled: false,
    style: RodStyle.Cylindrical,
    diameter: 4,
    length: 6,
  },
  decoration: {
    pattern: DecorationPattern.None,
    holeCount: 3,
    holeSize: 3,
    depth: 2,
  },
  colors: {
    mode: ColorMode.Single,
    hub: '#3730a3',
    arms: '#3730a3',
    rings: '#818cf8',
    rods: '#4f46e5',
    accents: '#f59e0b',
    palette: ['#3730a3', '#818cf8', '#4f46e5', '#f59e0b', '#10b981'],
    alternateColors: ['#3730a3', '#f59e0b'],
  },
  print: {
    tolerance: 0.15,
    layerHeight: 0.2,
    nozzleDiameter: 0.4,
    material: PrintMaterial.PLA,
    infill: 20,
    walls: 3,
    speed: 50,
    filamentDensity: 1.24,
    filamentPricePerKg: 25,
  },
};
