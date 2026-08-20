import logging
from typing import Dict, List, Any, Optional
import numpy as np

from app.config.settings import settings
from app.nlp.pii_masker import PIIMasker
from app.nlp.section_extractor import SectionExtractor
from app.nlp.skill_extractor import skill_extractor
from app.nlp.experience_extractor import ExperienceExtractor
from app.nlp.education_extractor import EducationExtractor
from app.embeddings.embedder import embedder
from app.services.ats import ats_analyzer

logger = logging.getLogger("matcher.service")

class MatcherService:
    @classmethod
    def match_resume_to_jd(
        cls,
        resume_text: str,
        jd_text: str,
        job_title: str = "Target Position",
        resume_filename: str = "Resume",
        mask_pii: bool = True,
        custom_weights: Optional[Dict[str, float]] = None
    ) -> Dict[str, Any]:
        """
        Performs end-to-end NLP, semantic embedding, and weighted score matching.
        """
        # 1. PII Masking for privacy
        clean_resume_text = PIIMasker.mask_pii(resume_text) if mask_pii else resume_text
        
        # 2. Section Extraction
        resume_sections = SectionExtractor.extract_sections(clean_resume_text)
        jd_sections = SectionExtractor.extract_sections(jd_text)

        # 3. Hybrid Skill Extraction & Overlap
        matched_skills, missing_skills, additional_skills, skill_score = skill_extractor.evaluate_skill_overlap(
            clean_resume_text, jd_text
        )

        # 4. Experience Analysis
        req_exp, det_exp, exp_score, exp_status, exp_details = ExperienceExtractor.compare_experience(
            clean_resume_text, jd_text
        )

        # 5. Education Analysis
        req_edu, det_edu, edu_score, edu_status, edu_details = EducationExtractor.compare_education(
            clean_resume_text, jd_text
        )

        # 6. Responsibility Semantic Matching
        jd_responsibilities = SectionExtractor.extract_responsibility_bullet_points(
            jd_sections.get("responsibilities", jd_text)
        )
        resume_experience_text = resume_sections.get("experience", clean_resume_text)
        resume_bullet_points = SectionExtractor.extract_responsibility_bullet_points(resume_experience_text)

        matched_resp_pairs = []
        resp_similarity_sum = 0.0

        if jd_responsibilities and resume_bullet_points:
            # Batch compute similarity between JD statements and resume statements
            matrix = embedder.compute_batch_similarities(jd_responsibilities, resume_bullet_points)
            
            for i, jd_resp in enumerate(jd_responsibilities):
                best_idx = int(np.argmax(matrix[i]))
                best_sim = float(matrix[i][best_idx])
                resp_similarity_sum += best_sim
                
                matched_resp_pairs.append({
                    "jd_responsibility": jd_resp,
                    "resume_responsibility": resume_bullet_points[best_idx],
                    "similarity_score": round(best_sim * 100, 1)
                })
            
            resp_score = round((resp_similarity_sum / len(jd_responsibilities)) * 100, 1)
        else:
            # Fallback to direct semantic comparison of experience sections
            resp_sim = embedder.compute_similarity(
                jd_sections.get("responsibilities", jd_text),
                resume_experience_text
            )
            resp_score = round(resp_sim * 100, 1)

        # 7. Certification Analysis
        resume_certs = SectionExtractor.extract_sections(clean_resume_text).get("certifications", "")
        jd_certs = SectionExtractor.extract_sections(jd_text).get("certifications", "")
        
        cert_skills = skill_extractor.extract_skills_from_text(resume_certs)
        cert_names = list(cert_skills.keys())
        
        if "certifications" in jd_sections or "certification" in jd_text.lower():
            if cert_names:
                cert_score = 90.0
                cert_details = f"Certifications relevant to profile detected: {', '.join(cert_names[:3])}."
            else:
                cert_score = 45.0
                cert_details = "JD mentions certifications, but no formal certifications were identified in the resume."
        else:
            cert_score = 80.0 if cert_names else 70.0
            cert_details = f"Relevant certifications detected: {', '.join(cert_names[:3])}" if cert_names else "No mandatory certifications required."

        # 8. Full-Document Semantic Similarity
        full_semantic_sim = embedder.compute_similarity(clean_resume_text, jd_text)
        semantic_score = round(full_semantic_sim * 100, 1)

        # 9. Apply Weighted Scoring
        w_skill = custom_weights.get("skill", settings.WEIGHT_SKILL) if custom_weights else settings.WEIGHT_SKILL
        w_exp = custom_weights.get("experience", settings.WEIGHT_EXPERIENCE) if custom_weights else settings.WEIGHT_EXPERIENCE
        w_resp = custom_weights.get("responsibility", settings.WEIGHT_RESPONSIBILITY) if custom_weights else settings.WEIGHT_RESPONSIBILITY
        w_edu = custom_weights.get("education", settings.WEIGHT_EDUCATION) if custom_weights else settings.WEIGHT_EDUCATION
        w_cert = custom_weights.get("certification", settings.WEIGHT_CERTIFICATION) if custom_weights else settings.WEIGHT_CERTIFICATION

        total_weight = w_skill + w_exp + w_resp + w_edu + w_cert
        if total_weight <= 0:
            total_weight = 1.0

        raw_overall = (
            (skill_score * w_skill) +
            (exp_score * w_exp) +
            (resp_score * w_resp) +
            (edu_score * w_edu) +
            (cert_score * w_cert)
        ) / total_weight

        # Slight blend with full semantic similarity (85% section weighted + 15% holistic semantic vector)
        final_overall_score = round((raw_overall * 0.85) + (semantic_score * 0.15), 1)
        final_overall_score = max(0.0, min(100.0, final_overall_score))

        # Classification
        if final_overall_score >= settings.THRESHOLD_EXCELLENT:
            classification = "Excellent Match"
        elif final_overall_score >= settings.THRESHOLD_STRONG:
            classification = "Strong Match"
        elif final_overall_score >= settings.THRESHOLD_MODERATE:
            classification = "Moderate Match"
        elif final_overall_score >= settings.THRESHOLD_WEAK:
            classification = "Weak Match"
        else:
            classification = "Poor Match"

        # 10. Explainable AI Reasoning List ("Why this score?")
        why_explanation = []
        if matched_skills:
            why_explanation.append({
                "type": "positive",
                "text": f"Strong alignment in core technical skills: {', '.join(matched_skills[:4])}."
            })
        if missing_skills:
            why_explanation.append({
                "type": "warning",
                "text": f"Key required skills not confidently detected: {', '.join(missing_skills[:3])}."
            })
        if exp_score >= 80:
            why_explanation.append({
                "type": "positive",
                "text": f"Experience requirement satisfied (~{det_exp:.1f} yrs detected vs {req_exp:.1f}+ yrs required)."
            })
        else:
            why_explanation.append({
                "type": "warning",
                "text": f"Experience gap identified ({det_exp:.1f} yrs detected vs {req_exp:.1f}+ yrs requested)."
            })
        if edu_score >= 80:
            why_explanation.append({
                "type": "positive",
                "text": f"Educational qualifications align well ({det_edu})."
            })
        if resp_score >= 70:
            why_explanation.append({
                "type": "positive",
                "text": f"High semantic overlap in daily responsibilities and technical deliverables ({resp_score}%)."
            })

        # 11. Actionable Recommendations (Ethical, no fabrication)
        recommendations = []
        if missing_skills:
            top_miss = missing_skills[:3]
            recommendations.append(
                f"The job description strongly emphasizes {', '.join(top_miss)}. If you have hands-on experience with these technologies, consider highlighting them in your project and skill sections."
            )
        if resp_score < 75:
            recommendations.append(
                "Enhance your work experience descriptions by incorporating action verbs and linking your deliverables to the specific architecture/technologies in the JD."
            )
        if matched_skills:
            recommendations.append(
                f"Your background in {', '.join(matched_skills[:3])} is a strong asset. Consider emphasizing measurable metrics and scale (e.g., latency reduction, throughput, user base) for these skills."
            )
        if req_exp > det_exp:
            recommendations.append(
                f"The JD requests {req_exp}+ years of experience. Highlight relevant open-source contributions, academic projects, or freelance work to demonstrate depth of expertise."
            )

        # 12. ATS Compatibility Analysis
        ats_audit = ats_analyzer.analyze(clean_resume_text, jd_text)

        return {
            "overall_score": final_overall_score,
            "classification": classification,
            "semantic_similarity": semantic_score,
            "skill_match": skill_score,
            "experience_match": exp_score,
            "responsibility_match": resp_score,
            "education_match": edu_score,
            "certification_match": cert_score,
            "ats_score": ats_audit["ats_score"],
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "additional_skills": additional_skills,
            "matched_responsibility_pairs": matched_resp_pairs[:6],
            "required_experience_years": req_exp,
            "detected_experience_years": det_exp,
            "experience_status": exp_status,
            "experience_details": exp_details,
            "required_education": req_edu,
            "detected_education": det_edu,
            "education_status": edu_status,
            "education_details": edu_details,
            "detected_certifications": cert_names,
            "required_certifications": [],
            "certification_details": cert_details,
            "why_explanation": why_explanation,
            "recommendations": recommendations,
            "ats_audit": ats_audit,
            "job_title": job_title,
            "resume_filename": resume_filename
        }

matcher_service = MatcherService()
