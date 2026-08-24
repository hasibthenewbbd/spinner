/**
 * SpinForge — Enum Types
 * All enumeration types used throughout the application.
 */

// ─── Arm Styles ──────────────────────────────────────────────
export enum ArmStyle {
  Classic = 'classic',
  Rounded = 'rounded',
  Triangle = 'triangle',
  Blade = 'blade',
  Hex = 'hex',
  Organic = 'organic',
  Circular = 'circular',
  Lightning = 'lightning',
  Split = 'split',
  Gear = 'gear',
  Wave = 'wave',
  Minimal = 'minimal',
}

export const ARM_STYLE_LABELS: Record<ArmStyle, string> = {
  [ArmStyle.Classic]: 'Classic',
  [ArmStyle.Rounded]: 'Rounded',
  [ArmStyle.Triangle]: 'Triangle',
  [ArmStyle.Blade]: 'Blade',
  [ArmStyle.Hex]: 'Hex',
  [ArmStyle.Organic]: 'Organic',
  [ArmStyle.Circular]: 'Circular',
  [ArmStyle.Lightning]: 'Lightning',
  [ArmStyle.Split]: 'Split',
  [ArmStyle.Gear]: 'Gear',
  [ArmStyle.Wave]: 'Wave',
  [ArmStyle.Minimal]: 'Minimal',
};

// ─── Ring Styles ─────────────────────────────────────────────
export enum RingStyle {
  Smooth = 'smooth',
  Knurled = 'knurled',
  Gear = 'gear',
  Hex = 'hex',
  Beaded = 'beaded',
  Wave = 'wave',
  Spiral = 'spiral',
}

export const RING_STYLE_LABELS: Record<RingStyle, string> = {
  [RingStyle.Smooth]: 'Smooth',
  [RingStyle.Knurled]: 'Knurled',
  [RingStyle.Gear]: 'Gear',
  [RingStyle.Hex]: 'Hex',
  [RingStyle.Beaded]: 'Beaded',
  [RingStyle.Wave]: 'Wave',
  [RingStyle.Spiral]: 'Spiral',
};

// ─── Rod Styles ──────────────────────────────────────────────
export enum RodStyle {
  Straight = 'straight',
  Rounded = 'rounded',
  Hex = 'hex',
  Ball = 'ball',
  Cylindrical = 'cylindrical',
  Decorative = 'decorative',
}

export const ROD_STYLE_LABELS: Record<RodStyle, string> = {
  [RodStyle.Straight]: 'Straight',
  [RodStyle.Rounded]: 'Rounded',
  [RodStyle.Hex]: 'Hex',
  [RodStyle.Ball]: 'Ball',
  [RodStyle.Cylindrical]: 'Cylindrical',
  [RodStyle.Decorative]: 'Decorative',
};

// ─── Color Modes ─────────────────────────────────────────────
export enum ColorMode {
  Single = 'single',
  Multi = 'multi',
  Alternating = 'alternating',
  Rainbow = 'rainbow',
  CustomPalette = 'custom-palette',
}

export const COLOR_MODE_LABELS: Record<ColorMode, string> = {
  [ColorMode.Single]: 'Single Color',
  [ColorMode.Multi]: 'Multi Color',
  [ColorMode.Alternating]: 'Alternating',
  [ColorMode.Rainbow]: 'Rainbow',
  [ColorMode.CustomPalette]: 'Custom Palette',
};

// ─── Bearing Presets ─────────────────────────────────────────
export enum BearingPreset {
  B608 = '608',
  B625 = '625',
  B626 = '626',
  B627 = '627',
  Custom = 'custom',
}

export interface BearingDimensions {
  innerDiameter: number;
  outerDiameter: number;
  width: number;
}

export const BEARING_DIMENSIONS: Record<BearingPreset, BearingDimensions> = {
  [BearingPreset.B608]: { innerDiameter: 8, outerDiameter: 22, width: 7 },
  [BearingPreset.B625]: { innerDiameter: 5, outerDiameter: 16, width: 5 },
  [BearingPreset.B626]: { innerDiameter: 6, outerDiameter: 19, width: 6 },
  [BearingPreset.B627]: { innerDiameter: 7, outerDiameter: 22, width: 7 },
  [BearingPreset.Custom]: { innerDiameter: 8, outerDiameter: 22, width: 7 },
};

// ─── Decoration Patterns ─────────────────────────────────────
export enum DecorationPattern {
  None = 'none',
  CircularHoles = 'circular-holes',
  HexHoles = 'hex-holes',
  StarHoles = 'star-holes',
  Slots = 'slots',
  RadialCutouts = 'radial-cutouts',
  Dots = 'dots',
  Lines = 'lines',
}

export const DECORATION_PATTERN_LABELS: Record<DecorationPattern, string> = {
  [DecorationPattern.None]: 'None',
  [DecorationPattern.CircularHoles]: 'Circular Holes',
  [DecorationPattern.HexHoles]: 'Hex Holes',
  [DecorationPattern.StarHoles]: 'Star Holes',
  [DecorationPattern.Slots]: 'Slots',
  [DecorationPattern.RadialCutouts]: 'Radial Cutouts',
  [DecorationPattern.Dots]: 'Dots',
  [DecorationPattern.Lines]: 'Lines',
};

// ─── Spinner Types ───────────────────────────────────────────
export enum SpinnerType {
  Standard = 'standard',
  Ring = 'ring',
  Bar = 'bar',
}

// ─── Camera Views ────────────────────────────────────────────
export enum CameraView {
  Front = 'front',
  Top = 'top',
  Side = 'side',
  Isometric = 'isometric',
}

// ─── Theme ───────────────────────────────────────────────────
export enum ThemeMode {
  Dark = 'dark',
  Light = 'light',
  System = 'system',
}

// ─── Print Materials ─────────────────────────────────────────
export enum PrintMaterial {
  PLA = 'PLA',
  PETG = 'PETG',
  ABS = 'ABS',
  TPU = 'TPU',
  ASA = 'ASA',
  Nylon = 'Nylon',
}

export const MATERIAL_DENSITIES: Record<PrintMaterial, number> = {
  [PrintMaterial.PLA]: 1.24,   // g/cm³
  [PrintMaterial.PETG]: 1.27,
  [PrintMaterial.ABS]: 1.04,
  [PrintMaterial.TPU]: 1.21,
  [PrintMaterial.ASA]: 1.07,
  [PrintMaterial.Nylon]: 1.14,
};

// ─── Filament Color Presets ──────────────────────────────────
export interface FilamentColor {
  name: string;
  hex: string;
}

export const FILAMENT_COLORS: FilamentColor[] = [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'White', hex: '#f5f5f5' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Orange', hex: '#ea580c' },
  { name: 'Purple', hex: '#9333ea' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Cyan', hex: '#06b6d4' },
  { name: 'Gray', hex: '#6b7280' },
  { name: 'Silver', hex: '#9ca3af' },
  { name: 'Gold', hex: '#d97706' },
  { name: 'Transparent', hex: '#e0e7ff' },
];
