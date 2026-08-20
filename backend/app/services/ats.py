import re
from typing import Dict, List, Any
from app.nlp.pii_masker import PIIMasker
from app.nlp.section_extractor import SectionExtractor
from app.nlp.skill_extractor import skill_extractor

class ATSAnalyzer:
    @classmethod
    def analyze(cls, resume_text: str, jd_text: str) -> Dict[str, Any]:
        """
        Evaluates ATS Compatibility of the resume against the target job description.
        """
        score = 100.0
        formatting_issues = []
        suggestions = []

        # 1. Contact Info check
        contact_info = PIIMasker.extract_contact_info(resume_text)
        if not contact_info["has_email"]:
            score -= 10.0
            formatting_issues.append("Missing or unparseable email address.")
            suggestions.append("Add a standard professional email address at the top header.")
        if not contact_info["has_phone"]:
            score -= 10.0
            formatting_issues.append("Missing or unparseable phone number.")
            suggestions.append("Include an accessible direct phone number.")

        # 2. Standard section headers check
        sections = SectionExtractor.extract_sections(resume_text)
        standard_sections = ["summary", "skills", "experience", "education"]
        missing_sections = [s for s in standard_sections if not sections.get(s)]
        
        has_standard_sections = len(missing_sections) == 0
        if missing_sections:
            penalty = len(missing_sections) * 8.0
            score -= penalty
            formatting_issues.append(f"Missing recommended standard headers: {', '.join(s.title() for s in missing_sections)}.")
            suggestions.append(f"Organize your resume with explicit section headings like: {', '.join(s.title() for s in standard_sections)}.")

        # 3. Keyword Density & Missing JD terms
        jd_skills = skill_extractor.extract_jd_skills_with_importance(jd_text)
        resume_skills = skill_extractor.extract_skills_from_text(resume_text)
        
        detected_keywords_count = len(resume_skills)
        missing_important_keywords = []
        
        for skill_name, info in jd_skills.items():
            if skill_name not in resume_skills:
                if info.get("importance") == "required":
                    missing_important_keywords.append(skill_name)

        if missing_important_keywords:
            penalty = min(20.0, len(missing_important_keywords) * 4.0)
            score -= penalty
            suggestions.append(f"Consider integrating relevant keywords from the JD if you have experience with them: {', '.join(missing_important_keywords[:5])}.")

        # 4. Length and Readability Check
        word_count = len(resume_text.split())
        if word_count < 50:
            score -= 15.0
            formatting_issues.append("Resume text is very brief (under 50 words).")
            suggestions.append("Expand on your achievements, technical projects, and role responsibilities.")
        elif word_count > 2500:
            score -= 5.0
            formatting_issues.append("Resume text is unusually long (over 2500 words).")
            suggestions.append("Keep resume concise and focused, ideally 1–2 pages.")

        readability = "High (Clean & Well-Structured)"
        if formatting_issues:
            readability = "Medium (Some formatting or section gaps)" if len(formatting_issues) <= 2 else "Needs Improvement"

        final_ats_score = max(25.0, min(100.0, round(score, 1)))

        return {
            "ats_score": final_ats_score,
            "detected_keywords_count": detected_keywords_count,
            "missing_keywords": missing_important_keywords[:10],
            "formatting_issues": formatting_issues,
            "suggestions": suggestions,
            "readability_score": readability,
            "has_contact_info": contact_info["is_complete"],
            "has_standard_sections": has_standard_sections
        }

ats_analyzer = ATSAnalyzer()
