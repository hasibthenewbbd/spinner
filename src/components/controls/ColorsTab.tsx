/**
 * SpinForge — Colors Tab
 * 
 * Color mode selector, per-part color pickers, filament presets, custom HEX.
 */

import { useSpinnerStore } from '../../store/spinnerStore';
import { ColorMode, COLOR_MODE_LABELS, FILAMENT_COLORS } from '../../types/enums';

export default function ColorsTab() {
  const config = useSpinnerStore((s) => s.config);
  const updateConfig = useSpinnerStore((s) => s.updateConfig);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {/* Left - Color Mode & Part Colors */}
      <div>
        <div className="control-group">
          <div className="control-group-title">Color Mode</div>
          <select
            value={config.colors.mode}
            onChange={(e) => updateConfig({ colors: { mode: e.target.value as ColorMode } })}
            aria-label="Color mode"
            style={{ width: '100%' }}
          >
            {Object.values(ColorMode).map((mode) => (
              <option key={mode} value={mode}>{COLOR_MODE_LABELS[mode]}</option>
            ))}
          </select>
        </div>

        {/* Part colors based on mode */}
        <div className="control-group">
          <div className="control-group-title">Part Colors</div>

          <ColorRow
            label="Hub"
            value={config.colors.hub}
            onChange={(v) => updateConfig({ colors: { hub: v } })}
          />

          {config.colors.mode !== ColorMode.Single && (
            <>
              <ColorRow
                label="Arms"
                value={config.colors.arms}
                onChange={(v) => updateConfig({ colors: { arms: v } })}
              />
              <ColorRow
                label="Rings"
                value={config.colors.rings}
                onChange={(v) => updateConfig({ colors: { rings: v } })}
              />
              <ColorRow
                label="Rods"
                value={config.colors.rods}
                onChange={(v) => updateConfig({ colors: { rods: v } })}
              />
              <ColorRow
                label="Accents"
                value={config.colors.accents}
                onChange={(v) => updateConfig({ colors: { accents: v } })}
              />
            </>
          )}
        </div>

        {/* Alternating Colors */}
        {config.colors.mode === ColorMode.Alternating && (
          <div className="control-group">
            <div className="control-group-title">Alternating Colors</div>
            <ColorRow
              label="Color A"
              value={config.colors.alternateColors[0]}
              onChange={(v) => updateConfig({ colors: { alternateColors: [v, config.colors.alternateColors[1]] } })}
            />
            <ColorRow
              label="Color B"
              value={config.colors.alternateColors[1]}
              onChange={(v) => updateConfig({ colors: { alternateColors: [config.colors.alternateColors[0], v] } })}
            />
          </div>
        )}
      </div>

      {/* Right - Filament Presets */}
      <div>
        <div className="control-group">
          <div className="control-group-title">Filament Color Presets</div>
          <div className="color-grid">
            {FILAMENT_COLORS.map((fc) => (
              <button
                key={fc.name}
                className="color-swatch"
                style={{ background: fc.hex }}
                title={fc.name}
                onClick={() => {
                  // Apply to the active color context
                  if (config.colors.mode === ColorMode.Single) {
                    updateConfig({ colors: { hub: fc.hex } });
                  } else {
                    updateConfig({ colors: { hub: fc.hex } });
                  }
                }}
                aria-label={`Filament color: ${fc.name}`}
              />
            ))}
          </div>
        </div>

        <div className="control-group">
          <div className="control-group-title">Custom Color</div>
          <div className="control-row">
            <input
              type="color"
              value={config.colors.hub}
              onChange={(e) => updateConfig({ colors: { hub: e.target.value } })}
              style={{
                width: '40px',
                height: '32px',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                background: 'none',
              }}
              aria-label="Custom color picker"
            />
            <input
              type="text"
              value={config.colors.hub}
              onChange={(e) => {
                if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                  updateConfig({ colors: { hub: e.target.value } });
                }
              }}
              placeholder="#000000"
              style={{
                width: '90px',
                padding: '4px 8px',
                fontSize: '12px',
                fontFamily: 'monospace',
                background: 'var(--color-bg-secondary)',
                color: 'var(--color-text)',
                border: '1px solid var(--color-border)',
                borderRadius: '6px',
              }}
              aria-label="Custom HEX color"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="control-row">
      <span className="control-label">{label}</span>
      <div className="control-input" style={{ gap: '6px' }}>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: '28px',
            height: '28px',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            background: 'none',
            padding: 0,
          }}
          aria-label={`${label} color`}
        />
        <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--color-text-secondary)' }}>
          {value}
        </span>
      </div>
    </div>
  );
}
