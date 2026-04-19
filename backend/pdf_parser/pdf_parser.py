#!/usr/bin/env python3
from __future__ import annotations

"""
PDF Parser for JNF/INF Auto-Fill
Uses pypdf to extract selectable text, then runs regex pattern matching
to populate form fields.

Usage:
    python pdf_parser.py <path_to_pdf> [jnf|inf]

Output: one JSON object on stdout
"""

import sys
import json
import re
import warnings

warnings.filterwarnings("ignore", category=DeprecationWarning)

try:
    from pypdf import PdfReader
except ImportError:
    print(json.dumps({
        "error": "Python package 'pypdf' is not installed. From the backend folder run: pip install -r pdf_parser/requirements.txt",
    }))
    sys.exit(1)


# ---------------------------------------------------------------------------
# Text extraction
# ---------------------------------------------------------------------------

def extract_text(pdf_path: str) -> str:
    """Extract all text from a selectable-text PDF using pypdf."""
    reader = PdfReader(pdf_path)
    pages = []
    for page in reader.pages:
        text = page.extract_text() or ""
        pages.append(text)
    return "\n".join(pages)


# ---------------------------------------------------------------------------
# Helper utilities
# ---------------------------------------------------------------------------

def _find(pattern: str, text: str, flags=re.IGNORECASE) -> str | None:
    m = re.search(pattern, text, flags)
    return m.group(1).strip() if m else None


def _norm_location_mode(text: str) -> str:
    t = text.lower()
    if "hybrid" in t:
        return "Hybrid"
    if "remote" in t or "work from home" in t or "wfh" in t:
        return "Remote"
    return "Onsite"


MONTH_MAP = {
    "jan": "January", "feb": "February", "mar": "March", "apr": "April",
    "may": "May",     "jun": "June",     "jul": "July", "aug": "August",
    "sep": "September", "oct": "October", "nov": "November", "dec": "December",
}

BTECH_KNOWN = ["CSE", "EE", "ECE", "ME", "CE", "CHE", "MME", "Mining", "Petroleum"]
MTECH_KNOWN = ["Data Analytics", "VLSI", "Power Systems", "Thermal", "Structural",
               "Geotechnical", "Manufacturing", "Signal Processing", "Communication"]
MSC_KNOWN   = ["Physics", "Chemistry", "Mathematics", "Geology", "Geophysics",
               "Environmental", "Applied Geology", "Applied Geophysics"]
MBA_KNOWN   = ["Finance", "Human Resources", "HR", "Operations", "Marketing",
               "Business Analytics"]

DOMAIN_MAP = {
    "software":          "IT / Software",
    "it ":               "IT / Software",
    "data science":      "Analytics / Data Science",
    "analytics":         "Analytics / Data Science",
    "machine learning":  "Analytics / Data Science",
    "ml ":               "Analytics / Data Science",
    "consulting":        "Consulting",
    "finance":           "Finance",
    "management":        "Management",
    "operations":        "Operations",
    "r&d":               "R&D",
    "research":          "R&D",
    "core engineering":  "Core Engineering",
    "mechanical":        "Core Engineering",
    "electrical":        "Core Engineering",
    "civil":             "Core Engineering",
}


def _month_from_text(raw: str) -> str:
    return MONTH_MAP.get(raw.lower()[:3], raw.capitalize())


def _clean_number(raw: str) -> str:
    """Strip currency symbols and return the first numeric token."""
    raw = re.sub(r'[₹$€,]', '', raw).strip()
    m = re.search(r'[\d]+(?:\.\d+)?', raw)
    return m.group(0) if m else raw


def _extract_branches(text: str) -> dict:
    """Return {btech, mtech, msc, mba} lists of matched branch names."""
    result = {"btech": [], "mtech": [], "msc": [], "mba": []}
    
    def matches_branch(branch, txt):
        return re.search(r'\b' + re.escape(branch) + r'\b', txt, re.IGNORECASE) is not None

    for b in BTECH_KNOWN:
        if matches_branch(b, text):
            result["btech"].append(b)
    for b in MTECH_KNOWN:
        if matches_branch(b, text):
            result["mtech"].append(b)
    for b in MSC_KNOWN:
        if matches_branch(b, text):
            result["msc"].append(b)
    for b in MBA_KNOWN:
        if matches_branch(b, text):
            result["mba"].append(b)
            
    # Generic B.Tech mention with no specific branch → default CSE
    if re.search(r'\bB\.?Tech\b', text, re.IGNORECASE) and not result["btech"]:
        result["btech"] = ["CSE"]
    return result


def _extract_cgpa(text: str) -> str | None:
    patterns = [
        r'(?:min(?:imum)?\s*)?(?:CGPA|CPI)\s*[:/>\-=of]+\s*([0-9]+(?:\.[0-9]+)?)',
        r'([0-9]+(?:\.[0-9]+)?)\s*(?:CGPA|CPI)\s*(?:or\s+above|minimum)',
    ]
    for p in patterns:
        v = _find(p, text)
        if v:
            try:
                f = float(v)
                if 0 < f <= 10:
                    return str(f)
            except ValueError:
                pass
    return None


def _extract_skills(text: str) -> list[str]:
    # Try to find a "Skills:" section first
    block_match = re.search(
        r'(?:required\s+)?skills?\s*(?:required)?[:/\-]+\s*(.+?)(?:\n\n|\Z)',
        text, re.IGNORECASE | re.DOTALL
    )
    if block_match:
        skill_text = block_match.group(1)
        # Trim at the next obvious key header like "Expected Hires:" or "CTC:"
        next_header = re.search(r'\n\s*[A-Z][A-Za-z\s]+[:/\-]', skill_text)
        if next_header:
            skill_text = skill_text[:next_header.start()]
            
        items = re.split(r'[,\n•\-]', skill_text)
        skills = [re.sub(r'[^A-Za-z0-9+#. /:()-]', '', s).strip() for s in items]
        return [s for s in skills if 2 < len(s) < 40][:15]

    # Fallback: scan for known tech keywords
    TECH_KW = [
        "Python", "Java", "C++", "JavaScript", "TypeScript", "React", "Node.js",
        "SQL", "Machine Learning", "Deep Learning", "Data Analysis", "TensorFlow",
        "PyTorch", "Pandas", "NumPy", "AWS", "Azure", "GCP", "Docker",
        "Kubernetes", "Git", "Linux", "MATLAB", "AutoCAD", "ANSYS",
        "VLSI", "Verilog", "VHDL", "Embedded C",
    ]
    found = []
    for kw in TECH_KW:
        if re.search(r'\b' + re.escape(kw) + r'\b', text, re.IGNORECASE):
            found.append(kw)
    return found


def _extract_domain(text: str) -> str | None:
    text_l = text.lower()
    for kw, domain in DOMAIN_MAP.items():
        if kw in text_l:
            return domain
    return None


def _extract_location(text: str) -> str | None:
    patterns = [
        r'(?:location|place\s+of\s+(?:posting|work)|office\s+location)\s*[:/]\s*(.+)',
        r'(?:based\s+(?:out\s+of|in)|located\s+in)\s+([A-Za-z, ]+?)(?:\.|,|\n)',
    ]
    for pat in patterns:
        m = re.search(pat, text, re.IGNORECASE)
        if m:
            loc = m.group(m.lastindex).strip()
            if len(loc) < 100:
                return loc
    return None


# ---------------------------------------------------------------------------
# JNF extraction
# ---------------------------------------------------------------------------

def parse_jnf(text: str) -> dict:
    data: dict = {}

    # Job Title
    for pat in [
        r'(?:job\s+title|position|role|post|designation)\s*[:/]\s*(.+)',
        r'(?:hiring|recruiting)\s+for\s+(?:the\s+)?(?:role\s+of\s+)?(.+?)(?:\.|,|\n)',
    ]:
        v = _find(pat, text)
        if v and len(v) < 80:
            data["job_title"] = v
            break

    # Designation (formal)
    v = _find(r'(?:formal\s+designation)\s*[:/]\s*(.+)', text)
    if v and len(v) < 80:
        data["designation"] = v

    # Domain
    d = _extract_domain(text)
    if d:
        data["domain"] = d

    # Location
    loc = _extract_location(text)
    if loc:
        data["place_of_posting"] = loc

    # Location Mode
    for pat in [r'(?:work\s+mode|mode\s+of\s+work|work\s+type|location\s+type)\s*[:/]\s*(.+)',
                r'\b(hybrid|remote|onsite|work from home|wfh|in-office)\b']:
        v = _find(pat, text)
        if v:
            data["location_mode"] = _norm_location_mode(v)
            break

    # Job Description
    m = re.search(
        r'(?:job\s+description|roles?\s+(?:and|&)\s+responsibilities?|responsibilities?)\s*[:/]?\s*\n(.+?)(?:\n\n|\Z)',
        text, re.IGNORECASE | re.DOTALL
    )
    if m:
        data["job_description"] = m.group(1).strip()[:2000]

    # Skills
    skills = _extract_skills(text)
    if skills:
        data["skills"] = skills

    # Headcount
    v = _find(r'(?:expected|max(?:imum)?)\s+hires?\s*[:/]\s*(\d+)', text)
    if v:
        data["expected_hires"] = v
    v = _find(r'min(?:imum)?\s+hires?\s*[:/]\s*(\d+)', text)
    if v:
        data["min_hires"] = v

    # Joining Month
    v = _find(r'(?:tentative\s+)?joining\s+(?:month|date)\s*[:/]\s*([A-Za-z]+(?:\s+\d{4})?)', text)
    if v:
        data["joining_month"] = _month_from_text(v.split()[0])

    # CTC / Salary
    for pat in [
        r'(?:CTC|package|salary|compensation)\s*[:/]\s*(?:INR|₹|USD|\$|EUR|€)?\s*([\d,. ]+(?:LPA|L|Lakh|CR|lakhs)?)',
        r'(?:INR|₹)\s*([\d,. ]+(?:LPA|L|Lakh)?)',
    ]:
        v = _find(pat, text)
        if v:
            data["ctc"] = _clean_number(v)
            break

    # Currency
    if re.search(r'USD|\$', text):
        data["currency"] = "USD ($)"
    elif re.search(r'EUR|€', text):
        data["currency"] = "EUR (€)"
    else:
        data["currency"] = "INR (₹)"

    # Bond
    v = _find(r'bond\s*(?:period|details?|amount|clause)?\s*[:/]\s*(.+?)(?:\n|\.)', text)
    if v:
        data["bond_details"] = v.strip()

    # Additional Info
    v = _find(
        r'(?:additional\s+(?:info|information|details?)|note)\s*[:/]\s*(.+?)(?:\n\n|\Z)',
        text, re.IGNORECASE | re.DOTALL
    )
    if v:
        data["additional_info"] = v.strip()[:500]

    # Eligibility branches + CGPA (returned as meta for frontend)
    data["_branches"] = _extract_branches(text)
    cgpa = _extract_cgpa(text)
    if cgpa:
        data["_min_cgpa"] = cgpa

    data["_fields_filled"] = sum(1 for k, v in data.items() if not k.startswith("_") and v)
    return data


# ---------------------------------------------------------------------------
# INF extraction
# ---------------------------------------------------------------------------

def parse_inf(text: str) -> dict:
    data: dict = {}

    # Role / Designation
    for pat in [
        r'(?:internship\s+role|role|position|designation)\s*[:/]\s*(.+)',
        r'(?:intern(?:ship)?\s+position|looking\s+for\s+interns?\s+(?:in|for))\s+(.+?)(?:\.|,|\n)',
    ]:
        v = _find(pat, text)
        if v and len(v) < 80:
            data["designation"] = v
            break

    # Domain
    d = _extract_domain(text)
    if d:
        data["domain"] = d

    # Location
    loc = _extract_location(text)
    if loc:
        data["place_of_posting"] = loc

    # Location Mode
    for pat in [r'(?:work\s+mode|mode\s+of\s+work|work\s+type)\s*[:/]\s*(.+)',
                r'\b(hybrid|remote|onsite|work from home|wfh)\b']:
        v = _find(pat, text)
        if v:
            data["location_mode"] = _norm_location_mode(v)
            break

    # Internship Type
    if re.search(r'\bwinter\b', text, re.IGNORECASE):
        data["internship_type"] = "Winter"
    elif re.search(r'\byear.?round\b', text, re.IGNORECASE):
        data["internship_type"] = "Year-round"
    elif re.search(r'\b6.?month\b', text, re.IGNORECASE):
        data["internship_type"] = "6 Months"
    else:
        data["internship_type"] = "Summer"

    # Duration (weeks)
    for pat, multiplier in [
        (r'duration\s*[:/]\s*(\d+)\s*weeks?', 1),
        (r'(\d+)\s*weeks?\s*intern(?:ship)?', 1),
        (r'(\d+)\s*months?\s*intern(?:ship)?', 4),
    ]:
        v = _find(pat, text)
        if v:
            data["duration_weeks"] = str(int(v) * multiplier)
            break

    # Start Date
    v = _find(r'(?:start\s+date|joining\s+date|tentative\s+start)\s*[:/]\s*(.+?)(?:\n|,)', text)
    if v:
        data["start_date"] = v.strip()[:20]

    # Headcount
    v = _find(r'(?:expected|max(?:imum)?)\s+interns?\s*[:/]\s*(\d+)', text)
    if v:
        data["expected_hires"] = v
    v = _find(r'min(?:imum)?\s+interns?\s*[:/]\s*(\d+)', text)
    if v:
        data["min_hires"] = v

    # Stipend — nested object matches frontend StipendTab / wizard state
    for pat in [
        r'(?:stipend|monthly\s+(?:stipend|pay|salary))\s*[:/]\s*(?:INR|₹|USD|\$)?\s*([\d,. ]+)',
        r'(?:INR|₹)\s*([\d,. ]+)\s*(?:per\s+month|pm|/\s*month)',
    ]:
        v = _find(pat, text)
        if v:
            amt = _clean_number(v)
            cur = "USD ($)" if re.search(r'USD|\$', text) else ("EUR (€)" if re.search(r'EUR|€', text) else "INR (₹)")
            data["stipend"] = {
                "currency": cur,
                "same_for_all": True,
                "rows": {
                    "all": {"monthly_stipend": amt, "total_stipend": ""},
                    "UG (B.Tech/Dual)": {"monthly_stipend": amt, "total_stipend": ""},
                },
                "stipend_monthly": amt,
                "stipend_breakup": "",
                "ppo_available": False,
                "ppo_details": "",
                "ppo_ctc": "",
            }
            break

    # Description
    m = re.search(
        r'(?:internship\s+description|roles?\s+(?:and|&)\s+responsibilities?|responsibilities?)\s*[:/]?\s*\n(.+?)(?:\n\n|\Z)',
        text, re.IGNORECASE | re.DOTALL
    )
    if m:
        data["job_description"] = m.group(1).strip()[:2000]

    # Skills
    skills = _extract_skills(text)
    if skills:
        data["skills"] = skills

    # Additional Info
    v = _find(
        r'(?:additional\s+(?:info|details?)|note)\s*[:/]\s*(.+?)(?:\n\n|\Z)',
        text, re.IGNORECASE | re.DOTALL
    )
    if v:
        data["additional_info"] = v.strip()[:500]

    data["_fields_filled"] = sum(1 for k, v in data.items() if not k.startswith("_") and v)
    return data


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: pdf_parser.py <pdf_path> [jnf|inf]"}))
        sys.exit(1)

    pdf_path  = sys.argv[1]
    form_type = sys.argv[2].lower() if len(sys.argv) > 2 else "jnf"

    try:
        text = extract_text(pdf_path)
    except Exception as e:
        print(json.dumps({"error": f"Failed to read PDF: {e}"}))
        sys.exit(1)

    if not text.strip():
        print(json.dumps({"error": "No text could be extracted from the PDF"}))
        sys.exit(1)

    result = parse_inf(text) if form_type == "inf" else parse_jnf(text)
    print(json.dumps(result))


if __name__ == "__main__":
    main()
