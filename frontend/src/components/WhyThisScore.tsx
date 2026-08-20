import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { WhyExplanationItem } from '../types';

interface WhyThisScoreProps {
  explanations: WhyExplanationItem[];
}

export const WhyThisScore: React.FC<WhyThisScoreProps> = ({ explanations }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="glass-card">
      <div 
        className="glass-card-header" 
        style={{ cursor: 'pointer', marginBottom: isOpen ? '16px' : '0', paddingBottom: isOpen ? '12px' : '0', borderBottom: isOpen ? '1px solid var(--border-subtle)' : 'none' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <h3 className="card-title">
          <HelpCircle size={20} color="#38bdf8" />
          Why This Score? (Explainable AI Engine)
        </h3>
        <button className="btn btn-sm btn-outline" style={{ border: 'none' }}>
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
      </div>

      {isOpen && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {explanations.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Analysis summary complete. No exceptional anomalies detected.
            </div>
          ) : (
            explanations.map((exp, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: exp.type === 'positive' ? 'rgba(16, 185, 129, 0.08)' : exp.type === 'warning' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(59, 130, 246, 0.08)',
                  border: `1px solid ${exp.type === 'positive' ? 'rgba(16, 185, 129, 0.2)' : exp.type === 'warning' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)'}`,
                }}
              >
                {exp.type === 'positive' && <CheckCircle size={16} color="#34d399" style={{ flexShrink: 0, marginTop: '2px' }} />}
                {exp.type === 'warning' && <AlertTriangle size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />}
                {exp.type === 'info' && <Info size={16} color="#60a5fa" style={{ flexShrink: 0, marginTop: '2px' }} />}
                <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                  {exp.text}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
