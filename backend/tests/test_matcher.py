import pytest
from app.services.matcher import matcher_service
from app.services.ats import ats_analyzer
from app.services.pdf_generator import PDFReportGenerator

def test_full_matcher_pipeline():
    resume_text = """
    ALEX MORGAN
    Email: alex.morgan@example.com | Phone: 555-0192

    PROFESSIONAL SUMMARY
    Senior Java Backend Engineer with 4 years of experience in Spring Boot, MySQL, REST API, Git.

    TECHNICAL SKILLS
    Java, Spring Boot, MySQL, REST API, Git, Redis

    WORK EXPERIENCE
    Senior Engineer at Apex Tech (2020 - Present)
    - Developed Spring Boot microservices and REST APIs.
    - Optimized database queries for MySQL.

    EDUCATION
    Bachelor of Science in Computer Science
    """

    jd_text = """
    Job Title: Java Developer
    Experience: 3+ years

    Required Skills:
    Java, Spring Boot, MySQL, REST API, Git

    Preferred Skills:
    Docker, Kubernetes

    Responsibilities:
    - Design and build Spring Boot microservices.
    - Develop secure REST APIs and connect to database.
    """

    result = matcher_service.match_resume_to_jd(
        resume_text=resume_text,
        jd_text=jd_text,
        job_title="Java Developer",
        resume_filename="alex_morgan.txt"
    )

    assert result["overall_score"] >= 75.0
    assert result["classification"] in ["Strong Match", "Excellent Match"]
    assert "Java" in result["matched_skills"]
    assert "Spring Boot" in result["matched_skills"]
    assert "Docker" in result["missing_skills"]
    assert len(result["why_explanation"]) > 0
    assert len(result["recommendations"]) > 0
    assert result["ats_audit"]["ats_score"] >= 70.0

def test_pdf_generation():
    mock_data = {
        "overall_score": 88.5,
        "classification": "Strong Match",
        "job_title": "Java Developer",
        "resume_filename": "sample_resume.pdf",
        "skill_match": 90.0,
        "experience_match": 85.0,
        "responsibility_match": 88.0,
        "education_match": 100.0,
        "ats_score": 85.0,
        "matched_skills": ["Java", "Spring Boot", "MySQL"],
        "missing_skills": ["Docker", "Kubernetes"],
        "additional_skills": ["Redis"],
        "recommendations": ["Consider highlighting Docker if you have it"],
        "experience_status": "Satisfied",
        "education_status": "Strong Match",
    }
    pdf_buffer = PDFReportGenerator.generate_report(mock_data)
    assert pdf_buffer.getbuffer().nbytes > 1000
