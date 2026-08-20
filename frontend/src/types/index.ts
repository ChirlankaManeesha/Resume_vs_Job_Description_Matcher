export interface ResponsibilityPair {
  jd_responsibility: string;
  resume_responsibility: string;
  similarity_score: number;
}

export interface ATSAudit {
  ats_score: number;
  detected_keywords_count: number;
  missing_keywords: string[];
  formatting_issues: string[];
  suggestions: string[];
  readability_score: string;
  has_contact_info: boolean;
  has_standard_sections: boolean;
}

export interface WhyExplanationItem {
  type: 'positive' | 'warning' | 'info';
  text: string;
}

export interface MatchResult {
  id?: number;
  overall_score: number;
  classification: string;
  semantic_similarity: number;
  skill_match: number;
  experience_match: number;
  responsibility_match: number;
  education_match: number;
  certification_match: number;
  ats_score: number;

  matched_skills: string[];
  missing_skills: string[];
  additional_skills: string[];
  
  matched_responsibility_pairs: ResponsibilityPair[];
  
  required_experience_years: number;
  detected_experience_years: number;
  experience_status: string;
  experience_details: string;

  required_education: string;
  detected_education: string;
  education_status: string;
  education_details: string;

  detected_certifications: string[];
  required_certifications: string[];
  certification_details: string;

  why_explanation: WhyExplanationItem[];
  recommendations: string[];
  ats_audit?: ATSAudit;

  job_title: string;
  resume_filename: string;
  created_at?: string;
}

export interface JobComparisonItem {
  id?: number;
  job_title: string;
  company?: string;
  overall_score: number;
  classification: string;
  skill_match: number;
  experience_match: number;
  responsibility_match: number;
  education_match: number;
  semantic_similarity: number;
  top_matched_skills: string[];
  top_missing_skills: string[];
  summary_reason: string;
}

export interface JobComparisonResponse {
  best_match: JobComparisonItem;
  all_jobs: JobComparisonItem[];
  resume_filename: string;
  summary_recommendation: string;
}

export interface JobInputItem {
  title: string;
  company: string;
  description: string;
}

export interface HistoryItem {
  id: number;
  job_title: string;
  overall_score: number;
  classification: string;
  skill_score: number;
  experience_score: number;
  responsibility_score: number;
  ats_score: number;
  matched_skills: string[];
  missing_skills: string[];
  created_at: string;
}

export interface SampleDataset {
  resumes: Record<string, { name: string; filename: string; content: string }>;
  job_descriptions: Record<string, { name: string; filename: string; content: string }>;
}

export interface ScoringWeights {
  skill: number;
  experience: number;
  responsibility: number;
  education: number;
  certification: number;
}
