import pytest
from app.nlp.taxonomy import SKILL_TAXONOMY, CONCEPT_CLUSTERS
from app.nlp.pii_masker import PIIMasker
from app.nlp.section_extractor import SectionExtractor
from app.nlp.skill_extractor import skill_extractor
from app.nlp.experience_extractor import ExperienceExtractor
from app.nlp.education_extractor import EducationExtractor

def test_pii_masker():
    sample_text = "Contact Alex at alex.dev@example.com or +1-555-901-2345. LinkedIn: https://linkedin.com/in/alexdev"
    masked = PIIMasker.mask_pii(sample_text)
    assert "alex.dev@example.com" not in masked
    assert "[MASKED_EMAIL]" in masked
    assert "[MASKED_PHONE]" in masked
    assert "[MASKED_LINKEDIN]" in masked

def test_skill_extraction():
    text = "Proficient in Python, FastAPI, Docker, and PostgreSQL databases."
    skills = skill_extractor.extract_skills_from_text(text)
    assert "Python" in skills
    assert "FastAPI" in skills
    assert "Docker" in skills
    assert "PostgreSQL" in skills

def test_skill_overlap_and_concept_cluster():
    resume = "Developed microservices with MySQL and Redis."
    jd = "Required: Relational Database, Redis, and Kubernetes."
    matched, missing, additional, score = skill_extractor.evaluate_skill_overlap(resume, jd)
    # MySQL should match 'relational database' cluster
    assert "Redis" in matched
    assert "Kubernetes" in missing

def test_section_extraction():
    text = """
    PROFESSIONAL SUMMARY
    Senior Engineer with 5 years experience.

    TECHNICAL SKILLS
    Java, Spring Boot, MySQL

    WORK EXPERIENCE
    Software Engineer at Tech Corp (2020 - Present)
    Built backend APIs.

    EDUCATION
    B.S. in Computer Science
    """
    sections = SectionExtractor.extract_sections(text)
    assert "summary" in sections
    assert "skills" in sections
    assert "experience" in sections
    assert "education" in sections

def test_experience_extraction():
    jd = "Minimum 3+ years of experience in backend development."
    resume = "Senior developer with 4.5 years of experience in distributed systems."
    req_exp, det_exp, score, status, _ = ExperienceExtractor.compare_experience(resume, jd)
    assert req_exp == 3.0
    assert det_exp == 4.5
    assert status == "Satisfied"
    assert score >= 90.0

def test_education_extraction():
    jd = "Bachelor's degree in Computer Science or related field."
    resume = "Holds a B.S. in Software Engineering from University."
    req_edu, res_edu, score, status, _ = EducationExtractor.compare_education(resume, jd)
    assert "Bachelor" in req_edu
    assert "Bachelor" in res_edu
    assert score >= 90.0
