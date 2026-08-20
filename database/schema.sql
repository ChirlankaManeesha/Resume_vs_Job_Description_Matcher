-- ======================================================================
-- AI-Powered Resume–Job Description Matcher Database Schema
-- Compatible with MySQL 8.0+ and MariaDB
-- ======================================================================

CREATE DATABASE IF NOT EXISTS resume_matcher CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE resume_matcher;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Resumes Table (Stores metadata and extracted professional text; raw files are auto-cleaned)
CREATE TABLE IF NOT EXISTS resumes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    filename VARCHAR(255) NOT NULL,
    extracted_text MEDIUMTEXT NOT NULL,
    summary TEXT,
    detected_experience_years FLOAT DEFAULT 0.0,
    education_level VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_resumes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_resume_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Job Descriptions Table
CREATE TABLE IF NOT EXISTS job_descriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255) DEFAULT 'Not Specified',
    description MEDIUMTEXT NOT NULL,
    required_experience_years FLOAT DEFAULT 0.0,
    required_education VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_jobs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_job_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Skills Master Table
CREATE TABLE IF NOT EXISTS skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(150) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL DEFAULT 'General',
    INDEX idx_skill_name (skill_name),
    INDEX idx_skill_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Resume Extracted Skills Table
CREATE TABLE IF NOT EXISTS resume_skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resume_id INT NOT NULL,
    skill_id INT NOT NULL,
    confidence FLOAT DEFAULT 1.0,
    CONSTRAINT fk_rskills_resume FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE,
    CONSTRAINT fk_rskills_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
    UNIQUE KEY uq_resume_skill (resume_id, skill_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Job Description Skills Table
CREATE TABLE IF NOT EXISTS job_skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    skill_id INT NOT NULL,
    importance VARCHAR(50) DEFAULT 'required', -- 'required' vs 'preferred'
    CONSTRAINT fk_jskills_job FOREIGN KEY (job_id) REFERENCES job_descriptions(id) ON DELETE CASCADE,
    CONSTRAINT fk_jskills_skill FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
    UNIQUE KEY uq_job_skill (job_id, skill_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Match Results Table
CREATE TABLE IF NOT EXISTS match_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resume_id INT NULL,
    job_id INT NULL,
    job_title VARCHAR(255) NOT NULL,
    overall_score FLOAT NOT NULL,
    classification VARCHAR(50) NOT NULL,
    skill_score FLOAT NOT NULL,
    experience_score FLOAT NOT NULL,
    responsibility_score FLOAT NOT NULL,
    education_score FLOAT NOT NULL,
    certification_score FLOAT NOT NULL,
    semantic_score FLOAT NOT NULL,
    ats_score FLOAT NOT NULL DEFAULT 0.0,
    matched_skills JSON,
    missing_skills JSON,
    additional_skills JSON,
    recommendations JSON,
    why_explanation JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mresults_resume FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE SET NULL,
    CONSTRAINT fk_mresults_job FOREIGN KEY (job_id) REFERENCES job_descriptions(id) ON DELETE SET NULL,
    INDEX idx_match_overall (overall_score),
    INDEX idx_match_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
