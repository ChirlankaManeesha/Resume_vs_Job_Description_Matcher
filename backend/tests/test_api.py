import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database_connected"] is True

def test_samples_endpoint():
    response = client.get("/api/samples")
    assert response.status_code == 200
    data = response.json()
    assert "resumes" in data
    assert "job_descriptions" in data

def test_match_analyze_api():
    resume_text = "Java Spring Boot MySQL REST API Git engineer with 4 years experience. B.S. in Computer Science."
    jd_text = "Looking for Java Developer with 3+ years experience in Spring Boot and MySQL. B.S. in Computer Science."
    
    response = client.post(
        "/api/match/analyze",
        data={
            "resume_text": resume_text,
            "jd_text": jd_text,
            "job_title": "Java Developer"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["overall_score"] > 60.0
    assert "matched_skills" in data
    assert "Java" in data["matched_skills"]

def test_compare_jobs_api():
    resume_text = "Python FastAPI PostgreSQL Docker engineer with 3 years experience."
    jobs_payload = [
        {
            "title": "Python Developer",
            "company": "Tech Inc",
            "description": "Python, FastAPI, and PostgreSQL engineer needed. 3+ years required."
        },
        {
            "title": "Java Developer",
            "company": "Corp",
            "description": "Java Spring Boot and MySQL developer needed. 5+ years required."
        }
    ]

    import json
    response = client.post(
        "/api/jobs/compare",
        data={
            "resume_text": resume_text,
            "jobs_payload": json.dumps(jobs_payload)
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["best_match"]["job_title"] == "Python Developer"
    assert len(data["all_jobs"]) == 2
