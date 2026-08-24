/**
 * SpinForge — UI Store
 */

import { create } from 'zustand';
import { ThemeMode } from '../types/enums';

interface UIState {
  // Theme
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;

  // Active tab
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Dialogs
  showExportDialog: boolean;
  setShowExportDialog: (show: boolean) => void;
  showShareDialog: boolean;
  setShowShareDialog: (show: boolean) => void;
  showPresetsDialog: boolean;
  setShowPresetsDialog: (show: boolean) => void;
  showHelpDialog: boolean;
  setShowHelpDialog: (show: boolean) => void;

  // First run
  showFirstRunTooltip: boolean;
  dismissFirstRunTooltip: () => void;

  // Mobile
  isMobileControlsOpen: boolean;
  setMobileControlsOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: ThemeMode.Dark,
  setTheme: (theme) => {
    set({ theme });
    applyTheme(theme);
  },

  activeTab: 'design',
  setActiveTab: (tab) => set({ activeTab: tab }),

  showExportDialog: false,
  setShowExportDialog: (show) => set({ showExportDialog: show }),
  showShareDialog: false,
  setShowShareDialog: (show) => set({ showShareDialog: show }),
  showPresetsDialog: false,
  setShowPresetsDialog: (show) => set({ showPresetsDialog: show }),
  showHelpDialog: false,
  setShowHelpDialog: (show) => set({ showHelpDialog: show }),

  showFirstRunTooltip: !localStorage.getItem('spinforge-first-run-dismissed'),
  dismissFirstRunTooltip: () => {
    localStorage.setItem('spinforge-first-run-dismissed', 'true');
    set({ showFirstRunTooltip: false });
  },

  isMobileControlsOpen: false,
  setMobileControlsOpen: (open) => set({ isMobileControlsOpen: open }),
}));

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement;
  if (theme === ThemeMode.System) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('dark', prefersDark);
  } else {
    root.classList.toggle('dark', theme === ThemeMode.Dark);
  }
}

// Initialize theme
if (typeof window !== 'undefined') {
  applyTheme(ThemeMode.Dark);
}
