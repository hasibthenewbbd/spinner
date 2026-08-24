/**
 * SpinForge — Preset Designs
 * 
 * 12 named SpinnerConfig presets.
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
} from '../../types/enums';

export interface PresetDesign {
  id: string;
  name: string;
  description: string;
  config: SpinnerConfig;
}

function makePreset(
  id: string,
  name: string,
  description: string,
  overrides: Partial<Record<keyof SpinnerConfig, Partial<SpinnerConfig[keyof SpinnerConfig]>>>
): PresetDesign {
  // Deep merge overrides into DEFAULT_CONFIG
  const config: SpinnerConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  for (const [key, value] of Object.entries(overrides)) {
    Object.assign((config as Record<string, unknown>)[key] as object, value);
  }
  return { id, name, description, config };
}

export const PRESETS: PresetDesign[] = [
  makePreset('classic', 'Classic Spinner', 'The iconic 3-arm fidget spinner.', {
    design: { armCount: 3, spinnerType: SpinnerType.Standard },
    arms: { style: ArmStyle.Classic, length: 30, width: 14, thickness: 8 },
    colors: { mode: ColorMode.Single, hub: '#1a1a1a' },
  }),

  makePreset('speed', 'Speed Spinner', 'Lightweight 2-arm design for maximum spin.', {
    design: { armCount: 2 },
    arms: { style: ArmStyle.Blade, length: 35, width: 10, thickness: 6 },
    colors: { mode: ColorMode.Multi, hub: '#ef4444', arms: '#dc2626' },
  }),

  makePreset('heavy', 'Heavy Spinner', 'Thick 4-arm spinner with extra weight.', {
    design: { armCount: 4 },
    hub: { outerDiameter: 28, thickness: 10 },
    arms: { style: ArmStyle.Classic, length: 28, width: 18, thickness: 10 },
    colors: { mode: ColorMode.Single, hub: '#6b7280' },
  }),

  makePreset('minimal', 'Minimal Spinner', 'Clean and simple bar design.', {
    design: { armCount: 2 },
    arms: { style: ArmStyle.Minimal, length: 35, width: 8, thickness: 6 },
    colors: { mode: ColorMode.Single, hub: '#f5f5f5' },
  }),

  makePreset('cyber', 'Cyber Spinner', 'Futuristic hexagonal design.', {
    design: { armCount: 6 },
    arms: { style: ArmStyle.Hex, length: 25, width: 12, thickness: 7 },
    colors: { mode: ColorMode.Multi, hub: '#06b6d4', arms: '#0891b2', accents: '#22d3ee' },
  }),

  makePreset('gear', 'Gear Spinner', 'Industrial gear-tooth profile.', {
    design: { armCount: 5 },
    arms: { style: ArmStyle.Gear, length: 28, width: 14, thickness: 8 },
    rings: { enabled: true, count: 1, thickness: 3, spacing: 5, style: RingStyle.Gear },
    colors: { mode: ColorMode.Multi, hub: '#d97706', arms: '#b45309', rings: '#92400e' },
  }),

  makePreset('galaxy', 'Galaxy Spinner', 'Organic flowing arms with rainbow colors.', {
    design: { armCount: 5 },
    arms: { style: ArmStyle.Organic, length: 32, width: 12, thickness: 7, curvature: 0.7 },
    colors: { mode: ColorMode.Rainbow, hub: '#6366f1' },
  }),

  makePreset('hex', 'Hex Spinner', 'Hexagonal themed design.', {
    design: { armCount: 6 },
    arms: { style: ArmStyle.Hex, length: 22, width: 14, thickness: 8 },
    colors: { mode: ColorMode.Alternating, hub: '#1a1a1a', alternateColors: ['#9333ea', '#ec4899'] as [string, string] },
  }),

  makePreset('blade', 'Blade Spinner', 'Sharp curved blade arms.', {
    design: { armCount: 3 },
    arms: { style: ArmStyle.Blade, length: 35, width: 16, thickness: 6, curvature: 0.6 },
    colors: { mode: ColorMode.Single, hub: '#dc2626' },
  }),

  makePreset('organic', 'Organic Spinner', 'Nature-inspired flowing design.', {
    design: { armCount: 4 },
    arms: { style: ArmStyle.Organic, length: 30, width: 14, thickness: 8, curvature: 0.5 },
    colors: { mode: ColorMode.Multi, hub: '#16a34a', arms: '#15803d' },
  }),

  makePreset('monster', 'Monster Spinner', 'Large 8-arm intimidating spinner.', {
    design: { armCount: 8 },
    hub: { outerDiameter: 28, thickness: 10 },
    arms: { style: ArmStyle.Lightning, length: 25, width: 10, thickness: 8 },
    colors: { mode: ColorMode.Rainbow, hub: '#1a1a1a' },
  }),

  makePreset('pocket', 'Pocket Spinner', 'Compact size for everyday carry.', {
    design: { armCount: 3 },
    hub: { outerDiameter: 20, thickness: 6 },
    arms: { style: ArmStyle.Rounded, length: 18, width: 10, thickness: 6 },
    colors: { mode: ColorMode.Single, hub: '#3b82f6' },
  }),
];
