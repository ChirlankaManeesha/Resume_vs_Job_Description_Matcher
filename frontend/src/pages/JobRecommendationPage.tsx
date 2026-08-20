import React, { useState, useEffect } from 'react';
import { Compass, Plus, Trash2, Trophy, Sparkles, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { apiService } from '../services/api';
import { JobInputItem, JobComparisonResponse, SampleDataset } from '../types';
import { ComparisonTable } from '../components/ComparisonTable';

export const JobRecommendationPage: React.FC = () => {
  const [resumeText, setResumeText] = useState<string>('');
  const [jobs, setJobs] = useState<JobInputItem[]>([
    { title: 'Java Developer', company: 'Enterprise Cloud', description: '' },
    { title: 'Backend Developer', company: 'Fintech Global', description: '' },
    { title: 'Python Developer', company: 'DataStream Dynamics', description: '' },
  ]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<JobComparisonResponse | null>(null);

  // Load sample dataset to pre-fill jobs if desired
  useEffect(() => {
    apiService.getSamples().then(dataset => {
      if (dataset.resumes['java_developer']) {
        setResumeText(dataset.resumes['java_developer'].content);
      }
      if (dataset.job_descriptions['java_developer'] && dataset.job_descriptions['backend_developer'] && dataset.job_descriptions['python_developer']) {
        setJobs([
          { title: 'Java Developer', company: 'Enterprise Cloud', description: dataset.job_descriptions['java_developer'].content },
          { title: 'Backend Developer', company: 'Fintech Global', description: dataset.job_descriptions['backend_developer'].content },
          { title: 'Python Developer', company: 'DataStream Dynamics', description: dataset.job_descriptions['python_developer'].content },
        ]);
      }
    }).catch(() => {});
  }, []);

  const handleAddJob = () => {
    setJobs([...jobs, { title: `Position #${jobs.length + 1}`, company: 'Company', description: '' }]);
  };

  const handleRemoveJob = (index: number) => {
    if (jobs.length <= 1) return;
    setJobs(jobs.filter((_, i) => i !== index));
  };

  const handleJobChange = (index: number, field: keyof JobInputItem, value: string) => {
    const updated = [...jobs];
    updated[index][field] = value;
    setJobs(updated);
  };

  const handleCompare = async () => {
    if (!resumeText.trim()) {
      setErrorMsg('Please provide your resume text to compare against jobs.');
      return;
    }

    const validJobs = jobs.filter(j => j.description.trim().length > 10);
    if (validJobs.length === 0) {
      setErrorMsg('Please provide at least one job description with content.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);

    const formData = new FormData();
    formData.append('resume_text', resumeText);
    formData.append('jobs_payload', JSON.stringify(validJobs));

    try {
      const response = await apiService.compareJobs(formData);
      setResult(response);
      setIsLoading(false);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMsg(err.response?.data?.detail || 'Failed to compare jobs.');
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '6px' }}>
          Multi-Job Match & Recommendation
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          Compare your resume across multiple job opportunities to identify which role represents your best fit.
        </p>
      </div>

      {errorMsg && (
        <div className="alert-banner error">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Resume Input Area */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="glass-card-header">
          <h2 className="card-title">
            <Sparkles size={20} color="#3b82f6" />
            Your Resume Content
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Baseline Candidate Profile</span>
        </div>

        <textarea
          className="form-textarea"
          placeholder="Paste candidate resume here..."
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          style={{ height: '140px' }}
        />
      </div>

      {/* Target Jobs List */}
      <div className="glass-card" style={{ marginBottom: '28px' }}>
        <div className="glass-card-header">
          <h2 className="card-title">
            <Compass size={20} color="#06b6d4" />
            Target Job Descriptions ({jobs.length})
          </h2>
          <button className="btn btn-sm btn-secondary" onClick={handleAddJob}>
            <Plus size={15} />
            <span>Add Another Job</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {jobs.map((job, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: '8px',
                padding: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div style={{ display: 'flex', gap: '10px', flex: 1 }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Job Title"
                    value={job.title}
                    onChange={(e) => handleJobChange(idx, 'title', e.target.value)}
                    style={{ flex: 2, padding: '8px 12px' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Company (Optional)"
                    value={job.company}
                    onChange={(e) => handleJobChange(idx, 'company', e.target.value)}
                    style={{ flex: 1, padding: '8px 12px' }}
                  />
                </div>
                {jobs.length > 1 && (
                  <button
                    className="btn btn-sm btn-outline"
                    style={{ color: '#f87171', marginLeft: '10px' }}
                    onClick={() => handleRemoveJob(idx)}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <textarea
                className="form-textarea"
                placeholder="Paste Job Description content here..."
                value={job.description}
                onChange={(e) => handleJobChange(idx, 'description', e.target.value)}
                style={{ height: '110px' }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Compare Action Button */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <button
          className="btn btn-primary btn-lg pulse-glow"
          style={{ minWidth: '260px' }}
          disabled={isLoading || !resumeText.trim()}
          onClick={handleCompare}
        >
          {isLoading ? (
            <>
              <RefreshCw size={18} className="animate-spin" />
              <span>Comparing Embeddings Across Jobs...</span>
            </>
          ) : (
            <>
              <Compass size={18} />
              <span>Rank & Recommend Best Match</span>
            </>
          )}
        </button>
      </div>

      {/* COMPARISON RESULTS */}
      {result && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Best Match Highlight Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(16, 185, 129, 0.15))',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '20px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', padding: '14px', borderRadius: '12px', color: '#fff' }}>
                <Trophy size={28} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#fbbf24', fontWeight: 700 }}>
                  Recommended Best Fit Role
                </div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff' }}>
                  {result.best_match.job_title}
                </h2>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {result.summary_recommendation}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center', background: 'rgba(15, 23, 42, 0.7)', padding: '16px 24px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#34d399' }}>
                {result.best_match.overall_score}%
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                {result.best_match.classification}
              </div>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="glass-card">
            <div className="glass-card-header">
              <h3 className="card-title">
                <Compass size={20} color="#3b82f6" />
                Comprehensive Job Comparison Matrix
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Sorted by Compatibility</span>
            </div>

            <ComparisonTable jobs={result.all_jobs} bestJobTitle={result.best_match.job_title} />
          </div>
        </div>
      )}
    </div>
  );
};
