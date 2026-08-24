/**
 * SpinForge — Print Tab
 * 
 * Print settings, material estimation, and cost calculation.
 */

import { useSpinnerStore } from '../../store/spinnerStore';
import { PrintMaterial, MATERIAL_DENSITIES } from '../../types/enums';

export default function PrintTab() {
  const config = useSpinnerStore((s) => s.config);
  const spinner = useSpinnerStore((s) => s.spinner);
  const updateConfig = useSpinnerStore((s) => s.updateConfig);

  const metadata = spinner?.metadata;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {/* Left - Print Settings */}
      <div>
        <div className="control-group">
          <div className="control-group-title">Print Settings</div>

          <div className="control-row">
            <span className="control-label">Material</span>
            <div className="control-input">
              <select
                value={config.print.material}
                onChange={(e) => {
                  const material = e.target.value as PrintMaterial;
                  updateConfig({
                    print: {
                      material,
                      filamentDensity: MATERIAL_DENSITIES[material],
                    },
                  });
                }}
                aria-label="Print material"
              >
                {Object.values(PrintMaterial).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <SliderRow label="Layer Height" value={config.print.layerHeight} min={0.05} max={0.4} step={0.05} unit="mm" onChange={(v) => updateConfig({ print: { layerHeight: v } })} />
          <SliderRow label="Nozzle" value={config.print.nozzleDiameter} min={0.2} max={1} step={0.1} unit="mm" onChange={(v) => updateConfig({ print: { nozzleDiameter: v } })} />
          <SliderRow label="Infill" value={config.print.infill} min={0} max={100} step={5} unit="%" onChange={(v) => updateConfig({ print: { infill: v } })} />
          <SliderRow label="Walls" value={config.print.walls} min={1} max={8} step={1} onChange={(v) => updateConfig({ print: { walls: v } })} />
          <SliderRow label="Speed" value={config.print.speed} min={10} max={300} step={10} unit="mm/s" onChange={(v) => updateConfig({ print: { speed: v } })} />
          <SliderRow label="Price/kg" value={config.print.filamentPricePerKg} min={5} max={100} step={1} unit="$" onChange={(v) => updateConfig({ print: { filamentPricePerKg: v } })} />
        </div>
      </div>

      {/* Right - Estimates */}
      <div>
        <div className="control-group">
          <div className="control-group-title">Estimated Print Information</div>
          <p style={{ fontSize: '11px', color: 'var(--color-text-tertiary)', marginBottom: '8px' }}>
            These are approximate estimates only.
          </p>

          {metadata && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <InfoRow label="Weight" value={`~${metadata.estimatedWeight.toFixed(1)} g`} />
              <InfoRow label="Material" value={`~${metadata.estimatedMaterialLength.toFixed(2)} m`} />
              <InfoRow label="Print Time" value={`~${metadata.estimatedPrintTime.toFixed(0)} min`} />
              <InfoRow label="Cost" value={`~$${metadata.estimatedCost.toFixed(2)}`} />
              <InfoRow label="Parts" value={`${metadata.partCount}`} />
              <InfoRow label="Vertices" value={`${metadata.vertexCount.toLocaleString()}`} />
              <InfoRow label="Triangles" value={`${metadata.triangleCount.toLocaleString()}`} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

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
          <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} aria-label={label} />
          <input type="number" min={min} max={max} step={step} value={value} onChange={(e) => { const v = parseFloat(e.target.value); if (!isNaN(v)) onChange(v); }} aria-label={`${label} value`} />
        </div>
        {unit && <span style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>{unit}</span>}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
      <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{label}</span>
      <span style={{ fontSize: '12px', fontWeight: 600 }}>{value}</span>
    </div>
  );
}
