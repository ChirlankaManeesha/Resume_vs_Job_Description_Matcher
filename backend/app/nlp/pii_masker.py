import re

class PIIMasker:
    # Regex patterns
    EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', re.IGNORECASE)
    PHONE_PATTERN = re.compile(r'(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}\b')
    LINKEDIN_PATTERN = re.compile(r'(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub)\/[a-zA-Z0-9_-]+', re.IGNORECASE)
    GITHUB_PATTERN = re.compile(r'(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+', re.IGNORECASE)
    URL_PATTERN = re.compile(r'https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)', re.IGNORECASE)
    ZIP_PATTERN = re.compile(r'\b\d{5}(?:-\d{4})?\b')

    @classmethod
    def mask_pii(cls, text: str) -> str:
        """Masks personally identifiable information from text"""
        if not text:
            return ""
        
        masked = cls.EMAIL_PATTERN.sub("[MASKED_EMAIL]", text)
        masked = cls.LINKEDIN_PATTERN.sub("[MASKED_LINKEDIN]", masked)
        masked = cls.GITHUB_PATTERN.sub("[MASKED_GITHUB]", masked)
        masked = cls.PHONE_PATTERN.sub("[MASKED_PHONE]", masked)
        masked = cls.ZIP_PATTERN.sub("[MASKED_ZIP]", masked)
        
        return masked

    @classmethod
    def extract_contact_info(cls, text: str) -> dict:
        """Extracts presence of contact info for ATS validation without exposing raw private data"""
        emails = cls.EMAIL_PATTERN.findall(text)
        phones = cls.PHONE_PATTERN.findall(text)
        linkedin = cls.LINKEDIN_PATTERN.findall(text)
        
        return {
            "has_email": len(emails) > 0,
            "has_phone": len(phones) > 0,
            "has_linkedin": len(linkedin) > 0,
            "is_complete": len(emails) > 0 and len(phones) > 0
        }
