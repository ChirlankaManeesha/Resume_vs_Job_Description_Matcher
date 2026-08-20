import React from 'react';
import { Award, Briefcase, GraduationCap, Code, CheckCircle, Brain } from 'lucide-react';
import { MatchResult } from '../types';

interface ScoreBreakdownProps {
  result: MatchResult;
}

export const ScoreBreakdown: React.FC<ScoreBreakdownProps> = ({ result }) => {
  const items = [
    {
      title: 'Skill Match',
      weight: '40%',
      score: result.skill_match,
      icon: <Code size={18} color="#60a5fa" />,
      color: '#3b82f6',
      desc: `${result.matched_skills.length} matched vs ${result.missing_skills.length} gaps`,
    },
    {
      title: 'Experience Match',
      weight: '25%',
      score: result.experience_match,
      icon: <Briefcase size={18} color="#34d399" />,
      color: '#10b981',
      desc: result.experience_details,
    },
    {
      title: 'Responsibility Match',
      weight: '20%',
      score: result.responsibility_match,
      icon: <CheckCircle size={18} color="#38bdf8" />,
      color: '#06b6d4',
      desc: 'Semantic overlap across key duty bullet points',
    },
    {
      title: 'Education Match',
      weight: '10%',
      score: result.education_match,
      icon: <GraduationCap size={18} color="#a78bfa" />,
      color: '#8b5cf6',
      desc: result.education_details,
    },
    {
      title: 'Certifications',
      weight: '5%',
      score: result.certification_match,
      icon: <Award size={18} color="#f59e0b" />,
      color: '#f59e0b',
      desc: result.certification_details || 'Evaluated against requirements',
    },
    {
      title: 'Full Semantic Vector',
      weight: 'Holistic',
      score: result.semantic_similarity,
      icon: <Brain size={18} color="#f472b6" />,
      color: '#ec4899',
      desc: 'SentenceTransformer full-text cosine vector similarity',
    }
  ];

  return (
    <div className="glass-card" style={{ height: '100%' }}>
      <div className="glass-card-header">
        <h3 className="card-title">
          <Award size={20} color="#3b82f6" />
          Dimension Score Breakdown
        </h3>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Weighted Metrics</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {items.map((item, idx) => (
          <div key={idx} style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {item.icon}
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.title}</span>
                <span style={{ fontSize: '0.75rem', padding: '1px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>
                  {item.weight}
                </span>
              </div>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: item.color }}>
                {item.score}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="progress-bar-bg">
              <div
                className="progress-bar-fill"
                style={{
                  width: `${Math.min(100, Math.max(0, item.score))}%`,
                  background: `linear-gradient(90deg, ${item.color}, ${item.color}cc)`,
                  boxShadow: `0 0 8px ${item.color}55`
                }}
              />
            </div>

            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px', lineHeight: '1.3' }}>
              {item.desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
