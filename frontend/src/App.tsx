import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { MatcherPage } from './pages/MatcherPage';
import { DashboardPage } from './pages/DashboardPage';
import { JobRecommendationPage } from './pages/JobRecommendationPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { apiService } from './services/api';
import { MatchResult } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean>(false);
  const [matcherPreset, setMatcherPreset] = useState<{ resumeKey: string; jdKey: string } | null>(null);

  // Poll backend health
  useEffect(() => {
    const verifyHealth = () => {
      apiService.checkHealth().then(res => {
        setIsBackendHealthy(res.status === 'healthy');
      }).catch(() => {
        setIsBackendHealthy(false);
      });
    };

    verifyHealth();
    const interval = setInterval(verifyHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleLandingNavigate = (tab: string, preset?: { resumeKey: string; jdKey: string }) => {
    if (preset) {
      setMatcherPreset(preset);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectHistoryItem = async (id: number) => {
    try {
      const match = await apiService.getHistoryItem(id);
      setActiveTab('matcher');
      // Set preset or load into matcher
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="app-container">
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setMatcherPreset(null);
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isBackendHealthy={isBackendHealthy}
      />

      <main className="main-content">
        {activeTab === 'landing' && (
          <LandingPage onNavigate={handleLandingNavigate} />
        )}

        {activeTab === 'matcher' && (
          <MatcherPage initialPreset={matcherPreset} />
        )}

        {activeTab === 'compare' && (
          <JobRecommendationPage />
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage
            onNavigate={(tab) => setActiveTab(tab)}
            onSelectHistoryItem={handleSelectHistoryItem}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage onSelectHistoryItem={handleSelectHistoryItem} />
        )}

        {activeTab === 'settings' && (
          <SettingsPage />
        )}
      </main>
    </div>
  );
};

export default App;
