import React from 'react';
import { Lightbulb, ArrowUpRight } from 'lucide-react';

interface RecommendationsProps {
  recommendations: string[];
}

export const RecommendationsCard: React.FC<RecommendationsProps> = ({ recommendations }) => {
  return (
    <div className="glass-card">
      <div className="glass-card-header">
        <h3 className="card-title">
          <Lightbulb size={20} color="#f59e0b" />
          Actionable Resume Optimization Recommendations
        </h3>
        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Gap-Driven Suggestions</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {recommendations.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Your resume is strongly tailored to this Job Description! Keep your achievements updated with metrics.
          </div>
        ) : (
          recommendations.map((rec, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: '8px',
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
              }}
            >
              <div style={{ background: 'rgba(245, 158, 11, 0.15)', padding: '6px', borderRadius: '6px', color: '#f59e0b' }}>
                <ArrowUpRight size={16} />
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: '1.45' }}>
                {rec}
              </div>
            </div>
          ))
        )}
      </div>

      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '14px', fontStyle: 'italic' }}>
        *Note: Always maintain strict honesty on your resume. Only add skills or responsibilities that you have genuinely practiced or studied.
      </div>
    </div>
  );
};
