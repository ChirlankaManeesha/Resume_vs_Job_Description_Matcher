import React, { useState } from 'react';
import { Check, AlertTriangle, PlusCircle, Sparkles, Info } from 'lucide-react';

interface SkillBadgesProps {
  matchedSkills: string[];
  missingSkills: string[];
  additionalSkills: string[];
}

export const SkillBadges: React.FC<SkillBadgesProps> = ({
  matchedSkills,
  missingSkills,
  additionalSkills,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'matched' | 'missing' | 'additional'>('all');

  return (
    <div className="glass-card">
      <div className="glass-card-header">
        <h3 className="card-title">
          <Sparkles size={20} color="#10b981" />
          Skills Intelligence & Gap Analysis
        </h3>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            className={`btn btn-sm ${activeTab === 'all' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('all')}
          >
            All ({matchedSkills.length + missingSkills.length + additionalSkills.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'matched' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('matched')}
          >
            Matched ({matchedSkills.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'missing' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('missing')}
          >
            Missing ({missingSkills.length})
          </button>
          <button
            className={`btn btn-sm ${activeTab === 'additional' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('additional')}
          >
            Additional ({additionalSkills.length})
          </button>
        </div>
      </div>

      {/* Missing Skills Warning Banner */}
      {missingSkills.length > 0 && (activeTab === 'all' || activeTab === 'missing') && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          borderRadius: '8px',
          padding: '12px 16px',
          marginBottom: '16px',
          display: 'flex',
          gap: '10px',
          alignItems: 'flex-start'
        }}>
          <Info size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.84rem', color: '#fde68a', lineHeight: '1.4' }}>
            <strong>Skill Gap Guidance:</strong> These skills were detected as important in the Job Description but were not confidently found in your resume. If you genuinely possess experience with these technologies, consider explicitly highlighting them in your project or experience descriptions.
          </div>
        </div>
      )}

      {/* Matched Skills */}
      {(activeTab === 'all' || activeTab === 'matched') && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#34d399', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Check size={16} /> Matching Skills ({matchedSkills.length})
          </div>
          {matchedSkills.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No direct taxonomy skill overlaps detected.</div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {matchedSkills.map((skill, i) => (
                <span key={i} className="skill-badge badge-matched">
                  <Check size={13} />
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Missing Skills */}
      {(activeTab === 'all' || activeTab === 'missing') && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fbbf24', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <AlertTriangle size={16} /> Missing / Gap Skills ({missingSkills.length})
          </div>
          {missingSkills.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Great job! No major skill gaps detected from the Job Description.</div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {missingSkills.map((skill, i) => (
                <span key={i} className="skill-badge badge-missing">
                  <AlertTriangle size={13} />
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Additional Skills */}
      {(activeTab === 'all' || activeTab === 'additional') && (
        <div>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#93c5fd', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <PlusCircle size={16} /> Additional Resume Skills ({additionalSkills.length})
          </div>
          {additionalSkills.length === 0 ? (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No additional skills detected outside the JD profile.</div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {additionalSkills.map((skill, i) => (
                <span key={i} className="skill-badge badge-additional">
                  {skill}
                </span>
              ))}
            </div>
          )}
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            *These skills demonstrate versatility and breadth, but were not core keywords identified in the JD.
          </div>
        </div>
      )}
    </div>
  );
};
