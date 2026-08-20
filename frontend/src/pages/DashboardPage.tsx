import React, { useEffect, useState } from 'react';
import { 
  BarChart3, 
  Layers, 
  Trophy, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle, 
  History as HistoryIcon,
  Sparkles
} from 'lucide-react';
import { apiService } from '../services/api';
import { HistoryItem } from '../types';

interface DashboardPageProps {
  onNavigate: (tab: string) => void;
  onSelectHistoryItem: (id: number) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onSelectHistoryItem }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    apiService.getHistory().then(data => {
      setHistory(data);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });
  }, []);

  const totalAnalyses = history.length;
  const avgScore = totalAnalyses > 0
    ? Math.round(history.reduce((acc, h) => acc + h.overall_score, 0) / totalAnalyses)
    : 0;

  const bestMatch = totalAnalyses > 0
    ? [...history].sort((a, b) => b.overall_score - a.overall_score)[0]
    : null;

  // Aggregate missing skills across history
  const missingSkillCount: Record<string, number> = {};
  history.forEach(h => {
    (h.missing_skills || []).forEach(s => {
      missingSkillCount[s] = (missingSkillCount[s] || 0) + 1;
    });
  });

  const topMissingSkill = Object.entries(missingSkillCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Docker / Cloud';

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '6px' }}>
            Candidate Intelligence Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Holistic metrics, score trajectories, and recurring skill gaps across past evaluations.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => onNavigate('matcher')}>
          <Sparkles size={16} />
          <span>New Analysis</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid-4" style={{ marginBottom: '28px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#60a5fa', marginBottom: '8px' }}>
            <Layers size={20} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Total Analyses</span>
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{totalAnalyses}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Recorded evaluations</div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#34d399', marginBottom: '8px' }}>
            <BarChart3 size={20} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Average Match</span>
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: avgScore >= 75 ? '#34d399' : '#38bdf8' }}>
            {avgScore > 0 ? `${avgScore}%` : '—'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Across analyzed roles</div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#fbbf24', marginBottom: '8px' }}>
            <Trophy size={20} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Best Match</span>
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {bestMatch ? `${bestMatch.job_title}` : 'None Yet'}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 700, marginTop: '4px' }}>
            {bestMatch ? `${bestMatch.overall_score}% Match Score` : 'Run a match first'}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#f87171', marginBottom: '8px' }}>
            <AlertTriangle size={20} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Top Skill Gap</span>
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#f59e0b' }}>
            {topMissingSkill}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>Most frequent gap requirement</div>
        </div>
      </div>

      {/* Recent Analyses List */}
      <div className="glass-card">
        <div className="glass-card-header">
          <h2 className="card-title">
            <HistoryIcon size={20} color="#8b5cf6" />
            Recent Match Evaluations
          </h2>
          <button className="btn btn-sm btn-outline" onClick={() => onNavigate('history')}>
            <span>View All History</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <Layers size={40} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
            <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>No analysis records yet</div>
            <p style={{ fontSize: '0.85rem', marginTop: '6px', maxWidth: '400px', margin: '6px auto 16px auto' }}>
              Upload your resume and paste a job description to get your first detailed compatibility score.
            </p>
            <button className="btn btn-sm btn-primary" onClick={() => onNavigate('matcher')}>
              Analyze Match Now
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px 14px' }}>Position Title</th>
                  <th style={{ padding: '12px 14px' }}>Match Score</th>
                  <th style={{ padding: '12px 14px' }}>Skill Match</th>
                  <th style={{ padding: '12px 14px' }}>Experience</th>
                  <th style={{ padding: '12px 14px' }}>ATS Score</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 6).map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '14px' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.job_title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'Recent'}
                      </div>
                    </td>
                    <td style={{ padding: '14px' }}>
                      <span style={{
                        fontWeight: 800,
                        color: item.overall_score >= 80 ? '#34d399' : item.overall_score >= 60 ? '#38bdf8' : '#fbbf24'
                      }}>
                        {item.overall_score}%
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '6px' }}>
                        ({item.classification})
                      </span>
                    </td>
                    <td style={{ padding: '14px', fontWeight: 600, color: '#60a5fa' }}>{item.skill_score}%</td>
                    <td style={{ padding: '14px', fontWeight: 600, color: '#34d399' }}>{item.experience_score}%</td>
                    <td style={{ padding: '14px', fontWeight: 600, color: '#8b5cf6' }}>{item.ats_score}%</td>
                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => onSelectHistoryItem(item.id)}
                      >
                        Inspect Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
