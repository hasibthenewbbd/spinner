/**
 * SpinForge — Main Spinner Store (Zustand)
 * 
 * Central state management for spinner configuration,
 * undo/redo history, and view settings.
 */

import { create } from 'zustand';
import type { SpinnerConfig, GeneratedSpinner } from '../types/spinner';
import { DEFAULT_CONFIG } from '../types/spinner';
import { generateSpinner } from '../geometry/SpinnerGenerator';

const MAX_HISTORY = 50;

interface SpinnerState {
  // Configuration
  config: SpinnerConfig;

  // Generated spinner (cached)
  spinner: GeneratedSpinner | null;

  // History for undo/redo
  history: SpinnerConfig[];
  historyIndex: number;

  // Selection
  selectedPartId: string | null;
  hoveredPartId: string | null;

  // View settings
  viewSettings: ViewSettings;

  // Actions
  updateConfig: (partial: RecursivePartial<SpinnerConfig>) => void;
  setConfig: (config: SpinnerConfig) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  regenerate: () => void;
  setSelectedPart: (id: string | null) => void;
  setHoveredPart: (id: string | null) => void;
  setViewSetting: <K extends keyof ViewSettings>(key: K, value: ViewSettings[K]) => void;
  reset: () => void;
}

export interface ViewSettings {
  wireframe: boolean;
  xray: boolean;
  explodedAmount: number; // 0-1
  autoRotate: boolean;
  orthographic: boolean;
  showGrid: boolean;
  showShadows: boolean;
  spinPreview: boolean;
  spinSpeed: number;
  showBearingPreview: boolean;
}

const DEFAULT_VIEW_SETTINGS: ViewSettings = {
  wireframe: false,
  xray: false,
  explodedAmount: 0,
  autoRotate: false,
  orthographic: false,
  showGrid: true,
  showShadows: true,
  spinPreview: false,
  spinSpeed: 1,
  showBearingPreview: true,
};

// Deep recursive partial type
type RecursivePartial<T> = {
  [P in keyof T]?: T[P] extends object ? RecursivePartial<T[P]> : T[P];
};

// Deep merge utility
function deepMerge<T extends Record<string, unknown>>(target: T, source: RecursivePartial<T>): T {
  const result = { ...target };
  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      const sourceVal = source[key];
      const targetVal = target[key];
      if (
        sourceVal !== null &&
        sourceVal !== undefined &&
        typeof sourceVal === 'object' &&
        !Array.isArray(sourceVal) &&
        typeof targetVal === 'object' &&
        targetVal !== null &&
        !Array.isArray(targetVal)
      ) {
        (result as Record<string, unknown>)[key] = deepMerge(
          targetVal as Record<string, unknown>,
          sourceVal as RecursivePartial<Record<string, unknown>>
        );
      } else {
        (result as Record<string, unknown>)[key] = sourceVal;
      }
    }
  }
  return result;
}

export const useSpinnerStore = create<SpinnerState>((set, get) => {
  // Generate the initial spinner
  let initialSpinner: GeneratedSpinner | null = null;
  try {
    initialSpinner = generateSpinner(DEFAULT_CONFIG);
  } catch (e) {
    console.error('Failed to generate initial spinner:', e);
  }

  return {
    config: DEFAULT_CONFIG,
    spinner: initialSpinner,
    history: [DEFAULT_CONFIG],
    historyIndex: 0,
    selectedPartId: null,
    hoveredPartId: null,
    viewSettings: DEFAULT_VIEW_SETTINGS,

    updateConfig: (partial) => {
      const state = get();
      const newConfig = deepMerge(state.config, partial as RecursivePartial<Record<string, unknown>>) as SpinnerConfig;

      // Add to history (trim future if we branched)
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(newConfig);

      // Trim if too long
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
      }

      // Regenerate spinner
      let spinner: GeneratedSpinner | null = state.spinner;
      try {
        // Dispose old geometries
        if (state.spinner) {
          state.spinner.parts.forEach(p => p.geometry?.dispose());
        }
        spinner = generateSpinner(newConfig);
      } catch (e) {
        console.error('Failed to regenerate spinner:', e);
      }

      set({
        config: newConfig,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        spinner,
      });
    },

    setConfig: (config) => {
      const state = get();

      // Dispose old geometries
      if (state.spinner) {
        state.spinner.parts.forEach(p => p.geometry?.dispose());
      }

      let spinner: GeneratedSpinner | null = null;
      try {
        spinner = generateSpinner(config);
      } catch (e) {
        console.error('Failed to generate spinner:', e);
      }

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(config);
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
      }

      set({
        config,
        spinner,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      });
    },

    undo: () => {
      const state = get();
      if (state.historyIndex <= 0) return;

      const newIndex = state.historyIndex - 1;
      const config = state.history[newIndex];

      // Dispose old
      if (state.spinner) {
        state.spinner.parts.forEach(p => p.geometry?.dispose());
      }

      let spinner: GeneratedSpinner | null = null;
      try {
        spinner = generateSpinner(config);
      } catch (e) {
        console.error('Failed to generate spinner:', e);
      }

      set({ config, historyIndex: newIndex, spinner });
    },

    redo: () => {
      const state = get();
      if (state.historyIndex >= state.history.length - 1) return;

      const newIndex = state.historyIndex + 1;
      const config = state.history[newIndex];

      if (state.spinner) {
        state.spinner.parts.forEach(p => p.geometry?.dispose());
      }

      let spinner: GeneratedSpinner | null = null;
      try {
        spinner = generateSpinner(config);
      } catch (e) {
        console.error('Failed to generate spinner:', e);
      }

      set({ config, historyIndex: newIndex, spinner });
    },

    canUndo: () => get().historyIndex > 0,
    canRedo: () => get().historyIndex < get().history.length - 1,

    regenerate: () => {
      const state = get();
      if (state.spinner) {
        state.spinner.parts.forEach(p => p.geometry?.dispose());
      }

      let spinner: GeneratedSpinner | null = null;
      try {
        spinner = generateSpinner(state.config);
      } catch (e) {
        console.error('Failed to regenerate spinner:', e);
      }

      set({ spinner });
    },

    setSelectedPart: (id) => set({ selectedPartId: id }),
    setHoveredPart: (id) => set({ hoveredPartId: id }),

    setViewSetting: (key, value) => {
      set((state) => ({
        viewSettings: { ...state.viewSettings, [key]: value },
      }));
    },

    reset: () => {
      const state = get();
      if (state.spinner) {
        state.spinner.parts.forEach(p => p.geometry?.dispose());
      }

      let spinner: GeneratedSpinner | null = null;
      try {
        spinner = generateSpinner(DEFAULT_CONFIG);
      } catch (e) {
        console.error('Failed to generate spinner:', e);
      }

      set({
        config: DEFAULT_CONFIG,
        spinner,
        history: [DEFAULT_CONFIG],
        historyIndex: 0,
        selectedPartId: null,
        hoveredPartId: null,
      });
    },
  };
});
