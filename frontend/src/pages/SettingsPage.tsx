import React, { useState } from 'react';
import { Settings as SettingsIcon, Sliders, Shield, Brain, Save, Check } from 'lucide-react';
import { ScoringWeights } from '../types';

export const SettingsPage: React.FC = () => {
  const [weights, setWeights] = useState<ScoringWeights>({
    skill: 0.40,
    experience: 0.25,
    responsibility: 0.20,
    education: 0.10,
    certification: 0.05
  });

  const [piiMasking, setPiiMasking] = useState<boolean>(true);
  const [autoDelete, setAutoDelete] = useState<boolean>(true);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const totalPercentage = Math.round(totalWeight * 100);

  const handleWeightChange = (key: keyof ScoringWeights, val: number) => {
    setWeights({
      ...weights,
      [key]: val / 100
    });
  };

  const handleSave = () => {
    localStorage.setItem('custom_scoring_weights', JSON.stringify(weights));
    localStorage.setItem('pii_masking_enabled', JSON.stringify(piiMasking));
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '6px' }}>
          Scoring Engine & Privacy Configuration
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Tailor dimension weighting, privacy masking thresholds, and model parameters.
        </p>
      </div>

      <div className="grid-2">
        {/* Scoring Weights */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="card-title">
              <Sliders size={20} color="#3b82f6" />
              Weighted Match Scoring Distribution
            </h2>
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: totalPercentage === 100 ? '#34d399' : '#f59e0b'
            }}>
              Sum: {totalPercentage}% {totalPercentage === 100 ? '✓' : '(Should sum to 100%)'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Skill */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '6px' }}>
                <span>Technical Skills Match</span>
                <span style={{ color: '#3b82f6' }}>{Math.round(weights.skill * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                value={Math.round(weights.skill * 100)}
                onChange={(e) => handleWeightChange('skill', Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            {/* Experience */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '6px' }}>
                <span>Experience Duration & Seniority</span>
                <span style={{ color: '#10b981' }}>{Math.round(weights.experience * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={Math.round(weights.experience * 100)}
                onChange={(e) => handleWeightChange('experience', Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            {/* Responsibility */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '6px' }}>
                <span>Responsibility Semantic Overlap</span>
                <span style={{ color: '#06b6d4' }}>{Math.round(weights.responsibility * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={Math.round(weights.responsibility * 100)}
                onChange={(e) => handleWeightChange('responsibility', Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            {/* Education */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '6px' }}>
                <span>Education Degree Match</span>
                <span style={{ color: '#8b5cf6' }}>{Math.round(weights.education * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="40"
                value={Math.round(weights.education * 100)}
                onChange={(e) => handleWeightChange('education', Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            {/* Certification */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600, marginBottom: '6px' }}>
                <span>Certifications & Accreditations</span>
                <span style={{ color: '#f59e0b' }}>{Math.round(weights.certification * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                value={Math.round(weights.certification * 100)}
                onChange={(e) => handleWeightChange('certification', Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>

        {/* Privacy & Engine Parameters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Privacy Card */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="card-title">
                <Shield size={20} color="#10b981" />
                Candidate Privacy Protection
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={piiMasking}
                  onChange={(e) => setPiiMasking(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>PII & Direct Identifier Masking</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Redacts email, phone, location, and links so personal data never influences similarity vectors.
                  </div>
                </div>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={autoDelete}
                  onChange={(e) => setAutoDelete(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Zero-Retention Temp File Deletion</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Uploaded PDF/DOCX files are deleted immediately after memory text extraction.
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* AI Model Spec */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="card-title">
                <Brain size={20} color="#ec4899" />
                Active Embedding Model
              </h2>
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              <div><strong>Model Architecture:</strong> <code>all-MiniLM-L6-v2</code> (Sentence Transformers)</div>
              <div><strong>Embedding Dimension:</strong> 384-dimensional dense vectors</div>
              <div><strong>Cosine Similarity:</strong> Normalized pairwise dot product via Scikit-Learn</div>
              <div style={{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Configurable via <code>MODEL_NAME</code> in backend <code>.env</code> file.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ marginTop: '24px', textAlign: 'right' }}>
        <button className="btn btn-primary btn-lg" onClick={handleSave}>
          {savedSuccess ? <Check size={18} /> : <Save size={18} />}
          <span>{savedSuccess ? 'Preferences Saved!' : 'Save Configuration'}</span>
        </button>
      </div>
    </div>
  );
};
