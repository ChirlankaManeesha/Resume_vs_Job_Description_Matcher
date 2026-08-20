import re
from typing import Tuple

class ExperienceExtractor:
    @classmethod
    def extract_required_experience_years(cls, jd_text: str) -> float:
        """Extracts required experience years from Job Description text"""
        if not jd_text:
            return 0.0

        patterns = [
            r'(\d+(?:\.\d+)?)\s*\+\s*(?:years|yrs)',                  # "3+ years", "3.5+ yrs"
            r'(\d+(?:\.\d+)?)\s*(?:to|-)\s*\d+\s*(?:years|yrs)',       # "3-5 years", "2 to 4 yrs"
            r'(?:minimum|at least|over)\s*(\d+(?:\.\d+)?)\s*(?:years|yrs)', # "minimum 3 years"
            r'(\d+(?:\.\d+)?)\s*(?:years|yrs)(?:\s+of)?\s+experience', # "3 years of experience"
        ]

        found_years = []
        for pattern in patterns:
            matches = re.findall(pattern, jd_text, re.IGNORECASE)
            for m in matches:
                try:
                    val = float(m)
                    if 0 < val <= 25:
                        found_years.append(val)
                except ValueError:
                    continue

        if found_years:
            return max(found_years)
        return 0.0

    @classmethod
    def extract_resume_experience_years(cls, resume_text: str) -> float:
        """Extracts candidate experience years from resume statements and year intervals"""
        if not resume_text:
            return 0.0

        # 1. Direct explicit statements like "4.5 years of experience", "5+ years in software"
        explicit_patterns = [
            r'(\d+(?:\.\d+)?)\s*\+\s*(?:years|yrs)(?:\s+of)?\s+(?:experience|hands-on)',
            r'(\d+(?:\.\d+)?)\s*(?:years|yrs)(?:\s+of)?\s+experience',
            r'(?:with|over)\s*(\d+(?:\.\d+)?)\s*(?:years|yrs)',
        ]

        for pattern in explicit_patterns:
            matches = re.findall(pattern, resume_text, re.IGNORECASE)
            for m in matches:
                try:
                    val = float(m)
                    if 0.5 <= val <= 35:
                        return val
                except ValueError:
                    continue

        # 2. Date span calculation (e.g. "2020 – Present", "2018 - 2022")
        span_pattern = r'\b(20[0-2]\d|19[89]\d)\s*(?:–|-|to)\s*(present|current|now|20[0-2]\d)\b'
        spans = re.findall(span_pattern, resume_text, re.IGNORECASE)
        
        total_years = 0.0
        current_year = 2026
        for start_str, end_str in spans:
            try:
                start = int(start_str)
                if end_str.lower() in ["present", "current", "now"]:
                    end = current_year
                else:
                    end = int(end_str)
                if end >= start and (end - start) <= 30:
                    total_years += (end - start)
            except ValueError:
                continue

        if total_years > 0:
            return min(total_years, 30.0)

        return 1.0  # Default baseline for entry/mid profile if unstated

    @classmethod
    def compare_experience(cls, resume_text: str, jd_text: str) -> Tuple[float, float, float, str, str]:
        """
        Compares experience requirements.
        Returns: (required_years, detected_years, experience_score, status, details)
        """
        required = cls.extract_required_experience_years(jd_text)
        detected = cls.extract_resume_experience_years(resume_text)

        if required == 0.0:
            score = 95.0
            status = "Satisfied"
            details = f"No rigid minimum experience was required by the JD. Candidate demonstrates ~{detected:.1f} years of relevant background."
        elif detected >= required:
            # Full or bonus score
            score = min(100.0, 90.0 + min(10.0, (detected - required) * 5))
            status = "Satisfied"
            details = f"Candidate possesses ~{detected:.1f} years of experience, exceeding the required {required:.1f}+ years."
        elif detected >= (required * 0.75):
            score = 75.0
            status = "Near Requirement"
            details = f"Candidate has ~{detected:.1f} years vs {required:.1f}+ years requested. Close match for consideration."
        else:
            ratio = (detected / required) if required > 0 else 0.5
            score = max(30.0, round(ratio * 70.0, 1))
            status = "May Not Satisfy"
            details = f"Job description requires {required:.1f}+ years, while resume indicates ~{detected:.1f} years."

        return required, detected, round(score, 1), status, details
