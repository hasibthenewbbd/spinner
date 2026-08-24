/**
 * SpinForge — Geometry Tab
 * 
 * Hub, arm, ring, and rod geometry controls.
 */

import { useSpinnerStore } from '../../store/spinnerStore';
import {
  BearingPreset,
  BEARING_DIMENSIONS,
  RingStyle,
  RING_STYLE_LABELS,
  RodStyle,
  ROD_STYLE_LABELS,
} from '../../types/enums';

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="control-row">
      <span className="control-label">{label}</span>
      <div className="control-input">
        <div className="slider-wrapper">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            aria-label={label}
          />
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isNaN(v) && v >= min && v <= max) onChange(v);
            }}
            aria-label={`${label} value`}
          />
        </div>
        {unit && <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>{unit}</span>}
      </div>
    </div>
  );
}

export default function GeometryTab() {
  const config = useSpinnerStore((s) => s.config);
  const updateConfig = useSpinnerStore((s) => s.updateConfig);

  const handleBearingPreset = (preset: BearingPreset) => {
    const dims = BEARING_DIMENSIONS[preset];
    updateConfig({
      hub: {
        bearingPreset: preset,
        bearingDiameter: dims.outerDiameter,
        bearingDepth: dims.width,
        bearingInnerDiameter: dims.innerDiameter,
      },
    });
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {/* Left column — Hub & Arms */}
      <div>
        {/* Hub */}
        <div className="control-group">
          <div className="control-group-title">Center Hub</div>
          <SliderRow label="Diameter" value={config.hub.outerDiameter} min={10} max={60} step={0.5} unit="mm" onChange={(v) => updateConfig({ hub: { outerDiameter: v } })} />
          <SliderRow label="Thickness" value={config.hub.thickness} min={3} max={20} step={0.5} unit="mm" onChange={(v) => updateConfig({ hub: { thickness: v } })} />

          <div className="control-row">
            <span className="control-label">Bearing</span>
            <div className="control-input">
              <select
                value={config.hub.bearingPreset}
                onChange={(e) => handleBearingPreset(e.target.value as BearingPreset)}
                aria-label="Bearing preset"
              >
                <option value="608">608 (22×8×7mm)</option>
                <option value="625">625 (16×5×5mm)</option>
                <option value="626">626 (19×6×6mm)</option>
                <option value="627">627 (22×7×7mm)</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          {config.hub.bearingPreset === BearingPreset.Custom && (
            <>
              <SliderRow label="Bearing OD" value={config.hub.bearingDiameter} min={5} max={40} step={0.5} unit="mm" onChange={(v) => updateConfig({ hub: { bearingDiameter: v } })} />
              <SliderRow label="Bearing ID" value={config.hub.bearingInnerDiameter} min={2} max={20} step={0.5} unit="mm" onChange={(v) => updateConfig({ hub: { bearingInnerDiameter: v } })} />
              <SliderRow label="Bearing Width" value={config.hub.bearingDepth} min={2} max={15} step={0.5} unit="mm" onChange={(v) => updateConfig({ hub: { bearingDepth: v } })} />
            </>
          )}

          <SliderRow label="Tolerance" value={config.hub.tolerance} min={0} max={1} step={0.05} unit="mm" onChange={(v) => updateConfig({ hub: { tolerance: v } })} />
        </div>

        {/* Arms */}
        <div className="control-group">
          <div className="control-group-title">Arms</div>
          <SliderRow label="Length" value={config.arms.length} min={10} max={80} step={0.5} unit="mm" onChange={(v) => updateConfig({ arms: { length: v } })} />
          <SliderRow label="Width" value={config.arms.width} min={3} max={40} step={0.5} unit="mm" onChange={(v) => updateConfig({ arms: { width: v } })} />
          <SliderRow label="Thickness" value={config.arms.thickness} min={2} max={15} step={0.5} unit="mm" onChange={(v) => updateConfig({ arms: { thickness: v } })} />
          <SliderRow label="Taper" value={config.arms.taper} min={0} max={0.9} step={0.05} onChange={(v) => updateConfig({ arms: { taper: v } })} />
          <SliderRow label="Curvature" value={config.arms.curvature} min={0} max={1} step={0.05} onChange={(v) => updateConfig({ arms: { curvature: v } })} />
          <SliderRow label="Corner R" value={config.arms.cornerRadius} min={0} max={10} step={0.5} unit="mm" onChange={(v) => updateConfig({ arms: { cornerRadius: v } })} />
        </div>
      </div>

      {/* Right column — Rings & Rods */}
      <div>
        {/* Rings */}
        <div className="control-group">
          <div className="control-group-title">Outer Rings</div>
          <div className="control-row">
            <span className="control-label">Enabled</span>
            <button
              className={`toggle ${config.rings.enabled ? 'active' : ''}`}
              onClick={() => updateConfig({ rings: { enabled: !config.rings.enabled } })}
              aria-label="Toggle rings"
              role="switch"
              aria-checked={config.rings.enabled}
            />
          </div>
          {config.rings.enabled && (
            <>
              <SliderRow label="Count" value={config.rings.count} min={1} max={8} step={1} onChange={(v) => updateConfig({ rings: { count: v } })} />
              <SliderRow label="Thickness" value={config.rings.thickness} min={1} max={10} step={0.5} unit="mm" onChange={(v) => updateConfig({ rings: { thickness: v } })} />
              <SliderRow label="Spacing" value={config.rings.spacing} min={1} max={20} step={0.5} unit="mm" onChange={(v) => updateConfig({ rings: { spacing: v } })} />
              <div className="control-row">
                <span className="control-label">Style</span>
                <div className="control-input">
                  <select
                    value={config.rings.style}
                    onChange={(e) => updateConfig({ rings: { style: e.target.value as RingStyle } })}
                    aria-label="Ring style"
                  >
                    {Object.values(RingStyle).map((s) => (
                      <option key={s} value={s}>{RING_STYLE_LABELS[s]}</option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Rods */}
        <div className="control-group">
          <div className="control-group-title">Connectors / Rods</div>
          <div className="control-row">
            <span className="control-label">Enabled</span>
            <button
              className={`toggle ${config.rods.enabled ? 'active' : ''}`}
              onClick={() => updateConfig({ rods: { enabled: !config.rods.enabled } })}
              aria-label="Toggle rods"
              role="switch"
              aria-checked={config.rods.enabled}
            />
          </div>
          {config.rods.enabled && (
            <>
              <div className="control-row">
                <span className="control-label">Style</span>
                <div className="control-input">
                  <select
                    value={config.rods.style}
                    onChange={(e) => updateConfig({ rods: { style: e.target.value as RodStyle } })}
                    aria-label="Rod style"
                  >
                    {Object.values(RodStyle).map((s) => (
                      <option key={s} value={s}>{ROD_STYLE_LABELS[s]}</option>
                    ))}
                  </select>
                </div>
              </div>
              <SliderRow label="Diameter" value={config.rods.diameter} min={1} max={10} step={0.5} unit="mm" onChange={(v) => updateConfig({ rods: { diameter: v } })} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
