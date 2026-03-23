import json
import os
from datetime import datetime, timezone
import config

_LOG_FILE = os.path.join(config.LOGS_DIR, "actions.jsonl")


def _entry(lead_id: str, action: str, status: str, details: dict | None = None) -> dict:
    return {
        "ts":      datetime.now(timezone.utc).isoformat(),
        "lead_id": lead_id,
        "action":  action,
        "status":  status,
        "details": details or {},
    }


def log(lead_id: str, action: str, status: str, details: dict | None = None):
    entry = _entry(lead_id, action, status, details)
    os.makedirs(config.LOGS_DIR, exist_ok=True)
    with open(_LOG_FILE, "a") as f:
        f.write(json.dumps(entry) + "\n")
    _print(entry)


def _print(entry: dict):
    symbol = {"ok": "✓", "skip": "–", "error": "✗", "info": "·"}.get(entry["status"], "?")
    print(f"  {symbol} [{entry['lead_id']}] {entry['action']}: {entry['status']}", end="")
    if entry["details"]:
        brief = {k: v for k, v in entry["details"].items() if k in ("reason", "email", "classification")}
        if brief:
            print(f"  →  {brief}", end="")
    print()


def read_all() -> list[dict]:
    if not os.path.exists(_LOG_FILE):
        return []
    with open(_LOG_FILE) as f:
        return [json.loads(line) for line in f if line.strip()]
