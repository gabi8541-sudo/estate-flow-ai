"""
Qualify leads: validate fields, deduplicate, flag weak/invalid entries.

Returns three lists: qualified, skipped, review_needed
"""

import re
from modules import logger

_EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$")

# Keywords that suggest the business may be closed or invalid
_CLOSED_SIGNALS = [
    "closed", "permanently closed", "out of business", "no longer",
    "defunct", "shutdown", "dissolved", "bankrupt",
]


def qualify(leads: list[dict]) -> tuple[list, list, list]:
    """
    Returns:
        qualified    — ready for website + outreach
        skipped      — hard disqualified (missing email, business name, etc.)
        review_needed — borderline / needs human review
    """
    qualified    = []
    skipped      = []
    review_needed = []

    seen_emails = {}  # email → lead_id (dedup)

    for lead in leads:
        lid = lead["lead_id"]
        reasons_skip   = []
        reasons_review = []

        biz   = lead.get("business_name", "").strip()
        email = lead.get("contact_email", "").strip()
        cat   = lead.get("category", "").strip()
        svc   = lead.get("services", "").strip()
        notes = lead.get("notes", "").lower()

        # ── Hard disqualifiers ────────────────────────────────────────────
        if not biz:
            reasons_skip.append("missing business name")

        if not email:
            reasons_skip.append("missing contact email")
        elif not _EMAIL_RE.match(email):
            reasons_skip.append(f"invalid email format: {email}")

        if not cat and not svc:
            reasons_skip.append("no category or services info")

        # ── Closed / invalid signals ──────────────────────────────────────
        combined_text = f"{biz} {notes}".lower()
        for signal in _CLOSED_SIGNALS:
            if signal in combined_text:
                reasons_skip.append(f"business appears closed: '{signal}'")
                break

        # ── Duplicate check ───────────────────────────────────────────────
        if email and _EMAIL_RE.match(email):
            key = email.lower()
            if key in seen_emails:
                reasons_skip.append(f"duplicate email (first seen at {seen_emails[key]})")
            else:
                seen_emails[key] = lid

        if reasons_skip:
            lead["skip_reasons"] = reasons_skip
            skipped.append(lead)
            logger.log(lid, "qualify", "skip", {"reasons": reasons_skip})
            continue

        # ── Soft warnings → review_needed ─────────────────────────────────
        if len(biz) < 3:
            reasons_review.append("very short business name")

        if not cat and svc:
            reasons_review.append("category missing (services present, proceeding)")

        info_score = sum([
            bool(biz), bool(cat), bool(svc),
            bool(lead.get("address")), bool(lead.get("phone")),
        ])
        if info_score < 3:
            reasons_review.append(f"sparse data (score {info_score}/5)")

        if reasons_review:
            lead["review_reasons"] = reasons_review
            review_needed.append(lead)
            logger.log(lid, "qualify", "review", {"reasons": reasons_review})
        else:
            qualified.append(lead)
            logger.log(lid, "qualify", "ok")

    return qualified, skipped, review_needed
