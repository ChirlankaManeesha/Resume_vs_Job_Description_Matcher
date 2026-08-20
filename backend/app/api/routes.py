import os
import json
import logging
from typing import List, Optional
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.config.settings import settings
from app.database.session import get_db
from app.models.db_models import MatchResult, Resume, JobDescription
from app.schemas.schemas import (
    MatchResultResponse,
    JobComparisonResponse,
    JobComparisonItem,
    HealthResponse
)
from app.parsers.document_parser import DocumentParser
from app.nlp.section_extractor import SectionExtractor
from app.nlp.skill_extractor import skill_extractor
from app.nlp.experience_extractor import ExperienceExtractor
from app.nlp.education_extractor import EducationExtractor
from app.services.matcher import matcher_service
from app.services.pdf_generator import PDFReportGenerator

logger = logging.getLogger("matcher.api")
router = APIRouter()

from sqlalchemy import text

@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    """Health check endpoint"""
    db_ok = True
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        logger.error(f"Health check DB probe error: {e}")
        db_ok = False

    return {
        "status": "healthy",
        "project": settings.PROJECT_NAME,
        "embedding_model": settings.MODEL_NAME,
        "database_connected": db_ok
    }

@router.get("/samples")
def get_sample_datasets():
    """Returns sample resumes and job descriptions for rapid testing"""
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
    samples_dir = os.path.join(base_dir, "sample_data")
    
    samples = {
        "resumes": {},
        "job_descriptions": {}
    }
    
    resumes_dir = os.path.join(samples_dir, "resumes")
    if os.path.exists(resumes_dir):
        for f in os.listdir(resumes_dir):
            if f.endswith(".txt"):
                key = f.replace("_sample.txt", "").replace(".txt", "")
                with open(os.path.join(resumes_dir, f), "r", encoding="utf-8") as file:
                    samples["resumes"][key] = {
                        "name": key.replace("_", " ").title(),
                        "filename": f,
                        "content": file.read()
                    }
                    
    jds_dir = os.path.join(samples_dir, "job_descriptions")
    if os.path.exists(jds_dir):
        for f in os.listdir(jds_dir):
            if f.endswith(".txt"):
                key = f.replace("_jd.txt", "").replace(".txt", "")
                with open(os.path.join(jds_dir, f), "r", encoding="utf-8") as file:
                    samples["job_descriptions"][key] = {
                        "name": key.replace("_", " ").title(),
                        "filename": f,
                        "content": file.read()
                    }
                    
    return samples

@router.post("/resume/upload")
async def parse_resume_upload(file: UploadFile = File(...)):
    """Uploads and parses a resume file without saving permanently"""
    extracted_text = await DocumentParser.parse_upload_file(file, settings.MAX_FILE_SIZE_MB)
    skills = skill_extractor.extract_skills_from_text(extracted_text)
    sections = SectionExtractor.extract_sections(extracted_text)
    exp_years = ExperienceExtractor.extract_resume_experience_years(extracted_text)
    deg_name, _, _ = EducationExtractor.extract_degree_info(extracted_text)

    return {
        "filename": file.filename,
        "extracted_text": extracted_text,
        "skills": list(skills.keys()),
        "sections": list(sections.keys()),
        "detected_experience_years": exp_years,
        "detected_education": deg_name
    }

@router.post("/job-description/analyze")
async def analyze_job_description(
    title: Optional[str] = Form("Job Position"),
    description: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """Analyzes a job description from pasted text or uploaded document"""
    if file:
        jd_text = await DocumentParser.parse_upload_file(file, settings.MAX_FILE_SIZE_MB)
    elif description and description.strip():
        jd_text = description.strip()
    else:
        raise HTTPException(status_code=400, detail="Please provide either JD text or an uploaded JD file.")

    skills_dict = skill_extractor.extract_jd_skills_with_importance(jd_text)
    sections = SectionExtractor.extract_sections(jd_text)
    req_exp = ExperienceExtractor.extract_required_experience_years(jd_text)
    req_edu, _, _ = EducationExtractor.extract_degree_info(jd_text)

    return {
        "title": title,
        "extracted_text": jd_text,
        "skills": [{"name": k, "category": v.get("category"), "importance": v.get("importance")} for k, v in skills_dict.items()],
        "sections": list(sections.keys()),
        "required_experience_years": req_exp,
        "required_education": req_edu
    }

@router.post("/match/analyze", response_model=MatchResultResponse)
async def analyze_match(
    resume_file: Optional[UploadFile] = File(None),
    resume_text: Optional[str] = Form(None),
    jd_file: Optional[UploadFile] = File(None),
    jd_text: Optional[str] = Form(None),
    job_title: Optional[str] = Form("Target Position"),
    mask_pii: Optional[bool] = Form(True),
    custom_weights_json: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    """Runs complete resume vs JD match analysis"""
    # 1. Parse Resume Text
    if resume_file and resume_file.filename:
        parsed_resume = await DocumentParser.parse_upload_file(resume_file, settings.MAX_FILE_SIZE_MB)
        res_filename = resume_file.filename
    elif resume_text and resume_text.strip():
        parsed_resume = resume_text.strip()
        res_filename = "Pasted Resume Text"
    else:
        raise HTTPException(status_code=400, detail="Please provide a resume by uploading a file or pasting resume text.")

    # 2. Parse JD Text
    if jd_file and jd_file.filename:
        parsed_jd = await DocumentParser.parse_upload_file(jd_file, settings.MAX_FILE_SIZE_MB)
        if not job_title or job_title == "Target Position" or not job_title.strip():
            job_title = jd_file.filename.rsplit(".", 1)[0].replace("_", " ").title()
    elif jd_text and jd_text.strip():
        parsed_jd = jd_text.strip()
    else:
        raise HTTPException(status_code=400, detail="Please provide a job description by uploading a file or pasting text.")

    # Custom weights
    custom_weights = None
    if custom_weights_json:
        try:
            custom_weights = json.loads(custom_weights_json)
        except Exception:
            pass

    # 3. Execute Match Engine
    match_result = matcher_service.match_resume_to_jd(
        resume_text=parsed_resume,
        jd_text=parsed_jd,
        job_title=job_title or "Target Position",
        resume_filename=res_filename,
        mask_pii=mask_pii if mask_pii is not None else True,
        custom_weights=custom_weights
    )

    # 4. Save to Database for History
    try:
        db_match = MatchResult(
            job_title=match_result["job_title"],
            overall_score=match_result["overall_score"],
            classification=match_result["classification"],
            skill_score=match_result["skill_match"],
            experience_score=match_result["experience_match"],
            responsibility_score=match_result["responsibility_match"],
            education_score=match_result["education_match"],
            certification_score=match_result["certification_match"],
            semantic_score=match_result["semantic_similarity"],
            ats_score=match_result["ats_score"],
            matched_skills=match_result["matched_skills"],
            missing_skills=match_result["missing_skills"],
            additional_skills=match_result["additional_skills"],
            recommendations=match_result["recommendations"],
            why_explanation=match_result["why_explanation"]
        )
        db.add(db_match)
        db.commit()
        db.refresh(db_match)
        match_result["id"] = db_match.id
        match_result["created_at"] = db_match.created_at
    except Exception as e:
        logger.error(f"Failed to persist match history: {e}")
        db.rollback()

    return match_result

@router.get("/history")
def get_match_history(limit: int = 20, db: Session = Depends(get_db)):
    """Fetches past match evaluations"""
    try:
        records = db.query(MatchResult).order_by(MatchResult.created_at.desc()).limit(limit).all()
        history_list = []
        for r in records:
            history_list.append({
                "id": r.id,
                "job_title": r.job_title,
                "overall_score": r.overall_score,
                "classification": r.classification,
                "skill_score": r.skill_score,
                "experience_score": r.experience_score,
                "responsibility_score": r.responsibility_score,
                "ats_score": r.ats_score,
                "matched_skills": r.matched_skills or [],
                "missing_skills": r.missing_skills or [],
                "created_at": r.created_at
            })
        return history_list
    except Exception as e:
        logger.error(f"History retrieval error: {e}")
        return []

@router.get("/match/{match_id}")
def get_match_by_id(match_id: int, db: Session = Depends(get_db)):
    """Retrieves a single past match result"""
    record = db.query(MatchResult).filter(MatchResult.id == match_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Match result not found.")
    
    return {
        "id": record.id,
        "job_title": record.job_title,
        "overall_score": record.overall_score,
        "classification": record.classification,
        "skill_match": record.skill_score,
        "experience_match": record.experience_score,
        "responsibility_match": record.responsibility_score,
        "education_match": record.education_score,
        "certification_match": record.certification_score,
        "semantic_similarity": record.semantic_score,
        "ats_score": record.ats_score,
        "matched_skills": record.matched_skills or [],
        "missing_skills": record.missing_skills or [],
        "additional_skills": record.additional_skills or [],
        "recommendations": record.recommendations or [],
        "why_explanation": record.why_explanation or [],
        "created_at": record.created_at
    }

@router.delete("/history/{match_id}")
def delete_match_history_item(match_id: int, db: Session = Depends(get_db)):
    """Deletes an analysis history item for user privacy"""
    record = db.query(MatchResult).filter(MatchResult.id == match_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Item not found.")
    db.delete(record)
    db.commit()
    return {"message": "History item successfully deleted."}

@router.post("/jobs/compare", response_model=JobComparisonResponse)
async def compare_multiple_jobs(
    resume_file: Optional[UploadFile] = File(None),
    resume_text: Optional[str] = Form(None),
    jobs_payload: str = Form(...)  # JSON string of list of {title, description, company}
):
    """Compares one resume across multiple job descriptions and ranks best matches"""
    # 1. Parse Resume
    if resume_file:
        parsed_resume = await DocumentParser.parse_upload_file(resume_file, settings.MAX_FILE_SIZE_MB)
        res_filename = resume_file.filename or "Resume"
    elif resume_text and resume_text.strip():
        parsed_resume = resume_text.strip()
        res_filename = "Pasted Resume"
    else:
        raise HTTPException(status_code=400, detail="Please provide a resume file or text.")

    # 2. Parse Jobs
    try:
        jobs_list = json.loads(jobs_payload)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid jobs_payload JSON format.")

    if not isinstance(jobs_list, list) or len(jobs_list) == 0:
        raise HTTPException(status_code=400, detail="Provide at least one job description to compare.")

    comparison_results = []

    for job in jobs_list:
        title = job.get("title", "Position")
        description = job.get("description", "")
        company = job.get("company", "Company")

        if not description.strip():
            continue

        match_res = matcher_service.match_resume_to_jd(
            resume_text=parsed_resume,
            jd_text=description,
            job_title=title,
            resume_filename=res_filename
        )

        comparison_results.append(JobComparisonItem(
            job_title=title,
            company=company,
            overall_score=match_res["overall_score"],
            classification=match_res["classification"],
            skill_match=match_res["skill_match"],
            experience_match=match_res["experience_match"],
            responsibility_match=match_res["responsibility_match"],
            education_match=match_res["education_match"],
            semantic_similarity=match_res["semantic_similarity"],
            top_matched_skills=match_res["matched_skills"][:5],
            top_missing_skills=match_res["missing_skills"][:3],
            summary_reason=f"Scored {match_res['overall_score']}% with strong overlap in {', '.join(match_res['matched_skills'][:3]) if match_res['matched_skills'] else 'profile domains'}."
        ))

    if not comparison_results:
        raise HTTPException(status_code=400, detail="No valid job descriptions could be processed.")

    # Sort descending by overall match score
    comparison_results.sort(key=lambda x: x.overall_score, reverse=True)
    best_job = comparison_results[0]

    summary_recommendation = (
        f"The best matching position is '{best_job.job_title}' with an overall score of {best_job.overall_score}% ({best_job.classification}). "
        f"Your technical skills align strongest with this role."
    )

    return JobComparisonResponse(
        best_match=best_job,
        all_jobs=comparison_results,
        resume_filename=res_filename,
        summary_recommendation=summary_recommendation
    )

@router.post("/export-pdf")
async def export_match_pdf_direct(payload: dict):
    """Generates PDF directly from submitted match analysis JSON"""
    try:
        pdf_buffer = PDFReportGenerator.generate_report(payload)
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=Resume_Match_Report.pdf"}
        )
    except Exception as e:
        logger.error(f"PDF export error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {str(e)}")
