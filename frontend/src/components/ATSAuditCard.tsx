import React from 'react';
import { ShieldCheck, Check, AlertCircle, FileText, Smartphone } from 'lucide-react';
import { ATSAudit } from '../types';

interface ATSAuditProps {
  audit?: ATSAudit;
}

export const ATSAuditCard: React.FC<ATSAuditProps> = ({ audit }) => {
  if (!audit) return null;

  return (
    <div className="glass-card">
      <div className="glass-card-header">
        <h3 className="card-title">
          <ShieldCheck size={20} color="#34d399" />
          Applicant Tracking System (ATS) Compatibility Audit
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>ATS Score:</span>
          <span style={{ fontSize: '1.2rem', fontWeight: 800, color: audit.ats_score >= 80 ? '#34d399' : '#fbbf24' }}>
            {audit.ats_score}%
          </span>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '16px' }}>
        <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            <FileText size={14} /> Section Structure
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: audit.has_standard_sections ? '#34d399' : '#fbbf24', display: 'flex', alignItems: 'center', gap: '4px' }}>
            {audit.has_standard_sections ? <Check size={14} /> : <AlertCircle size={14} />}
            {audit.has_standard_sections ? 'Standard Headers Found' : 'Missing Headers'}
          </div>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            <Smartphone size={14} /> Contact Details
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: audit.has_contact_info ? '#34d399' : '#fbbf24', display: 'flex', alignItems: 'center', gap: '4px' }}>
            {audit.has_contact_info ? <Check size={14} /> : <AlertCircle size={14} />}
            {audit.has_contact_info ? 'Email & Phone Present' : 'Contact Incomplete'}
          </div>
        </div>

        <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Detected Keywords
          </div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#38bdf8' }}>
            {audit.detected_keywords_count} Technical Terms
          </div>
        </div>
      </div>

      {audit.formatting_issues.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#f87171', marginBottom: '6px' }}>
            ATS Formatting Alerts:
          </div>
          <ul style={{ paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {audit.formatting_issues.map((issue, idx) => (
              <li key={idx} style={{ marginBottom: '3px' }}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {audit.suggestions.length > 0 && (
        <div>
          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#60a5fa', marginBottom: '6px' }}>
            ATS Optimizations:
          </div>
          <ul style={{ paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {audit.suggestions.map((sug, idx) => (
              <li key={idx} style={{ marginBottom: '3px' }}>{sug}</li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '12px' }}>
        *Disclaimer: ATS score is a heuristic benchmark of standard parsing requirements and does not reflect specific proprietary screening algorithms.
      </div>
    </div>
  );
};
