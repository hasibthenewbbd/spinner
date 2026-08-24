/**
 * SpinForge — Design Tab
 * 
 * Spinner type, arm count, arm style selector, symmetry.
 */

import { useSpinnerStore } from '../../store/spinnerStore';
import { ArmStyle, ARM_STYLE_LABELS, SpinnerType } from '../../types/enums';

export default function DesignTab() {
  const config = useSpinnerStore((s) => s.config);
  const updateConfig = useSpinnerStore((s) => s.updateConfig);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {/* Left column */}
      <div>
        <div className="control-group">
          <div className="control-group-title">Spinner Type</div>
          <select
            value={config.design.spinnerType}
            onChange={(e) => updateConfig({ design: { spinnerType: e.target.value as SpinnerType } })}
            aria-label="Spinner type"
          >
            <option value="standard">Standard</option>
            <option value="ring">Ring</option>
            <option value="bar">Bar</option>
          </select>
        </div>

        <div className="control-group">
          <div className="control-group-title">Number of Arms</div>
          <div className="slider-wrapper">
            <input
              type="range"
              min="2"
              max="12"
              step="1"
              value={config.design.armCount}
              onChange={(e) => updateConfig({ design: { armCount: parseInt(e.target.value) } })}
              aria-label="Number of arms"
            />
            <input
              type="number"
              min="2"
              max="12"
              value={config.design.armCount}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (val >= 2 && val <= 12) updateConfig({ design: { armCount: val } });
              }}
              aria-label="Arm count"
            />
          </div>
        </div>

        <div className="control-group">
          <div className="control-group-title">Symmetry</div>
          <button
            className={`toggle ${config.design.symmetry ? 'active' : ''}`}
            onClick={() => updateConfig({ design: { symmetry: !config.design.symmetry } })}
            aria-label="Toggle symmetry"
            role="switch"
            aria-checked={config.design.symmetry}
          />
        </div>
      </div>

      {/* Right column - Arm Style Grid */}
      <div>
        <div className="control-group-title">Arm Style</div>
        <div className="style-grid">
          {Object.values(ArmStyle).map((style) => (
            <button
              key={style}
              className={`style-card ${config.arms.style === style ? 'active' : ''}`}
              onClick={() => updateConfig({ arms: { style } })}
              aria-label={`Arm style: ${ARM_STYLE_LABELS[style]}`}
            >
              <ArmStyleIcon style={style} />
              <span>{ARM_STYLE_LABELS[style]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * SVG icon representing each arm style
 */
function ArmStyleIcon({ style }: { style: ArmStyle }) {
  const color = 'currentColor';
  const svgProps = { width: 32, height: 32, viewBox: '0 0 32 32', fill: 'none', stroke: color, strokeWidth: 1.5 };

  switch (style) {
    case ArmStyle.Classic:
      return (
        <svg {...svgProps}>
          <rect x="6" y="10" width="20" height="12" rx="3" />
        </svg>
      );
    case ArmStyle.Rounded:
      return (
        <svg {...svgProps}>
          <rect x="6" y="10" width="20" height="12" rx="6" />
        </svg>
      );
    case ArmStyle.Triangle:
      return (
        <svg {...svgProps}>
          <polygon points="6,22 26,16 6,10" />
        </svg>
      );
    case ArmStyle.Blade:
      return (
        <svg {...svgProps}>
          <path d="M6,14 Q14,8 22,13 Q26,15 26,16 Q26,17 22,19 Q14,24 6,18 Z" />
        </svg>
      );
    case ArmStyle.Hex:
      return (
        <svg {...svgProps}>
          <polygon points="8,12 14,10 22,10 26,16 22,22 14,22 8,20" />
        </svg>
      );
    case ArmStyle.Organic:
      return (
        <svg {...svgProps}>
          <path d="M6,16 C10,10 16,12 20,14 C24,16 26,16 26,16 C26,16 24,16 20,18 C16,20 10,22 6,16 Z" />
        </svg>
      );
    case ArmStyle.Circular:
      return (
        <svg {...svgProps}>
          <line x1="6" y1="16" x2="16" y2="16" />
          <circle cx="22" cy="16" r="6" />
        </svg>
      );
    case ArmStyle.Lightning:
      return (
        <svg {...svgProps}>
          <polyline points="6,12 12,18 14,12 20,18 22,12 26,16" />
          <polyline points="26,16 22,20 20,14 14,20 12,14 6,20" />
        </svg>
      );
    case ArmStyle.Split:
      return (
        <svg {...svgProps}>
          <path d="M6,12 L16,12 L26,8 M16,12 L16,20 M6,20 L16,20 L26,24" />
        </svg>
      );
    case ArmStyle.Gear:
      return (
        <svg {...svgProps}>
          <path d="M6,11 L8,11 L9,9 L11,9 L12,11 L14,11 L15,9 L17,9 L18,11 L20,11 L21,9 L23,9 L24,11 L26,11 L26,21 L24,21 L23,23 L21,23 L20,21 L18,21 L17,23 L15,23 L14,21 L12,21 L11,23 L9,23 L8,21 L6,21 Z" />
        </svg>
      );
    case ArmStyle.Wave:
      return (
        <svg {...svgProps}>
          <path d="M6,14 C10,10 14,18 18,14 C22,10 26,14 26,16 C26,18 22,22 18,18 C14,14 10,22 6,18 Z" />
        </svg>
      );
    case ArmStyle.Minimal:
      return (
        <svg {...svgProps}>
          <rect x="6" y="13" width="20" height="6" rx="3" />
        </svg>
      );
    default:
      return (
        <svg {...svgProps}>
          <rect x="6" y="10" width="20" height="12" rx="3" />
        </svg>
      );
  }
}
