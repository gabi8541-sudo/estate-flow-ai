"""
Send notification emails to the operator for HOT leads only.
"""

import smtplib
import json
import os
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from datetime import datetime, timezone

import config
from modules import logger

_NOTIFIED_DB = os.path.join(config.LOGS_DIR, "notified.json")


def _load_notified() -> set:
    if os.path.exists(_NOTIFIED_DB):
        with open(_NOTIFIED_DB) as f:
            return set(json.load(f))
    return set()


def _save_notified(notified: set):
    os.makedirs(config.LOGS_DIR, exist_ok=True)
    with open(_NOTIFIED_DB, "w") as f:
        json.dump(list(notified), f)


def already_notified(reply_key: str) -> bool:
    return reply_key in _load_notified()


def _build_notification(lead: dict, reply: dict, sent_record: dict) -> tuple[str, str]:
    biz       = lead.get("business_name", "Unknown Business")
    contact   = lead.get("contact_name", "")
    email     = lead.get("contact_email", "")
    preview   = sent_record.get("preview_url", "N/A")
    signals   = ", ".join(reply.get("hot_signals", [])) or "See reply text"
    next_step = reply.get("recommended_next_step", "Review and respond personally.")

    subject = f"🔥 HOT LEAD: {biz} is interested"

    body = f"""HOT LEAD ALERT
{'='*60}

Business:       {biz}
Contact Name:   {contact or 'N/A'}
Contact Email:  {email}
Website Draft:  {preview}

CLASSIFICATION: HOT
Confidence:     {reply.get('classification_confidence', 'N/A')}
HOT Signals:    {signals}
Reasoning:      {reply.get('classification_reasoning', '')}

RECOMMENDED NEXT STEP:
{next_step}

{'='*60}
ORIGINAL OUTREACH EMAIL
{'='*60}
Subject: {sent_record.get('subject', '')}

{sent_record.get('body', '')}

{'='*60}
THEIR REPLY
{'='*60}
From:    {reply.get('from_name', '')} <{reply.get('from_email', '')}>
Subject: {reply.get('subject', '')}
Date:    {reply.get('date', '')}

{reply.get('body', '')}

{'='*60}
This notification was generated automatically by your lead-gen workflow.
"""
    return subject, body


def notify_hot(lead: dict, reply: dict, sent_record: dict) -> bool:
    """
    Send a HOT lead notification to NOTIFY_EMAIL.
    Returns True if sent, False otherwise.
    Skips if already notified for this reply.
    """
    lid       = lead["lead_id"]
    reply_key = reply.get("reply_key", lid)

    if already_notified(reply_key):
        logger.log(lid, "notify", "skip", {"reason": "already notified"})
        return False

    if not config.NOTIFY_EMAIL:
        logger.log(lid, "notify", "error", {"reason": "NOTIFY_EMAIL not configured"})
        return False

    subject, body = _build_notification(lead, reply, sent_record)

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"]    = f"Lead-Gen Bot <{config.SENDER_EMAIL}>"
    msg["To"]      = config.NOTIFY_EMAIL
    msg.attach(MIMEText(body, "plain"))

    try:
        with smtplib.SMTP(config.SMTP_HOST, config.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(config.SMTP_USER, config.SMTP_PASSWORD)
            server.sendmail(config.SENDER_EMAIL, config.NOTIFY_EMAIL, msg.as_string())

        notified = _load_notified()
        notified.add(reply_key)
        _save_notified(notified)
        logger.log(lid, "notify", "ok", {"to": config.NOTIFY_EMAIL, "biz": lead.get("business_name")})
        return True

    except Exception as e:
        logger.log(lid, "notify", "error", {"reason": str(e)})
        return False
