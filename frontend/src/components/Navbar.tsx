import React from 'react';
import { 
  Sparkles, 
  FileSearch, 
  Layers, 
  Compass, 
  History, 
  Settings as SettingsIcon,
  Activity
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isBackendHealthy: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, isBackendHealthy }) => {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="nav-brand" onClick={() => setActiveTab('landing')}>
          <div className="brand-icon">
            <Sparkles size={20} />
          </div>
          <div>
            <span className="brand-title">ResumeMatch AI</span>
          </div>
          <span className="brand-badge">Sentence Transformers</span>
        </div>

        <div className="nav-links">
          <button 
            className={`nav-item ${activeTab === 'matcher' ? 'active' : ''}`}
            onClick={() => setActiveTab('matcher')}
          >
            <FileSearch size={16} />
            <span>Analyze Match</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'compare' ? 'active' : ''}`}
            onClick={() => setActiveTab('compare')}
          >
            <Compass size={16} />
            <span>Multi-Job Rank</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <Layers size={16} />
            <span>Dashboard</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <History size={16} />
            <span>History</span>
          </button>

          <button 
            className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <SettingsIcon size={16} />
            <span>Weights & Privacy</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: isBackendHealthy ? '#34d399' : '#f87171' }}>
          <Activity size={14} />
          <span>{isBackendHealthy ? 'AI Engine Online' : 'Connecting Engine...'}</span>
        </div>
      </div>
    </nav>
  );
};
