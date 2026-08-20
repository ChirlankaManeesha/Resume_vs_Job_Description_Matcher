import React from 'react';
import { CheckCircle2, ArrowRight, Layers } from 'lucide-react';
import { ResponsibilityPair } from '../types';

interface ResponsibilityMatcherProps {
  score: number;
  pairs: ResponsibilityPair[];
}

export const ResponsibilityMatcher: React.FC<ResponsibilityMatcherProps> = ({ score, pairs }) => {
  return (
    <div className="glass-card">
      <div className="glass-card-header">
        <h3 className="card-title">
          <Layers size={20} color="#06b6d4" />
          Semantic Responsibility Alignment
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Responsibility Similarity:</span>
          <span style={{ fontSize: '1.1rem', fontWeight: 700, color: '#06b6d4' }}>{score}%</span>
        </div>
      </div>

      <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        The system analyzes the semantic intent of your resume accomplishments against the core job responsibilities, identifying conceptual equivalencies even when specific phrasing differs.
      </div>

      {pairs.length === 0 ? (
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
          No granular responsibility bullets could be extracted for side-by-side comparison.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {pairs.map((pair, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: '8px',
                padding: '14px',
                display: 'grid',
                gridTemplateColumns: '1fr auto 1fr auto',
                gap: '12px',
                alignItems: 'center',
              }}
            >
              {/* JD Statement */}
              <div>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#38bdf8', fontWeight: 700, marginBottom: '4px' }}>
                  Target Job Duty
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                  "{pair.jd_responsibility}"
                </div>
              </div>

              {/* Arrow */}
              <div style={{ color: 'var(--text-muted)' }}>
                <ArrowRight size={18} />
              </div>

              {/* Resume Statement */}
              <div>
                <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: '#34d399', fontWeight: 700, marginBottom: '4px' }}>
                  Matched Resume Experience
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  "{pair.resume_responsibility}"
                </div>
              </div>

              {/* Similarity Badge */}
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    background: pair.similarity_score >= 75 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                    color: pair.similarity_score >= 75 ? '#34d399' : '#60a5fa',
                    border: `1px solid ${pair.similarity_score >= 75 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(59, 130, 246, 0.3)'}`,
                  }}
                >
                  <CheckCircle2 size={12} />
                  {pair.similarity_score}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
