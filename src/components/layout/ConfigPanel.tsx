/**
 * SpinForge — Configuration Panel
 * 
 * Tabbed panel with Design, Geometry, Colors, Print, Export tabs.
 */

import { useUIStore } from '../../store/uiStore';
import DesignTab from '../controls/DesignTab';
import GeometryTab from '../controls/GeometryTab';
import ColorsTab from '../controls/ColorsTab';
import PrintTab from '../controls/PrintTab';
import InfoTab from '../controls/InfoTab';

const TABS = [
  { id: 'design', label: 'Design' },
  { id: 'geometry', label: 'Geometry' },
  { id: 'colors', label: 'Colors' },
  { id: 'print', label: 'Print' },
  { id: 'info', label: 'Info' },
];

export default function ConfigPanel() {
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);
  const isMobileControlsOpen = useUIStore((s) => s.isMobileControlsOpen);
  const setMobileControlsOpen = useUIStore((s) => s.setMobileControlsOpen);

  const renderTab = () => {
    switch (activeTab) {
      case 'design': return <DesignTab />;
      case 'geometry': return <GeometryTab />;
      case 'colors': return <ColorsTab />;
      case 'print': return <PrintTab />;
      case 'info': return <InfoTab />;
      default: return <DesignTab />;
    }
  };

  return (
    <div className={`config-panel ${isMobileControlsOpen ? 'open' : ''}`}>
      {/* Mobile handle */}
      <button
        className="config-tab"
        style={{
          display: 'none',
          width: '100%',
          textAlign: 'center',
          padding: '14px',
          fontSize: '14px',
          fontWeight: 600,
        }}
        onClick={() => setMobileControlsOpen(!isMobileControlsOpen)}
      >
        {isMobileControlsOpen ? '▼ Hide Controls' : '▲ Show Controls'}
      </button>

      <div className="config-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`config-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            aria-selected={activeTab === tab.id}
            role="tab"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="config-content" role="tabpanel">
        {renderTab()}
      </div>
    </div>
  );
}
