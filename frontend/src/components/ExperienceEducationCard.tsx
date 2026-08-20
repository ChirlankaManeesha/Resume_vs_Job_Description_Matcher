import React from 'react';
import { Briefcase, GraduationCap, Award, CheckCircle, AlertCircle } from 'lucide-react';
import { MatchResult } from '../types';

interface ExperienceEducationProps {
  result: MatchResult;
}

export const ExperienceEducationCard: React.FC<ExperienceEducationProps> = ({ result }) => {
  const isExpSatisfied = result.experience_status === 'Satisfied';
  const isEduSatisfied = result.education_status === 'Strong Match';

  return (
    <div className="grid-2">
      {/* Experience Card */}
      <div className="glass-card">
        <div className="glass-card-header">
          <h3 className="card-title">
            <Briefcase size={20} color="#10b981" />
            Experience Analysis
          </h3>
          <span style={{
            fontSize: '0.78rem',
            padding: '3px 8px',
            borderRadius: '4px',
            background: isExpSatisfied ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            color: isExpSatisfied ? '#34d399' : '#fbbf24',
            fontWeight: 600
          }}>
            {result.experience_status}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '14px', background: 'rgba(15, 23, 42, 0.5)', padding: '12px 16px', borderRadius: '8px' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Required by JD</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {result.required_experience_years > 0 ? `${result.required_experience_years}+ years` : 'Flexible'}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Detected in Resume</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: isExpSatisfied ? '#34d399' : '#fbbf24' }}>
              ~{result.detected_experience_years.toFixed(1)} years
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
          {isExpSatisfied ? (
            <CheckCircle size={16} color="#34d399" style={{ flexShrink: 0, marginTop: '2px' }} />
          ) : (
            <AlertCircle size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
          )}
          <span>{result.experience_details}</span>
        </div>
      </div>

      {/* Education & Certification Card */}
      <div className="glass-card">
        <div className="glass-card-header">
          <h3 className="card-title">
            <GraduationCap size={20} color="#8b5cf6" />
            Education & Certifications
          </h3>
          <span style={{
            fontSize: '0.78rem',
            padding: '3px 8px',
            borderRadius: '4px',
            background: isEduSatisfied ? 'rgba(139, 92, 246, 0.15)' : 'rgba(59, 130, 246, 0.15)',
            color: isEduSatisfied ? '#c4b5fd' : '#93c5fd',
            fontWeight: 600
          }}>
            {result.education_status}
          </span>
        </div>

        <div style={{ marginBottom: '14px', background: 'rgba(15, 23, 42, 0.5)', padding: '12px 16px', borderRadius: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Detected Degree:</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{result.detected_education}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>JD Prerequisite:</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{result.required_education}</span>
          </div>
        </div>

        {/* Certifications row */}
        <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '10px', marginTop: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 600, color: '#f59e0b', marginBottom: '6px' }}>
            <Award size={16} /> Certifications
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {result.certification_details}
          </div>
        </div>
      </div>
    </div>
  );
};
