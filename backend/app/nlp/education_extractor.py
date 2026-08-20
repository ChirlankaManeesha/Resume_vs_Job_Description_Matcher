import re
from typing import Tuple, Optional

DEGREE_LEVELS = {
    "phd": 4,
    "doctorate": 4,
    "ph.d": 4,
    "master": 3,
    "masters": 3,
    "ms": 3,
    "m.s": 3,
    "mtech": 3,
    "m.tech": 3,
    "mba": 3,
    "bachelor": 2,
    "bachelors": 2,
    "bs": 2,
    "b.s": 2,
    "btech": 2,
    "b.tech": 2,
    "be": 2,
    "b.e": 2,
    "ba": 2,
    "associate": 1,
    "diploma": 1
}

FIELDS_OF_STUDY = [
    "computer science", "software engineering", "information technology",
    "artificial intelligence", "data science", "statistics", "mathematics",
    "electrical engineering", "electronics", "computational sciences", "related field"
]

class EducationExtractor:
    @classmethod
    def extract_degree_info(cls, text: str) -> Tuple[str, int, Optional[str]]:
        """
        Extracts degree title, hierarchy level (1-4), and field of study.
        Returns: (degree_name, level_score, field)
        """
        if not text:
            return "Not Specified", 0, None

        text_lower = text.lower()
        highest_level = 0
        detected_degree = "Not Specified"
        detected_field = None

        # Check degree types
        for deg_key, level in DEGREE_LEVELS.items():
            pattern = rf'\b{re.escape(deg_key)}\b'
            if re.search(pattern, text_lower):
                if level > highest_level:
                    highest_level = level
                    if level == 4:
                        detected_degree = "Doctorate (Ph.D.)"
                    elif level == 3:
                        detected_degree = "Master's Degree"
                    elif level == 2:
                        detected_degree = "Bachelor's Degree"
                    else:
                        detected_degree = "Associate / Diploma"

        # Check fields of study
        for field in FIELDS_OF_STUDY:
            if field in text_lower:
                detected_field = field.title()
                break

        return detected_degree, highest_level, detected_field

    @classmethod
    def compare_education(cls, resume_text: str, jd_text: str) -> Tuple[str, str, float, str, str]:
        """
        Compares education requirements between Resume and JD.
        Returns: (required_edu, detected_edu, education_score, status, details)
        """
        req_deg, req_lvl, req_field = cls.extract_degree_info(jd_text)
        res_deg, res_lvl, res_field = cls.extract_degree_info(resume_text)

        if req_lvl == 0:
            score = 100.0
            status = "Strong Match"
            details = f"JD has flexible educational prerequisites. Candidate holds {res_deg}."
        elif res_lvl >= req_lvl:
            score = 100.0 if res_lvl == req_lvl else 105.0
            score = min(100.0, score)
            status = "Strong Match"
            details = f"Education requirement satisfied: Candidate holds {res_deg}{f' in {res_field}' if res_field else ''} against requested {req_deg}."
        elif res_lvl == (req_lvl - 1):
            score = 75.0
            status = "Moderate Match"
            details = f"Candidate holds {res_deg}, whereas JD asks for {req_deg}. Relevant professional experience often offsets degree differences."
        else:
            score = 50.0
            status = "Partial Match"
            details = f"Required: {req_deg}. Detected: {res_deg}."

        return req_deg, res_deg, round(score, 1), status, details
