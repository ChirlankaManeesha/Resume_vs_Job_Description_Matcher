import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  Brain, 
  Search, 
  ShieldCheck, 
  BarChart3, 
  Layers, 
  Award,
  Zap
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (tab: string, samplePreset?: { resumeKey: string; jdKey: string }) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const features = [
    {
      icon: <Brain size={24} color="#3b82f6" />,
      title: 'Semantic Resume Matching',
      desc: 'Embeds your entire resume and job description using Sentence Transformers to compute true conceptual similarity beyond exact keywords.'
    },
    {
      icon: <Search size={24} color="#10b981" />,
      title: 'Skill Gap & Taxonomy Detection',
      desc: 'Hybrid skill matching with comprehensive concept hierarchies (e.g. Relational DB ↔ MySQL/PostgreSQL, Cloud ↔ AWS/GCP).'
    },
    {
      icon: <ShieldCheck size={24} color="#8b5cf6" />,
      title: 'ATS Compatibility Audit',
      desc: 'Validates section headers, keyword density, contact availability, and readability without relying on obscure scoring hacks.'
    },
    {
      icon: <Award size={24} color="#f59e0b" />,
      title: 'Explainable AI Insights',
      desc: 'Unveils "Why this score?" with transparent positive alignments, gaps, and ethical resume improvement suggestions.'
    },
    {
      icon: <Layers size={24} color="#06b6d4" />,
      title: 'Multi-Job Ranking & Comparison',
      desc: 'Compare a single resume across multiple job openings simultaneously to determine your highest-compatibility career target.'
    },
    {
      icon: <Zap size={24} color="#ec4899" />,
      title: 'Privacy-First Architecture',
      desc: 'Automatic deletion of temporary files, non-permanent resume storage, and client-side PII masking.'
    }
  ];

  const demoPresets = [
    { title: 'Java Developer Profile', resumeKey: 'java_developer', jdKey: 'java_developer', tag: 'High Match (~88-92%)' },
    { title: 'Python Backend Engineer', resumeKey: 'python_developer', jdKey: 'python_developer', tag: 'High Match (~85-90%)' },
    { title: 'Frontend React Developer', resumeKey: 'frontend_developer', jdKey: 'frontend_developer', tag: 'High Match (~86-90%)' },
    { title: 'Data Scientist Profile', resumeKey: 'data_scientist', jdKey: 'data_scientist', tag: 'High Match (~85-89%)' },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-pill">
          <Sparkles size={14} />
          <span>Powered by Sentence Transformers & NLP</span>
        </div>

        <h1 className="hero-title">
          AI-Powered <span className="hero-gradient-text">Resume–Job Matcher</span>
        </h1>

        <p className="hero-subtitle">
          Understand how well your resume matches a job description using deep semantic AI, hybrid skill extraction, ATS auditing, and explainable recommendations.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '40px' }}>
          <button className="btn btn-primary btn-lg pulse-glow" onClick={() => onNavigate('matcher')}>
            <span>Analyze Resume</span>
            <ArrowRight size={18} />
          </button>

          <button className="btn btn-secondary btn-lg" onClick={() => onNavigate('compare')}>
            <span>Compare Multiple Jobs</span>
            <Layers size={18} />
          </button>
        </div>

        {/* 1-Click Sample Demoloaders */}
        <div style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '16px 20px', maxWidth: '780px', margin: '0 auto' }}>
          <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: 700 }}>
            Instant 1-Click Interactive Demos (Preloaded Data):
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {demoPresets.map((demo, idx) => (
              <button
                key={idx}
                className="btn btn-sm btn-outline"
                style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }}
                onClick={() => onNavigate('matcher', { resumeKey: demo.resumeKey, jdKey: demo.jdKey })}
              >
                <span>{demo.title}</span>
                <span style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: 700 }}>{demo.tag}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section style={{ marginTop: '40px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '8px' }}>
            Next-Generation Candidate Compatibility
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Going beyond basic keyword matching to deliver deep semantic understanding.
          </p>
        </div>

        <div className="grid-3">
          {features.map((feat, idx) => (
            <div key={idx} className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.05)', width: '48px', height: '48px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {feat.icon}
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{feat.title}</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
