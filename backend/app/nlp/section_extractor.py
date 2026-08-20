import re
from typing import Dict, List

class SectionExtractor:
    SECTION_HEADERS = {
        "summary": [
            r"professional summary", r"summary", r"about me", r"executive summary",
            r"career summary", r"profile", r"objective", r"career objective"
        ],
        "skills": [
            r"technical skills", r"skills", r"core competencies", r"skills & competencies",
            r"technologies", r"tools & technologies", r"skills & tools", r"programming skills",
            r"required skills", r"preferred skills", r"qualifications & skills", r"qualifications"
        ],
        "experience": [
            r"work experience", r"professional experience", r"experience", r"employment history",
            r"work history", r"career history", r"relevant experience"
        ],
        "education": [
            r"education", r"academic background", r"educational qualifications",
            r"academic credentials", r"degrees", r"academic details"
        ],
        "projects": [
            r"projects", r"key projects", r"technical projects", r"academic projects",
            r"personal projects", r"portfolio projects"
        ],
        "certifications": [
            r"certifications", r"licenses & certifications", r"certificates",
            r"professional certifications", r"accreditations"
        ],
        "responsibilities": [
            r"responsibilities", r"key responsibilities", r"job responsibilities",
            r"duties", r"what you will do", r"role & responsibilities", r"what you'll do"
        ]
    }

    @classmethod
    def extract_sections(cls, text: str) -> Dict[str, str]:
        """Segments raw text into identified sections using regex boundary detection"""
        if not text:
            return {}

        lines = [l.strip() for l in text.splitlines() if l.strip()]
        sections: Dict[str, List[str]] = {
            "summary": [],
            "skills": [],
            "experience": [],
            "education": [],
            "projects": [],
            "certifications": [],
            "responsibilities": [],
            "other": []
        }

        current_section = "summary"
        
        for line in lines:
            normalized_line = re.sub(r'[^a-zA-Z0-9\s]', '', line).lower().strip()
            
            # Check if line matches a known section header
            matched_header = None
            for section_name, patterns in cls.SECTION_HEADERS.items():
                for pattern in patterns:
                    # Match exact header line or header followed by colon
                    if re.fullmatch(pattern, normalized_line, re.IGNORECASE) or normalized_line == pattern:
                        matched_header = section_name
                        break
                if matched_header:
                    break

            if matched_header:
                current_section = matched_header
            else:
                sections[current_section].append(line)

        # Convert line lists to clean paragraphs
        result = {}
        for section_name, line_list in sections.items():
            content = "\n".join(line_list).strip()
            if content:
                result[section_name] = content

        # If no sections were separated, default to whole text in summary/experience
        if not result:
            result["summary"] = text
            result["experience"] = text

        return result

    @classmethod
    def extract_responsibility_bullet_points(cls, text: str) -> List[str]:
        """Extracts discrete responsibility statements/bullet points from text"""
        bullets = []
        for line in text.splitlines():
            line = line.strip()
            # Check for bullet markers like -, *, •, 1., etc.
            clean_line = re.sub(r'^[\-\*\•\d\.\>\s]+', '', line).strip()
            # Filter meaningful actionable sentences (at least 20 chars, starting with active verb/word)
            if len(clean_line) >= 20 and not re.match(r'^(summary|experience|skills|education|projects|certifications):?$', clean_line, re.IGNORECASE):
                bullets.append(clean_line)
        
        # If no clear bullet lines were found, split by sentences
        if len(bullets) < 2:
            sentences = re.split(r'(?<=[.!?])\s+', text)
            bullets = [s.strip() for s in sentences if len(s.strip()) >= 25]

        return bullets[:15]  # Cap at 15 top responsibilities for scoring
