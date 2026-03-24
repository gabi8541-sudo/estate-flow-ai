import os
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), ".env"), override=True)

# Anthropic
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")

# SMTP (outbound)
SMTP_HOST     = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT     = int(os.getenv("SMTP_PORT", 587))
SMTP_USER     = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")

# IMAP (inbound monitoring)
IMAP_HOST     = os.getenv("IMAP_HOST", "imap.gmail.com")
IMAP_PORT     = int(os.getenv("IMAP_PORT", 993))
IMAP_USER     = os.getenv("IMAP_USER", "")
IMAP_PASSWORD = os.getenv("IMAP_PASSWORD", "")

# Notification
NOTIFY_EMAIL = os.getenv("NOTIFY_EMAIL", "")

# Website hosting
WEBSITE_BASE_URL = os.getenv("WEBSITE_BASE_URL", "").rstrip("/")

# Sender identity
SENDER_NAME  = os.getenv("SENDER_NAME", "")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", SMTP_USER)

# Loom / demo video
DEMO_VIDEO_URL = os.getenv("DEMO_VIDEO_URL", "")

# Claude model
CLAUDE_MODEL = "claude-sonnet-4-6"

# Output paths
BASE_DIR        = os.path.dirname(__file__)
OUTPUT_DIR      = os.path.join(BASE_DIR, "output")
WEBSITES_DIR    = os.path.join(OUTPUT_DIR, "websites")
LOGS_DIR        = os.path.join(OUTPUT_DIR, "logs")
REPORTS_DIR     = os.path.join(OUTPUT_DIR, "reports")
TEMPLATES_DIR   = os.path.join(BASE_DIR, "templates")

def validate():
    """Return list of missing required config keys."""
    missing = []
    if not ANTHROPIC_API_KEY:
        missing.append("ANTHROPIC_API_KEY")
    if not SMTP_USER or not SMTP_PASSWORD:
        missing.append("SMTP_USER / SMTP_PASSWORD")
    if not NOTIFY_EMAIL:
        missing.append("NOTIFY_EMAIL")
    return missing
