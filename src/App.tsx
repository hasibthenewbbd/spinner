/**
 * SpinForge — Main Application
 */

import { useEffect } from 'react';
import Header from './components/layout/Header';
import ConfigPanel from './components/layout/ConfigPanel';
import SpinnerViewport from './components/viewport/SpinnerViewport';
import ViewportControls from './components/viewport/ViewportControls';
import { useSpinnerStore } from './store/spinnerStore';
import { useUIStore } from './store/uiStore';
import { loadConfigFromUrl } from './utils/encoding';

export default function App() {
  const setConfig = useSpinnerStore((s) => s.setConfig);
  const undo = useSpinnerStore((s) => s.undo);
  const redo = useSpinnerStore((s) => s.redo);
  const showFirstRunTooltip = useUIStore((s) => s.showFirstRunTooltip);
  const dismissFirstRunTooltip = useUIStore((s) => s.dismissFirstRunTooltip);

  // Load config from URL on mount
  useEffect(() => {
    const urlConfig = loadConfigFromUrl();
    if (urlConfig) {
      setConfig(urlConfig);
    }
  }, [setConfig]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  return (
    <div className="app-layout">
      <Header />

      {/* 3D Viewport */}
      <div className="viewport-container">
        <SpinnerViewport />
        <ViewportControls />

        {/* First Run Tooltip */}
        {showFirstRunTooltip && (
          <div className="first-run-tooltip">
            <span>✨ Customize your spinner using the controls below</span>
            <button className="dismiss" onClick={dismissFirstRunTooltip}>Got it</button>
          </div>
        )}
      </div>

      {/* Configuration Panel */}
      <ConfigPanel />
    </div>
  );
}
