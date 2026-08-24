/**
 * SpinForge — App Header
 */

import { useCallback } from 'react';
import {
  Undo2,
  Redo2,
  Download,
  Share2,
  Shuffle,
  Save,
  FolderOpen,
  Moon,
  Sun,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useSpinnerStore } from '../../store/spinnerStore';
import { useUIStore } from '../../store/uiStore';
import { ThemeMode } from '../../types/enums';
import { generateRandomConfig } from '../../engine/randomizer/randomizer';
import { PRESETS } from '../../engine/presets/presets';
import { exportCombinedSTL } from '../../export/STLExporter';
import { exportThreeMF } from '../../export/ThreeMFExporter';
import {
  generateShareUrl,
  downloadConfigJson,
  loadConfigFromFile,
  generateSeed,
} from '../../utils/encoding';

export default function Header() {
  const undo = useSpinnerStore((s) => s.undo);
  const redo = useSpinnerStore((s) => s.redo);
  const canUndo = useSpinnerStore((s) => s.canUndo);
  const canRedo = useSpinnerStore((s) => s.canRedo);
  const config = useSpinnerStore((s) => s.config);
  const setConfig = useSpinnerStore((s) => s.setConfig);
  const spinner = useSpinnerStore((s) => s.spinner);
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const setShowExportDialog = useUIStore((s) => s.setShowExportDialog);

  const handleRandomize = useCallback(() => {
    const randomConfig = generateRandomConfig();
    setConfig(randomConfig);
  }, [setConfig]);

  const handleLoadPreset = useCallback(() => {
    const preset = PRESETS[Math.floor(Math.random() * PRESETS.length)];
    setConfig(preset.config);
  }, [setConfig]);

  const handleSave = useCallback(() => {
    downloadConfigJson(config);
  }, [config]);

  const handleLoad = useCallback(async () => {
    const loaded = await loadConfigFromFile();
    if (loaded) {
      setConfig(loaded);
    }
  }, [setConfig]);

  const handleShare = useCallback(() => {
    const url = generateShareUrl(config);
    navigator.clipboard.writeText(url).then(() => {
      alert('Share URL copied to clipboard!');
    }).catch(() => {
      // Fallback: show in prompt
      prompt('Copy this share URL:', url);
    });
  }, [config]);

  const handleExportSTL = useCallback(() => {
    if (spinner) exportCombinedSTL(spinner);
  }, [spinner]);

  const handleExport3MF = useCallback(() => {
    if (spinner) exportThreeMF(spinner);
  }, [spinner]);

  const toggleTheme = useCallback(() => {
    setTheme(theme === ThemeMode.Dark ? ThemeMode.Light : ThemeMode.Dark);
  }, [theme, setTheme]);

  const seed = generateSeed(config);

  return (
    <header className="app-header">
      {/* Left: Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '28px',
          height: '28px',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Sparkles size={16} color="white" />
        </div>
        <span style={{ fontSize: '15px', fontWeight: 700, letterSpacing: '-0.02em' }}>
          {BRAND.name}
        </span>
        <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', display: 'none' }}>
          {seed}
        </span>
      </div>

      {/* Center: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <button className="btn-icon" title="Undo (Ctrl+Z)" onClick={undo} disabled={!canUndo()}>
          <Undo2 size={16} />
        </button>
        <button className="btn-icon" title="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo()}>
          <Redo2 size={16} />
        </button>

        <div style={{ width: '1px', height: '20px', background: 'var(--color-border)', margin: '0 4px' }} />

        <button className="btn-icon" title="Surprise Me!" onClick={handleRandomize}>
          <Shuffle size={16} />
        </button>

        <div style={{ width: '1px', height: '20px', background: 'var(--color-border)', margin: '0 4px' }} />

        <button className="btn-icon" title="Save Design" onClick={handleSave}>
          <Save size={16} />
        </button>
        <button className="btn-icon" title="Load Design" onClick={handleLoad}>
          <FolderOpen size={16} />
        </button>
        <button className="btn-icon" title="Share Design" onClick={handleShare}>
          <Share2 size={16} />
        </button>
      </div>

      {/* Right: Export & Theme */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{
          fontSize: '11px',
          fontFamily: 'monospace',
          color: 'var(--color-text-tertiary)',
          padding: '2px 8px',
          background: 'var(--color-bg-secondary)',
          borderRadius: '6px',
        }}>
          {seed}
        </span>

        <button className="btn-icon" title="Toggle Theme" onClick={toggleTheme}>
          {theme === ThemeMode.Dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <button className="btn btn-secondary" onClick={handleExportSTL} style={{ fontSize: '12px', padding: '5px 10px' }}>
          <Download size={14} />
          STL
        </button>
        <button className="btn btn-primary" onClick={handleExport3MF} style={{ fontSize: '12px', padding: '5px 10px' }}>
          <Download size={14} />
          3MF
        </button>
      </div>
    </header>
  );
}
