"""
Send personalized outreach emails via SMTP.
Tracks sent emails in a local JSON file to avoid re-sending.
"""

import os
import json
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from datetime import datetime, timezone

import config
from modules import logger

_SENT_DB = os.path.join(config.LOGS_DIR, "sent_emails.json")


def _load_sent() -> dict:
    if os.path.exists(_SENT_DB):
        with open(_SENT_DB) as f:
            return json.load(f)
    return {}


def _save_sent(db: dict):
    os.makedirs(config.LOGS_DIR, exist_ok=True)
    with open(_SENT_DB, "w") as f:
        json.dump(db, f, indent=2)


def already_sent(lead_id: str) -> bool:
    return lead_id in _load_sent()


def _build_subject(lead: dict) -> str:
    biz = lead.get("business_name", "your business")
    return f"I built a website concept for {biz}"


def _build_body(lead: dict, preview_url: str) -> str:
    biz          = lead.get("business_name", "your business")
    contact_name = lead.get("contact_name", "").strip()
    greeting     = f"Hi {contact_name}," if contact_name else "Hi,"
    category     = lead.get("category", "your industry")
    demo_line    = ""
    if config.DEMO_VIDEO_URL:
        demo_line = f"\nYou can also watch a quick walkthrough here: {config.DEMO_VIDEO_URL}\n"

    return f"""{greeting}

I was doing some research on local {category} businesses and noticed {biz} doesn't have a website yet.

So I went ahead and put together a quick first-page concept to show you what it could look like — no charge, just wanted to give you something concrete to react to.

You can preview it here: {preview_url}
{demo_line}
Quick question: does this feel like the right direction for {biz}, or would you want something different?

Happy to refine it or jump on a quick call if you'd like.

Best,
{config.SENDER_NAME}
{config.SENDER_EMAIL}"""


def send(lead: dict, preview_url: str) -> bool:
    """
    Send outreach email for one lead.
    Returns True if sent successfully, False otherwise.
    Skips if already sent.
    """
    lid   = lead["lead_id"]
    email = lead.get("contact_email", "").strip()

    if not email:
        logger.log(lid, "email_send", "skip", {"reason": "no contact email"})
        return False

    if already_sent(lid):
        logger.log(lid, "email_send", "skip", {"reason": "already sent"})
        return False

    subject = _build_subject(lead)
    body    = _build_body(lead, preview_url)

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"]    = f"{config.SENDER_NAME} <{config.SENDER_EMAIL}>"
    msg["To"]      = email
    msg["Reply-To"] = config.SENDER_EMAIL
    msg.attach(MIMEText(body, "plain"))

    try:
        with smtplib.SMTP(config.SMTP_HOST, config.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(config.SMTP_USER, config.SMTP_PASSWORD)
            server.sendmail(config.SENDER_EMAIL, email, msg.as_string())

        sent_db = _load_sent()
        sent_db[lid] = {
            "to":         email,
            "subject":    subject,
            "body":       body,
            "preview_url": preview_url,
            "sent_at":    datetime.now(timezone.utc).isoformat(),
        }
        _save_sent(sent_db)
        logger.log(lid, "email_send", "ok", {"email": email, "subject": subject})
        return True

    except Exception as e:
        logger.log(lid, "email_send", "error", {"reason": str(e), "email": email})
        return False


def load_sent_record(lead_id: str) -> dict | None:
    return _load_sent().get(lead_id)
