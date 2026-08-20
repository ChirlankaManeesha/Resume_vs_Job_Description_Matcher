import React from 'react';
import { Trophy, CheckCircle, ArrowUpRight } from 'lucide-react';
import { JobComparisonItem } from '../types';

interface ComparisonTableProps {
  jobs: JobComparisonItem[];
  bestJobTitle?: string;
  onSelectJob?: (job: JobComparisonItem) => void;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({ jobs, bestJobTitle, onSelectJob }) => {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
        <thead>
          <tr style={{ background: 'rgba(15, 23, 42, 0.9)', borderBottom: '1px solid var(--border-subtle)' }}>
            <th style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Rank / Job Title</th>
            <th style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Overall Score</th>
            <th style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Skill Match</th>
            <th style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Experience</th>
            <th style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Responsibilities</th>
            <th style={{ padding: '14px 16px', color: 'var(--text-secondary)', fontWeight: 600 }}>Top Matched Skills</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job, idx) => {
            const isBest = job.job_title === bestJobTitle || idx === 0;
            return (
              <tr
                key={idx}
                style={{
                  borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                  background: isBest ? 'rgba(59, 130, 246, 0.07)' : 'transparent',
                  transition: 'background 0.2s ease',
                  cursor: onSelectJob ? 'pointer' : 'default'
                }}
                onClick={() => onSelectJob && onSelectJob(job)}
              >
                {/* Title & Rank */}
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isBest ? (
                      <span style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#fff', padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Trophy size={12} /> #1 Best Match
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.85rem' }}>
                        #{idx + 1}
                      </span>
                    )}
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{job.job_title}</div>
                      {job.company && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{job.company}</div>}
                    </div>
                  </div>
                </td>

                {/* Overall Score */}
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{
                      fontWeight: 800,
                      fontSize: '1.05rem',
                      color: job.overall_score >= 80 ? '#34d399' : job.overall_score >= 60 ? '#38bdf8' : '#fbbf24'
                    }}>
                      {job.overall_score}%
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({job.classification})</span>
                  </div>
                </td>

                {/* Skill Match */}
                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#60a5fa' }}>
                  {job.skill_match}%
                </td>

                {/* Experience */}
                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#34d399' }}>
                  {job.experience_match}%
                </td>

                {/* Responsibilities */}
                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#06b6d4' }}>
                  {job.responsibility_match}%
                </td>

                {/* Top Matched Skills */}
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {job.top_matched_skills.map((s, si) => (
                      <span key={si} style={{ background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
