from __future__ import annotations
"""
Monitor the inbox via IMAP and match replies to sent outreach emails.
Returns a list of unprocessed reply dicts.
"""

import imaplib
import email
import email.header
import json
import os
import re
from datetime import datetime, timezone

import config
from modules import logger
from modules.email_sender import _load_sent

_REPLIES_DB = os.path.join(config.LOGS_DIR, "replies.json")


def _load_replies() -> dict:
    if os.path.exists(_REPLIES_DB):
        with open(_REPLIES_DB) as f:
            return json.load(f)
    return {}


def _save_replies(db: dict):
    os.makedirs(config.LOGS_DIR, exist_ok=True)
    with open(_REPLIES_DB, "w") as f:
        json.dump(db, f, indent=2)


def _decode_header(raw) -> str:
    parts = email.header.decode_header(raw or "")
    result = []
    for part, charset in parts:
        if isinstance(part, bytes):
            result.append(part.decode(charset or "utf-8", errors="replace"))
        else:
            result.append(str(part))
    return " ".join(result)


def _get_body(msg) -> str:
    def _safe_decode(payload, charset):
        if not payload:
            return ""
        for enc in [charset, "utf-8", "latin-1", "ascii"]:
            if not enc:
                continue
            try:
                return payload.decode(enc, errors="replace")
            except (LookupError, UnicodeDecodeError):
                continue
        return payload.decode("latin-1", errors="replace")

    if msg.is_multipart():
        for part in msg.walk():
            ct = part.get_content_type()
            cd = str(part.get("Content-Disposition", ""))
            if ct == "text/plain" and "attachment" not in cd:
                payload = part.get_payload(decode=True)
                charset = part.get_content_charset() or "utf-8"
                return _safe_decode(payload, charset)
    else:
        payload = msg.get_payload(decode=True)
        charset = msg.get_content_charset() or "utf-8"
        return _safe_decode(payload, charset)
    return ""


def _match_lead(from_email: str, subject: str, sent_db: dict) -> str | None:
    """Return lead_id that matches this reply, or None."""
    from_email = from_email.lower()
    subject_clean = re.sub(r"^(re:\s*)+", "", subject.strip().lower())

    for lead_id, record in sent_db.items():
        if record.get("to", "").lower() == from_email:
            return lead_id
        # Match on subject if sender domain overlaps
        orig_subject = re.sub(r"^(re:\s*)+", "", record.get("subject", "").lower())
        if orig_subject and orig_subject in subject_clean:
            return lead_id
    return None


def fetch_new_replies() -> list[dict]:
    """
    Connect to IMAP, scan INBOX for unseen emails, match to sent outreach.
    Returns list of new reply dicts.
    """
    sent_db   = _load_sent()
    reply_db  = _load_replies()
    new_replies = []

    if not config.IMAP_USER or not config.IMAP_PASSWORD:
        logger.log("system", "reply_monitor", "skip", {"reason": "IMAP credentials not configured"})
        return []

    try:
        mail = imaplib.IMAP4_SSL(config.IMAP_HOST, config.IMAP_PORT)
        mail.login(config.IMAP_USER, config.IMAP_PASSWORD)
        mail.select("INBOX")

        _, data = mail.search(None, "UNSEEN")
        msg_ids = data[0].split()

        for msg_id in msg_ids:
            _, msg_data = mail.fetch(msg_id, "(RFC822)")
            raw = msg_data[0][1]
            msg = email.message_from_bytes(raw)

            from_raw  = msg.get("From", "")
            subject   = _decode_header(msg.get("Subject", ""))
            body      = _get_body(msg)
            date_raw  = msg.get("Date", "")

            # Extract email address from From header
            from_match = re.search(r"<([^>]+)>", from_raw)
            from_email = from_match.group(1) if from_match else from_raw.strip()

            reply_key = f"{from_email}::{subject}"
            if reply_key in reply_db:
                continue  # Already processed

            lead_id = _match_lead(from_email, subject, sent_db)
            if not lead_id:
                continue  # Not a reply to our outreach

            reply = {
                "reply_key":    reply_key,
                "lead_id":      lead_id,
                "from_email":   from_email,
                "from_name":    re.sub(r"<[^>]+>", "", from_raw).strip().strip('"'),
                "subject":      subject,
                "body":         body.strip(),
                "date":         date_raw,
                "fetched_at":   datetime.now(timezone.utc).isoformat(),
                "classification": None,
            }
            new_replies.append(reply)
            logger.log(lead_id, "reply_received", "info", {"from": from_email, "subject": subject})

        mail.logout()

    except Exception as e:
        logger.log("system", "reply_monitor", "error", {"reason": str(e)})

    return new_replies


def save_reply(reply: dict):
    db = _load_replies()
    db[reply["reply_key"]] = reply
    _save_replies(db)


def load_all_replies() -> list[dict]:
    return list(_load_replies().values())
