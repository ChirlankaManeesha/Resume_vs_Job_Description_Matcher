import re
from typing import List, Dict, Set, Tuple
from app.nlp.taxonomy import SKILL_TAXONOMY, CONCEPT_CLUSTERS, SKILL_SYNONYMS

class SkillExtractor:
    def __init__(self):
        # Build lookup set and normalized maps
        self.flat_skills: Dict[str, Tuple[str, str]] = {}  # normalized -> (canonical_name, category)
        for category, skills in SKILL_TAXONOMY.items():
            for skill in skills:
                norm = self._normalize_term(skill)
                self.flat_skills[norm] = (skill, category)

    @staticmethod
    def _normalize_term(term: str) -> str:
        return re.sub(r'[^a-zA-Z0-9\+#\.]', '', term).lower()

    def _match_skill_in_text(self, skill_name: str, text: str) -> bool:
        """Matches a skill canonical name or synonym in text taking special chars into account"""
        if not skill_name or not text:
            return False
        
        # If skill contains non-alphanumerics like C++, C#, .NET Core, Node.js
        if re.search(r'[\+\#\.]', skill_name):
            escaped = re.escape(skill_name)
            pattern = rf'(?<![a-zA-Z0-9]){escaped}(?![a-zA-Z0-9])'
            return bool(re.search(pattern, text, re.IGNORECASE))
        else:
            pattern = rf'\b{re.escape(skill_name)}\b'
            return bool(re.search(pattern, text, re.IGNORECASE))

    def extract_skills_from_text(self, text: str) -> Dict[str, Dict[str, str]]:
        """
        Extracts skills present in the text with category and canonical name.
        Returns: {canonical_name: {"name": str, "category": str, "canonical": str}}
        """
        if not text:
            return {}

        found_skills: Dict[str, Dict[str, str]] = {}

        # 1. Matching against taxonomy
        for norm_key, (canonical_name, category) in self.flat_skills.items():
            if self._match_skill_in_text(canonical_name, text):
                found_skills[canonical_name] = {
                    "name": canonical_name,
                    "category": category,
                    "canonical": canonical_name
                }

        # 2. Check Synonyms
        for syn_phrase, canonical in SKILL_SYNONYMS.items():
            if self._match_skill_in_text(syn_phrase, text):
                cat = "General"
                for c, sk_list in SKILL_TAXONOMY.items():
                    if canonical in sk_list:
                        cat = c
                        break
                found_skills[canonical] = {
                    "name": canonical,
                    "category": cat,
                    "canonical": canonical
                }

        return found_skills

    def extract_jd_skills_with_importance(self, jd_text: str) -> Dict[str, Dict[str, str]]:
        """
        Extracts skills from JD and tags each as 'required' or 'preferred'.
        """
        found_skills = self.extract_skills_from_text(jd_text)
        
        # Segment JD into required vs preferred zones if explicit headers exist
        preferred_patterns = [
            r'preferred qualifications', r'preferred skills', r'nice to have',
            r'bonus qualifications', r'good to have', r'desirable'
        ]
        
        lines = jd_text.splitlines()
        current_importance = "required"
        
        line_importance = []
        for line in lines:
            line_lower = line.lower()
            if any(re.search(p, line_lower) for p in preferred_patterns):
                current_importance = "preferred"
            elif any(re.search(r'required qualifications|requirements|must have|essential', line_lower) for _ in [1]):
                current_importance = "required"
            line_importance.append((line, current_importance))

        # Check where each skill appeared
        skill_importance = {}
        for skill_name in found_skills:
            # Default to required unless predominantly found in preferred section
            importance = "required"
            for line, imp in line_importance:
                if re.search(rf'(?<![a-zA-Z0-9\+#\.]){re.escape(skill_name)}(?![a-zA-Z0-9\+#\.])', line, re.IGNORECASE):
                    importance = imp
                    break
            found_skills[skill_name]["importance"] = importance

        return found_skills

    def evaluate_skill_overlap(
        self,
        resume_text: str,
        jd_text: str
    ) -> Tuple[List[str], List[str], List[str], float]:
        """
        Evaluates matched, missing, and additional skills, with concept cluster mapping.
        Returns: (matched_skills, missing_skills, additional_skills, skill_match_score)
        """
        resume_skills_dict = self.extract_skills_from_text(resume_text)
        jd_skills_dict = self.extract_jd_skills_with_importance(jd_text)

        resume_skills_set = set(resume_skills_dict.keys())
        jd_skills_set = set(jd_skills_dict.keys())

        matched_skills: Set[str] = set()
        missing_skills: Set[str] = set()
        additional_skills: Set[str] = set()

        # Direct matches
        for jd_skill in jd_skills_set:
            if jd_skill in resume_skills_set:
                matched_skills.add(jd_skill)
            else:
                # Check concept clusters (e.g. JD has "Relational Database", Resume has "MySQL" or vice versa)
                matched_concept = False
                jd_skill_norm = jd_skill.lower()
                for concept, items in CONCEPT_CLUSTERS.items():
                    if jd_skill_norm in items or jd_skill_norm == concept:
                        # Check if resume has any item from this cluster
                        cluster_matches = [r_skill for r_skill in resume_skills_set if r_skill.lower() in items or r_skill.lower() == concept]
                        if cluster_matches:
                            matched_skills.add(jd_skill)
                            matched_concept = True
                            break
                if not matched_concept:
                    missing_skills.add(jd_skill)

        # Additional skills in resume not in JD
        for r_skill in resume_skills_set:
            if r_skill not in matched_skills:
                additional_skills.add(r_skill)

        # Calculate weighted skill match score (required skills weighted 1.5x, preferred 1.0x)
        if not jd_skills_set:
            skill_score = 80.0
        else:
            total_weight = 0.0
            earned_weight = 0.0
            for jd_skill, info in jd_skills_dict.items():
                weight = 1.5 if info.get("importance") == "required" else 1.0
                total_weight += weight
                if jd_skill in matched_skills:
                    earned_weight += weight

            skill_score = round((earned_weight / total_weight) * 100.0, 1) if total_weight > 0 else 0.0

        return sorted(list(matched_skills)), sorted(list(missing_skills)), sorted(list(additional_skills)), skill_score

skill_extractor = SkillExtractor()
