#!/usr/bin/env python3
from __future__ import annotations

"""
LLM-based PDF parser for JNF/INF auto-fill.

Pipeline:
1) Extract text from PDF (PyMuPDF)
2) Ask local Ollama model (default: qwen2.5:7b) for structured JSON
3) Normalize into frontend-compatible payload
"""

import json
import os
import re
import sys
from typing import Any

# Force UTF-8 output on Windows to prevent UnicodeEncodeError when printing parsed JSON
if sys.stdout.encoding.lower() != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')

try:
    import fitz  # PyMuPDF
except Exception as e:
    print(json.dumps({
        "error": f"Failed to import PyMuPDF. Ensure it's installed and DLLs are present. Details: {e}"
    }))
    sys.exit(1)

try:
    import requests
except Exception as e:
    print(json.dumps({
        "error": f"Failed to import requests. Details: {e}"
    }))
    sys.exit(1)


def extract_text(pdf_path: str) -> str:
    doc = fitz.open(pdf_path)
    pages: list[str] = []
    for page in doc:
        pages.append(page.get_text("text") or "")
    doc.close()
    return "\n".join(pages).strip()


def _extract_json_object(text: str) -> dict[str, Any] | None:
    if not text:
        return None
    text = text.strip()
    try:
        data = json.loads(text)
        return data if isinstance(data, dict) else None
    except Exception:
        pass
    m = re.search(r"\{[\s\S]*\}", text)
    if not m:
        return None
    try:
        data = json.loads(m.group(0))
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def _to_str(v: Any) -> str:
    if v is None:
        return ""
    if isinstance(v, (int, float)):
        return str(v)
    return str(v).strip()


def _as_list_of_str(v: Any) -> list[str]:
    if isinstance(v, list):
        return [str(x).strip() for x in v if str(x).strip()]
    if isinstance(v, str):
        return [s.strip() for s in re.split(r"[,\n;]+", v) if s.strip()]
    return []


def _norm_location_mode(v: str) -> str:
    t = v.lower()
    if "hybrid" in t:
        return "Hybrid"
    if "remote" in t or "work from home" in t or "wfh" in t:
        return "Remote"
    return "Onsite"


def _normalize_branches(v: Any) -> dict[str, list[str]]:
    out = {"btech": [], "mtech": [], "msc": [], "mba": []}
    if not isinstance(v, dict):
        return out
    for k in out.keys():
        out[k] = _as_list_of_str(v.get(k))
    return out


def _normalize_common(data: dict[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {}
    if data.get("job_title"):
        out["job_title"] = _to_str(data.get("job_title"))
    if data.get("designation"):
        out["designation"] = _to_str(data.get("designation"))
    if data.get("domain"):
        out["domain"] = _to_str(data.get("domain"))
    if data.get("place_of_posting"):
        out["place_of_posting"] = _to_str(data.get("place_of_posting"))
    if data.get("location_mode"):
        out["location_mode"] = _norm_location_mode(_to_str(data.get("location_mode")))
    if data.get("job_description"):
        out["job_description"] = _to_str(data.get("job_description"))[:2000]
    if data.get("skills"):
        out["skills"] = _as_list_of_str(data.get("skills"))
    if data.get("expected_hires"):
        out["expected_hires"] = _to_str(data.get("expected_hires"))
    if data.get("min_hires"):
        out["min_hires"] = _to_str(data.get("min_hires"))
    if data.get("additional_info"):
        out["additional_info"] = _to_str(data.get("additional_info"))[:1000]
    return out


def normalize_jnf(raw: dict[str, Any]) -> dict[str, Any]:
    data = _normalize_common(raw)
    if raw.get("joining_month"):
        data["joining_month"] = _to_str(raw.get("joining_month"))
    if raw.get("ctc"):
        data["ctc"] = _to_str(raw.get("ctc"))
    if raw.get("currency"):
        data["currency"] = _to_str(raw.get("currency"))
    if raw.get("bond_details"):
        data["bond_details"] = _to_str(raw.get("bond_details"))

    branches = _normalize_branches(raw.get("_branches"))
    data["_branches"] = branches
    min_cgpa = _to_str(raw.get("_min_cgpa"))
    if min_cgpa:
        data["_min_cgpa"] = min_cgpa

    data["_fields_filled"] = sum(1 for k, v in data.items() if not k.startswith("_") and v not in ("", [], {}, None))
    return data


def normalize_inf(raw: dict[str, Any]) -> dict[str, Any]:
    data = _normalize_common(raw)
    if raw.get("internship_type"):
        data["internship_type"] = _to_str(raw.get("internship_type"))
    if raw.get("duration_weeks"):
        data["duration_weeks"] = _to_str(raw.get("duration_weeks"))
    if raw.get("start_date"):
        data["start_date"] = _to_str(raw.get("start_date"))
    if raw.get("stipend") and isinstance(raw.get("stipend"), dict):
        data["stipend"] = raw.get("stipend")

    data["_fields_filled"] = sum(1 for k, v in data.items() if not k.startswith("_") and v not in ("", [], {}, None))
    return data


def build_prompt(form_type: str, pdf_text: str) -> str:
    schema_jnf = """
{
  "job_title": "string",
  "designation": "string",
  "domain": "one of: IT / Software, Analytics / Data Science, Consulting, Finance, Management, Operations, R&D, Core Engineering, Others",
  "place_of_posting": "string",
  "location_mode": "Onsite|Remote|Hybrid",
  "job_description": "string",
  "skills": ["skill1", "skill2"],
  "expected_hires": "string/number",
  "min_hires": "string/number",
  "joining_month": "string",
  "ctc": "string/number",
  "currency": "INR (₹)|USD ($)|EUR (€)",
  "bond_details": "string",
  "additional_info": "string",
  "_branches": { "btech": ["..."], "mtech": ["..."], "msc": ["..."], "mba": ["..."] },
  "_min_cgpa": "string/number"
}
"""
    schema_inf = """
{
  "designation": "string",
  "domain": "one of: IT / Software, Analytics / Data Science, Consulting, Finance, Management, Operations, R&D, Core Engineering, Others",
  "place_of_posting": "string",
  "location_mode": "Onsite|Remote|Hybrid",
  "internship_type": "Summer|Winter|Year-round|6 Months",
  "duration_weeks": "string/number",
  "start_date": "string",
  "job_description": "string",
  "skills": ["skill1", "skill2"],
  "expected_hires": "string/number",
  "min_hires": "string/number",
  "stipend": {
    "currency": "INR (₹)|USD ($)|EUR (€)",
    "same_for_all": true,
    "rows": {
      "all": { "monthly_stipend": "string/number", "total_stipend": "string/number" },
      "UG (B.Tech/Dual)": { "monthly_stipend": "string/number", "total_stipend": "string/number" }
    },
    "stipend_monthly": "string/number",
    "stipend_breakup": "string",
    "ppo_available": false,
    "ppo_details": "string",
    "ppo_ctc": "string/number"
  },
  "additional_info": "string"
}
"""
    schema = schema_inf if form_type == "inf" else schema_jnf
    return (
        "You extract structured data from a recruitment PDF.\n"
        "Return ONLY a valid JSON object. No markdown, no prose.\n"
        "If a field is not found, omit it.\n\n"
        f"Target form_type: {form_type}\n"
        f"Required JSON schema shape (keys may be omitted if missing):\n{schema}\n\n"
        "PDF text follows:\n"
        f"{pdf_text[:50000]}"
    )


def call_ollama(prompt: str) -> dict[str, Any]:
    base_url = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
    model = os.getenv("OLLAMA_MODEL", "qwen2.5:7b")

    url = f"{base_url}/api/chat"
    payload = {
        "model": model,
        "stream": False,
        "options": {
            "temperature": 0.1
        },
        "messages": [
            {"role": "system", "content": "You are a precise JSON extractor."},
            {"role": "user", "content": prompt},
        ],
    }
    try:
        resp = requests.post(url, json=payload, timeout=90)
    except Exception as e:
        raise RuntimeError(
            f"Could not connect to Ollama at {base_url}. Start it and pull model '{model}'. Details: {e}"
        ) from e

    if resp.status_code >= 400:
        raise RuntimeError(f"Ollama request failed: HTTP {resp.status_code} - {resp.text[:500]}")

    data = resp.json()
    content = ((data.get("message") or {}).get("content") or "").strip()
    parsed = _extract_json_object(content)
    if not parsed:
        raise RuntimeError("LLM did not return valid JSON.")
    return parsed


def main() -> None:
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: pdf_parser.py <pdf_path> [jnf|inf]"}))
        sys.exit(1)

    pdf_path = sys.argv[1]
    form_type = (sys.argv[2].lower() if len(sys.argv) > 2 else "jnf").strip()
    if form_type not in ("jnf", "inf"):
        form_type = "jnf"

    try:
        pdf_text = extract_text(pdf_path)
    except Exception as e:
        print(json.dumps({"error": f"Failed to read PDF: {e}"}))
        sys.exit(1)

    if not pdf_text:
        print(json.dumps({"error": "No text could be extracted from the PDF"}))
        sys.exit(1)

    prompt = build_prompt(form_type, pdf_text)
    try:
        raw = call_ollama(prompt)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

    result = normalize_inf(raw) if form_type == "inf" else normalize_jnf(raw)
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
