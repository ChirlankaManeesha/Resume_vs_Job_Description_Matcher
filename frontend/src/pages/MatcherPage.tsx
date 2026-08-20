import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  Trash2, 
  Sparkles, 
  Download, 
  RefreshCw, 
  AlertCircle,
  FileCheck,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiService } from '../services/api';
import { MatchResult, SampleDataset } from '../types';
import { ScoreGauge } from '../components/ScoreGauge';
import { ScoreBreakdown } from '../components/ScoreBreakdown';
import { SkillBadges } from '../components/SkillBadges';
import { ResponsibilityMatcher } from '../components/ResponsibilityMatcher';
import { ExperienceEducationCard } from '../components/ExperienceEducationCard';
import { WhyThisScore } from '../components/WhyThisScore';
import { RecommendationsCard } from '../components/RecommendationsCard';
import { ATSAuditCard } from '../components/ATSAuditCard';

interface MatcherPageProps {
  initialPreset?: { resumeKey: string; jdKey: string } | null;
}

export const MatcherPage: React.FC<MatcherPageProps> = ({ initialPreset }) => {
  // State for Resume
  const [resumeMode, setResumeMode] = useState<'upload' | 'paste'>('upload');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState<string>('');
  
  // State for Job Description
  const [jdMode, setJdMode] = useState<'paste' | 'upload'>('paste');
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState<string>('');
  const [jobTitle, setJobTitle] = useState<string>('');

  // Sample datasets
  const [samples, setSamples] = useState<SampleDataset | null>(null);

  // Execution state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);

  const resumeInputRef = useRef<HTMLInputElement>(null);
  const jdInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Load sample datasets on mount
  useEffect(() => {
    apiService.getSamples().then(data => {
      setSamples(data);
      if (initialPreset && data) {
        applyPreset(initialPreset.resumeKey, initialPreset.jdKey, data);
      }
    }).catch(() => {});
  }, []);

  // Preset application helper
  const applyPreset = (rKey: string, jKey: string, dataset: SampleDataset | null = samples) => {
    if (!dataset) return;
    if (dataset.resumes[rKey]) {
      setResumeMode('paste');
      setResumeText(dataset.resumes[rKey].content);
      setResumeFile(null);
    }
    if (dataset.job_descriptions[jKey]) {
      setJdMode('paste');
      setJdText(dataset.job_descriptions[jKey].content);
      setJobTitle(dataset.job_descriptions[jKey].name);
      setJdFile(null);
    }
  };

  // Handle resume file selection
  const handleResumeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg('Resume file size exceeds 10 MB limit.');
        return;
      }
      setResumeFile(file);
      setErrorMsg(null);
    }
  };

  // Handle JD file selection
  const handleJdFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg('Job Description file size exceeds 10 MB limit.');
        return;
      }
      setJdFile(file);
      setJobTitle(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
      setErrorMsg(null);
    }
  };

  // Validation check
  const isReadyToAnalyze = (
    (resumeFile !== null || resumeText.trim().length >= 20) &&
    (jdFile !== null || jdText.trim().length >= 20)
  );

  // Submit Match Analysis
  const handleAnalyzeMatch = async () => {
    setErrorMsg(null);
    setIsLoading(true);

    const formData = new FormData();

    if (resumeMode === 'upload' && resumeFile) {
      formData.append('resume_file', resumeFile);
    } else {
      formData.append('resume_text', resumeText);
    }

    if (jdMode === 'upload' && jdFile) {
      formData.append('jd_file', jdFile);
    } else {
      formData.append('jd_text', jdText);
    }

    if (jobTitle) {
      formData.append('job_title', jobTitle);
    }

    try {
      const data = await apiService.analyzeMatch(formData);
      setResult(data);
      setIsLoading(false);

      // Trigger confetti celebration for high score
      if (data.overall_score >= 80) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }

      // Smooth scroll to results
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      setIsLoading(false);
      const detail = err.response?.data?.detail;
      let msg = 'Failed to complete match analysis. Please check your inputs.';
      if (typeof detail === 'string') {
        msg = detail;
      } else if (Array.isArray(detail)) {
        msg = detail.map((d: any) => d.msg || JSON.stringify(d)).join(', ');
      } else if (detail && typeof detail === 'object') {
        msg = JSON.stringify(detail);
      } else if (err.message) {
        msg = `Error: ${err.message}. Please verify the backend is connected.`;
      }
      setErrorMsg(msg);
    }
  };

  // Export PDF Report
  const handleDownloadPdf = async () => {
    if (!result) return;
    setIsExportingPdf(true);
    try {
      const blob = await apiService.exportPdfReport(result);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${result.job_title.replace(/\s+/g, '_')}_Match_Report.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setErrorMsg('Failed to download PDF report.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Top Title & Samples Bar */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '6px' }}>
            Resume vs Job Description Matcher
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Compare candidate profiles against job requirements using deep NLP and Sentence Transformers.
          </p>
        </div>

        {/* Preset Selector */}
        {samples && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(15, 23, 42, 0.6)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
            <Zap size={15} color="#f59e0b" />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Load Sample Profile:</span>
            <select
              style={{ background: 'var(--bg-input)', color: '#fff', border: '1px solid var(--border-subtle)', borderRadius: '4px', padding: '4px 8px', fontSize: '0.8rem' }}
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  applyPreset(val, val);
                }
              }}
              defaultValue=""
            >
              <option value="" disabled>Select Sample Role...</option>
              <option value="java_developer">Java Developer (Austin, TX)</option>
              <option value="python_developer">Python Developer (FastAPI/AWS)</option>
              <option value="frontend_developer">Frontend React Developer</option>
              <option value="data_scientist">Data Scientist (ML/Analytics)</option>
            </select>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="alert-banner error">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Input Panes: 2-Column Split */}
      <div className="grid-2" style={{ marginBottom: '28px' }}>
        {/* Pane 1: Resume Upload */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="card-title">
              <FileText size={20} color="#3b82f6" />
              1. Candidate Resume
            </h2>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                className={`btn btn-sm ${resumeMode === 'upload' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setResumeMode('upload')}
              >
                Upload File
              </button>
              <button
                className={`btn btn-sm ${resumeMode === 'paste' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setResumeMode('paste')}
              >
                Paste Text
              </button>
            </div>
          </div>

          {resumeMode === 'upload' ? (
            <div>
              <input
                type="file"
                ref={resumeInputRef}
                style={{ display: 'none' }}
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleResumeFileChange}
              />
              
              {!resumeFile ? (
                <div 
                  className="dropzone"
                  onClick={() => resumeInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.[0]) {
                      setResumeFile(e.dataTransfer.files[0]);
                    }
                  }}
                >
                  <div className="dropzone-icon">
                    <Upload size={24} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
                    Click or drag & drop Resume
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Supports PDF, DOCX, TXT (Max 10 MB)
                  </div>
                </div>
              ) : (
                <div className="file-chip">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileCheck size={20} color="#34d399" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{resumeFile.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {(resumeFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for AI Parse
                      </div>
                    </div>
                  </div>
                  <button 
                    className="btn btn-sm btn-outline"
                    style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                    onClick={() => {
                      setResumeFile(null);
                      if (resumeInputRef.current) resumeInputRef.current.value = '';
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '12px' }}>
                🔒 <strong>Privacy Assured:</strong> Uploaded resumes are processed in memory and temporary files are automatically deleted after scoring.
              </div>
            </div>
          ) : (
            <div>
              <textarea
                className="form-textarea"
                placeholder="Paste candidate resume text including skills, work history, projects, and education..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                style={{ height: '220px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                <span>{resumeText.split(/\s+/).filter(Boolean).length} words</span>
                {resumeText && <button style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }} onClick={() => setResumeText('')}>Clear Text</button>}
              </div>
            </div>
          )}
        </div>

        {/* Pane 2: Job Description */}
        <div className="glass-card">
          <div className="glass-card-header">
            <h2 className="card-title">
              <Sparkles size={20} color="#06b6d4" />
              2. Target Job Description
            </h2>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                className={`btn btn-sm ${jdMode === 'paste' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setJdMode('paste')}
              >
                Paste Text
              </button>
              <button
                className={`btn btn-sm ${jdMode === 'upload' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setJdMode('upload')}
              >
                Upload File
              </button>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '10px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Target Position Title (e.g. Senior Java Developer)"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              style={{ padding: '8px 12px', fontSize: '0.88rem' }}
            />
          </div>

          {jdMode === 'paste' ? (
            <div>
              <textarea
                className="form-textarea"
                placeholder="Paste Job Description text containing required skills, experience, qualifications, and responsibilities..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                style={{ height: '170px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                <span>{jdText.split(/\s+/).filter(Boolean).length} words</span>
                {jdText && <button style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }} onClick={() => setJdText('')}>Clear Text</button>}
              </div>
            </div>
          ) : (
            <div>
              <input
                type="file"
                ref={jdInputRef}
                style={{ display: 'none' }}
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleJdFileChange}
              />

              {!jdFile ? (
                <div 
                  className="dropzone"
                  onClick={() => jdInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.[0]) {
                      setJdFile(e.dataTransfer.files[0]);
                      setJobTitle(e.dataTransfer.files[0].name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
                    }
                  }}
                >
                  <div className="dropzone-icon">
                    <Upload size={24} />
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '4px' }}>
                    Click or drag & drop Job Description
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Supports PDF, DOCX, TXT (Max 10 MB)
                  </div>
                </div>
              ) : (
                <div className="file-chip">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FileCheck size={20} color="#38bdf8" />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{jdFile.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {(jdFile.size / (1024 * 1024)).toFixed(2)} MB • Ready
                      </div>
                    </div>
                  </div>
                  <button 
                    className="btn btn-sm btn-outline"
                    style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                    onClick={() => {
                      setJdFile(null);
                      if (jdInputRef.current) jdInputRef.current.value = '';
                    }}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action CTA Button */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <button
          className="btn btn-primary btn-lg pulse-glow"
          style={{ minWidth: '240px' }}
          disabled={!isReadyToAnalyze || isLoading}
          onClick={handleAnalyzeMatch}
        >
          {isLoading ? (
            <>
              <RefreshCw size={18} className="animate-spin" />
              <span>Analyzing Vectors & Skills...</span>
            </>
          ) : (
            <>
              <Sparkles size={18} />
              <span>Analyze Match</span>
            </>
          )}
        </button>
        {!isReadyToAnalyze && (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            *Please provide both a valid resume and a job description to trigger analysis.
          </div>
        )}
      </div>

      {/* RESULT DASHBOARD SECTION */}
      {result && (
        <div ref={resultRef} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Header Action Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', background: 'rgba(15, 23, 42, 0.8)', padding: '16px 20px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
            <div>
              <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#60a5fa', fontWeight: 700 }}>
                Compatibility Analysis Result
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff' }}>
                {result.job_title}
              </h2>
            </div>

            <button
              className="btn btn-secondary"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
            >
              <Download size={16} />
              <span>{isExportingPdf ? 'Exporting PDF...' : 'Download PDF Report'}</span>
            </button>
          </div>

          {/* Top Row: Overall Gauge + Score Breakdown */}
          <div className="grid-2">
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div className="glass-card-header" style={{ width: '100%' }}>
                <h3 className="card-title">
                  <Sparkles size={20} color="#3b82f6" />
                  Overall Match Score
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Semantic Algorithm</span>
              </div>
              <ScoreGauge score={result.overall_score} classification={result.classification} size={210} />
            </div>

            <ScoreBreakdown result={result} />
          </div>

          {/* Skills Breakdown */}
          <SkillBadges
            matchedSkills={result.matched_skills}
            missingSkills={result.missing_skills}
            additionalSkills={result.additional_skills}
          />

          {/* Semantic Responsibility Alignment */}
          <ResponsibilityMatcher
            score={result.responsibility_match}
            pairs={result.matched_responsibility_pairs}
          />

          {/* Experience & Education */}
          <ExperienceEducationCard result={result} />

          {/* Explainable AI ("Why this score?") */}
          <WhyThisScore explanations={result.why_explanation} />

          {/* Actionable Recommendations */}
          <RecommendationsCard recommendations={result.recommendations} />

          {/* ATS Compatibility Audit */}
          <ATSAuditCard audit={result.ats_audit} />
        </div>
      )}
    </div>
  );
};
