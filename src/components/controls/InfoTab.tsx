/**
 * SpinForge — Info Tab
 * 
 * Live dimensions, validation status, and design seed.
 */

import { useMemo } from 'react';
import { useSpinnerStore } from '../../store/spinnerStore';
import { validateSpinner } from '../../engine/validation/validator';

export default function InfoTab() {
  const config = useSpinnerStore((s) => s.config);
  const spinner = useSpinnerStore((s) => s.spinner);

  const validation = useMemo(() => validateSpinner(config), [config]);
  const metadata = spinner?.metadata;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {/* Left - Dimensions */}
      <div>
        <div className="control-group">
          <div className="control-group-title">Live Dimensions</div>
          {metadata && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <DimRow label="Overall Diameter" value={`${metadata.overallDiameter.toFixed(1)} mm`} />
              <DimRow label="Overall Thickness" value={`${metadata.overallThickness.toFixed(1)} mm`} />
              <DimRow label="Bearing Diameter" value={`${metadata.bearingDiameter.toFixed(1)} mm`} />
              <DimRow label="Arm Length" value={`${metadata.armLength.toFixed(1)} mm`} />
              <DimRow label="Est. Weight" value={`~${metadata.estimatedWeight.toFixed(1)} g`} />
              <DimRow label="Parts" value={`${metadata.partCount}`} />
            </div>
          )}
        </div>
      </div>

      {/* Right - Validation */}
      <div>
        <div className="control-group">
          <div className="control-group-title">Print Validation</div>
          <div style={{ marginBottom: '8px' }}>
            {validation.valid ? (
              <span className="info-badge success">✓ Print Ready</span>
            ) : (
              <span className="info-badge error">✗ Issues Found</span>
            )}
          </div>

          {validation.errors.length > 0 && (
            <div style={{ marginBottom: '8px' }}>
              {validation.errors.map((err, i) => (
                <div key={i} style={{
                  padding: '6px 10px',
                  marginBottom: '4px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: 'var(--color-error)',
                }}>
                  ✗ {err.message}
                  {err.suggestion && (
                    <span style={{ display: 'block', fontSize: '11px', opacity: 0.8, marginTop: '2px' }}>
                      💡 {err.suggestion}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {validation.warnings.length > 0 && (
            <div>
              {validation.warnings.map((warn, i) => (
                <div key={i} style={{
                  padding: '6px 10px',
                  marginBottom: '4px',
                  background: 'rgba(245, 158, 11, 0.1)',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: 'var(--color-warning)',
                }}>
                  ⚠ {warn.message}
                  {warn.suggestion && (
                    <span style={{ display: 'block', fontSize: '11px', opacity: 0.8, marginTop: '2px' }}>
                      💡 {warn.suggestion}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {validation.valid && validation.warnings.length === 0 && (
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
              All checks passed. Your design is ready to print!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function DimRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
      <span style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>{label}</span>
      <span style={{ fontSize: '12px', fontWeight: 600, fontFamily: 'monospace' }}>{value}</span>
    </div>
  );
}
