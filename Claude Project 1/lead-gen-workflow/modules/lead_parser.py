"""
Load and normalize a leads spreadsheet (.xlsx or .csv).

Expected columns (flexible naming — we map common variants):
  business_name, category, services, contact_name,
  contact_email, phone, address, website, notes
"""

import re
import uuid
import pandas as pd
from modules import logger

# Maps of normalized key → accepted column name variants (lowercase)
_COLUMN_MAP = {
    "business_name":  ["business name", "business_name", "company", "company name", "name", "biz name"],
    "category":       ["category", "industry", "business type", "type", "niche"],
    "services":       ["services", "service", "offerings", "products", "products/services"],
    "contact_name":   ["contact name", "contact_name", "owner", "owner name", "first name", "full name", "contact"],
    "contact_email":  ["email", "contact email", "contact_email", "e-mail", "email address"],
    "phone":          ["phone", "phone number", "mobile", "cell", "tel"],
    "address":        ["address", "location", "city", "city/state"],
    "website":        ["website", "url", "web", "current website"],
    "notes":          ["notes", "note", "additional info", "comments"],
}


def _normalize_col(raw: str) -> str | None:
    cleaned = raw.strip().lower()
    for key, variants in _COLUMN_MAP.items():
        if cleaned in variants:
            return key
    return None


def load(path: str) -> list[dict]:
    """Return list of normalized lead dicts from a spreadsheet file."""
    if path.lower().endswith(".csv"):
        df = pd.read_csv(path, dtype=str)
    else:
        df = pd.read_excel(path, dtype=str)

    df = df.fillna("")

    # Build column rename mapping
    rename = {}
    for col in df.columns:
        norm = _normalize_col(col)
        if norm:
            rename[col] = norm
    df = df.rename(columns=rename)

    leads = []
    for idx, row in df.iterrows():
        lead = {k: str(row.get(k, "")).strip() for k in _COLUMN_MAP}
        lead["lead_id"] = _make_id(lead)
        lead["source_row"] = int(idx) + 2  # 1-indexed + header
        leads.append(lead)
        logger.log(lead["lead_id"], "parse", "ok", {"row": lead["source_row"], "business": lead["business_name"]})

    return leads


def _make_id(lead: dict) -> str:
    raw = (lead.get("contact_email") or lead.get("business_name") or str(uuid.uuid4())).lower().strip()
    safe = re.sub(r"[^a-z0-9]", "_", raw)[:40]
    return safe
