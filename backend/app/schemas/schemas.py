from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

class ResponsibilityPair(BaseModel):
    jd_responsibility: str
    resume_responsibility: str
    similarity_score: float

class ATSAudit(BaseModel):
    ats_score: float
    detected_keywords_count: int
    missing_keywords: List[str]
    formatting_issues: List[str]
    suggestions: List[str]
    readability_score: str
    has_contact_info: bool
    has_standard_sections: bool

class MatchResultResponse(BaseModel):
    id: Optional[int] = None
    overall_score: float
    classification: str
    semantic_similarity: float
    skill_match: float
    experience_match: float
    responsibility_match: float
    education_match: float
    certification_match: float
    ats_score: float
    
    # Skills breakdown
    matched_skills: List[str]
    missing_skills: List[str]
    additional_skills: List[str]
    
    # Granular analysis
    matched_responsibility_pairs: List[ResponsibilityPair] = []
    
    # Experience comparison
    required_experience_years: float = 0.0
    detected_experience_years: float = 0.0
    experience_status: str
    experience_details: str
    
    # Education comparison
    required_education: str = "Not Specified"
    detected_education: str = "Not Specified"
    education_status: str
    education_details: str
    
    # Certification comparison
    detected_certifications: List[str] = []
    required_certifications: List[str] = []
    certification_details: str = ""
    
    # Explainable AI & Recommendations
    why_explanation: List[Dict[str, Any]] = []
    recommendations: List[str] = []
    ats_audit: Optional[ATSAudit] = None
    
    # Metadata
    job_title: str = "Job Position"
    resume_filename: str = "Resume"
    created_at: Optional[datetime] = None

class JobComparisonItem(BaseModel):
    id: Optional[int] = None
    job_title: str
    company: Optional[str] = "Company"
    overall_score: float
    classification: str
    skill_match: float
    experience_match: float
    responsibility_match: float
    education_match: float
    semantic_similarity: float
    top_matched_skills: List[str] = []
    top_missing_skills: List[str] = []
    summary_reason: str = ""

class JobComparisonResponse(BaseModel):
    best_match: JobComparisonItem
    all_jobs: List[JobComparisonItem]
    resume_filename: str = "Resume"
    summary_recommendation: str

class SingleJobInput(BaseModel):
    title: str
    description: str
    company: Optional[str] = "Not Specified"

class MultiJobCompareRequest(BaseModel):
    resume_text: Optional[str] = None
    jobs: List[SingleJobInput]

class HealthResponse(BaseModel):
    status: str
    project: str
    embedding_model: str
    database_connected: bool
