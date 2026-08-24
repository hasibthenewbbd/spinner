/**
 * SpinForge — Viewport Controls Overlay
 * 
 * Camera view buttons, toggle controls overlaid on the 3D viewport.
 */

import { useCallback } from 'react';
import {
  RotateCcw,
  Grid3X3,
  Eye,
  EyeOff,
  Box,
  Maximize2,
  Play,
  Pause,
  Layers,
  Move3D,
  Sun,
  Zap,
} from 'lucide-react';
import { useSpinnerStore } from '../../store/spinnerStore';

export default function ViewportControls() {
  const viewSettings = useSpinnerStore((s) => s.viewSettings);
  const setViewSetting = useSpinnerStore((s) => s.setViewSetting);
  const selectedPartId = useSpinnerStore((s) => s.selectedPartId);
  const spinner = useSpinnerStore((s) => s.spinner);

  // Find selected part info
  const selectedPart = spinner?.parts.find((p) => p.id === selectedPartId);

  return (
    <>
      {/* Top-Left: View Camera Presets */}
      <div className="viewport-overlay top-left">
        <button
          className="viewport-btn"
          title="Front View"
          onClick={() => {/* Camera animation handled in viewport */}}
        >
          F
        </button>
        <button className="viewport-btn" title="Top View">T</button>
        <button className="viewport-btn" title="Side View">S</button>
        <button className="viewport-btn" title="Isometric View">I</button>
      </div>

      {/* Top-Right: Toggle Controls */}
      <div className="viewport-overlay top-right">
        <button
          className={`viewport-btn ${viewSettings.showGrid ? 'active' : ''}`}
          title="Toggle Grid"
          onClick={() => setViewSetting('showGrid', !viewSettings.showGrid)}
        >
          <Grid3X3 size={14} />
        </button>
        <button
          className={`viewport-btn ${viewSettings.wireframe ? 'active' : ''}`}
          title="Wireframe Mode"
          onClick={() => setViewSetting('wireframe', !viewSettings.wireframe)}
        >
          <Box size={14} />
        </button>
        <button
          className={`viewport-btn ${viewSettings.xray ? 'active' : ''}`}
          title="X-Ray Mode"
          onClick={() => setViewSetting('xray', !viewSettings.xray)}
        >
          <Eye size={14} />
        </button>
        <button
          className={`viewport-btn ${viewSettings.showShadows ? 'active' : ''}`}
          title="Toggle Shadows"
          onClick={() => setViewSetting('showShadows', !viewSettings.showShadows)}
        >
          <Sun size={14} />
        </button>
        <button
          className={`viewport-btn ${viewSettings.autoRotate ? 'active' : ''}`}
          title="Auto Rotate"
          onClick={() => setViewSetting('autoRotate', !viewSettings.autoRotate)}
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Bottom-Left: Spin Preview */}
      <div className="viewport-overlay bottom-left" style={{ alignItems: 'center', gap: '8px' }}>
        <button
          className={`viewport-btn ${viewSettings.spinPreview ? 'active' : ''}`}
          title={viewSettings.spinPreview ? 'Pause Spin' : 'Play Spin'}
          onClick={() => setViewSetting('spinPreview', !viewSettings.spinPreview)}
        >
          {viewSettings.spinPreview ? <Pause size={14} /> : <Play size={14} />}
        </button>
        {viewSettings.spinPreview && (
          <div style={{ display: 'flex', gap: '2px' }}>
            {[0.5, 1, 2, 4].map((speed) => (
              <button
                key={speed}
                className={`viewport-btn ${viewSettings.spinSpeed === speed ? 'active' : ''}`}
                style={{ fontSize: '10px', width: '28px', height: '24px' }}
                onClick={() => setViewSetting('spinSpeed', speed)}
              >
                {speed}x
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom-Right: Exploded View */}
      <div className="viewport-overlay bottom-right" style={{ alignItems: 'center', gap: '8px' }}>
        <Layers size={14} style={{ color: 'var(--color-text-secondary)' }} />
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={viewSettings.explodedAmount}
          onChange={(e) => setViewSetting('explodedAmount', parseFloat(e.target.value))}
          style={{ width: '80px' }}
          title="Exploded View"
        />
      </div>

      {/* Selected Part Info */}
      {selectedPart && (
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '10px',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          }}
        >
          <div
            style={{
              width: '12px',
              height: '12px',
              borderRadius: '3px',
              background: selectedPart.color,
            }}
          />
          <span style={{ fontWeight: 600 }}>Selected:</span>
          <span style={{ color: 'var(--color-text-secondary)' }}>{selectedPart.name}</span>
          <span className="info-badge">{selectedPart.type}</span>
        </div>
      )}
    </>
  );
}
