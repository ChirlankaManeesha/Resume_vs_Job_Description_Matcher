import React, { useEffect, useState } from 'react';
import { History as HistoryIcon, Trash2, ArrowRight, Eye, RefreshCw, AlertTriangle, Shield } from 'lucide-react';
import { apiService } from '../services/api';
import { HistoryItem } from '../types';

interface HistoryPageProps {
  onSelectHistoryItem: (id: number) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onSelectHistoryItem }) => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const data = await apiService.getHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to permanently delete this analysis record?')) return;
    setDeletingId(id);
    try {
      await apiService.deleteHistoryItem(id);
      setHistory(history.filter(h => h.id !== id));
    } catch (err) {
      alert('Failed to delete history item.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '6px' }}>
            Analysis History & Audit Log
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Review past match evaluations, inspect detailed breakdowns, or purge records for confidentiality.
          </p>
        </div>

        <button className="btn btn-secondary" onClick={fetchHistory} disabled={isLoading}>
          <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh History</span>
        </button>
      </div>

      <div className="glass-card">
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 10px auto' }} />
            <div>Loading analysis records...</div>
          </div>
        ) : history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <HistoryIcon size={44} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
            <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>No Analysis History Found</div>
            <p style={{ fontSize: '0.85rem', marginTop: '6px', maxWidth: '420px', margin: '6px auto 0 auto' }}>
              Your past match reports will appear here once you run evaluations on the Matcher page.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {history.map((item) => (
              <div
                key={item.id}
                style={{
                  background: 'rgba(15, 23, 42, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '16px',
                  transition: 'border-color 0.2s ease',
                  cursor: 'pointer'
                }}
                onClick={() => onSelectHistoryItem(item.id)}
              >
                {/* Left info */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {item.job_title}
                    </h3>
                    <span style={{
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: item.overall_score >= 80 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                      color: item.overall_score >= 80 ? '#34d399' : '#60a5fa',
                      fontWeight: 700
                    }}>
                      {item.overall_score}% Match
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    <span>{item.created_at ? new Date(item.created_at).toLocaleString() : 'Recent'}</span>
                    <span>•</span>
                    <span>Skills: {item.skill_score}%</span>
                    <span>•</span>
                    <span>Exp: {item.experience_score}%</span>
                    <span>•</span>
                    <span>ATS: {item.ats_score}%</span>
                  </div>

                  {item.missing_skills && item.missing_skills.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.78rem', color: '#fbbf24' }}>
                      <AlertTriangle size={13} />
                      <span>Skill gaps: {item.missing_skills.slice(0, 3).join(', ')}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectHistoryItem(item.id);
                    }}
                  >
                    <Eye size={14} />
                    <span>View Report</span>
                  </button>

                  <button
                    className="btn btn-sm btn-outline"
                    style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                    disabled={deletingId === item.id}
                    onClick={(e) => handleDelete(item.id, e)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
