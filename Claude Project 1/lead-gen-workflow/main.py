#!/usr/bin/env python3
"""
Lead-Generation Workflow Orchestrator
======================================
Steps:
  1. Load spreadsheet
  2. Normalize & validate fields
  3. Deduplicate leads
  4. Qualify each lead
  5. Generate website draft for each qualified lead
  6. Send personalized outreach email
  7. Monitor incoming replies
  8. Classify each reply
  9. Notify operator for HOT replies only
 10. Save summary logs and outcome data

Usage:
  python main.py --leads path/to/leads.xlsx
  python main.py --leads path/to/leads.xlsx --monitor-only
  python main.py --leads path/to/leads.xlsx --dry-run
"""

import argparse
import json
import os
import sys
from datetime import datetime, timezone

import config
from modules import lead_parser, lead_qualifier, website_generator, email_sender
from modules import reply_monitor, reply_classifier, notifier, logger


# ── Helpers ────────────────────────────────────────────────────────────────

def print_header(text: str):
    print(f"\n{'─'*60}")
    print(f"  {text}")
    print(f"{'─'*60}")


def print_summary(report: dict):
    print_header("WORKFLOW SUMMARY")
    print(f"  Total leads processed   : {report['total_leads']}")
    print(f"  Qualified leads         : {report['qualified']}")
    print(f"  Skipped leads           : {report['skipped']}")
    print(f"  Review-needed leads     : {report['review_needed']}")
    print(f"  Websites generated      : {report['websites_generated']}")
    print(f"  Outreach emails sent    : {report['emails_sent']}")
    print()
    print(f"  Reply classifications:")
    for cls, count in sorted(report["reply_classifications"].items()):
        print(f"    {cls:<18}: {count}")
    print()
    print(f"  HOT leads escalated     : {report['hot_escalated']}")
    print()

    if report["blockers"]:
        print("  BLOCKERS:")
        for b in report["blockers"]:
            print(f"    ⚠  {b}")
        print()

    if report["optimizations"]:
        print("  RECOMMENDED OPTIMIZATIONS:")
        for o in report["optimizations"]:
            print(f"    →  {o}")
        print()


def save_report(report: dict):
    os.makedirs(config.REPORTS_DIR, exist_ok=True)
    ts   = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    path = os.path.join(config.REPORTS_DIR, f"report_{ts}.json")
    with open(path, "w") as f:
        json.dump(report, f, indent=2)
    print(f"\n  Report saved → {path}")
    return path


# ── Main phases ────────────────────────────────────────────────────────────

def run_outreach(leads_path: str, dry_run: bool, report: dict):
    """Phases 1–6: parse, qualify, generate websites, send emails."""

    print_header("PHASE 1-2 — Loading & normalising leads")
    leads = lead_parser.load(leads_path)
    print(f"  Loaded {len(leads)} leads from {os.path.basename(leads_path)}")
    report["total_leads"] = len(leads)

    print_header("PHASE 3-4 — Qualifying leads")
    qualified, skipped, review_needed = lead_qualifier.qualify(leads)
    report["qualified"]    = len(qualified)
    report["skipped"]      = len(skipped)
    report["review_needed"] = len(review_needed)

    print(f"  Qualified    : {len(qualified)}")
    print(f"  Skipped      : {len(skipped)}")
    print(f"  Review needed: {len(review_needed)}")

    if skipped:
        print("\n  Skipped leads:")
        for l in skipped:
            print(f"    - {l['business_name'] or '(no name)'} | {', '.join(l.get('skip_reasons', []))}")

    if review_needed:
        print("\n  Review-needed leads (will still process):")
        for l in review_needed:
            print(f"    - {l['business_name']} | {', '.join(l.get('review_reasons', []))}")

    # Process both qualified and review_needed
    to_process = qualified + review_needed

    print_header("PHASE 5 — Generating website drafts")
    website_map = {}  # lead_id → {html_path, preview_url}

    for lead in to_process:
        lid = lead["lead_id"]
        print(f"  Generating: {lead['business_name']}")
        result = website_generator.generate(lead)
        website_map[lid] = result
        report["websites_generated"] += 1

    print_header("PHASE 6 — Sending outreach emails")

    if dry_run:
        print("  DRY RUN — no emails will be sent.")
        for lead in to_process:
            lid = lead["lead_id"]
            preview = website_map[lid]["preview_url"]
            print(f"  [DRY RUN] Would send to: {lead['contact_email']} for {lead['business_name']}")
            print(f"            Preview: {preview}")
    else:
        for lead in to_process:
            lid     = lead["lead_id"]
            preview = website_map[lid]["preview_url"]
            sent    = email_sender.send(lead, preview)
            if sent:
                report["emails_sent"] += 1


def run_monitoring(leads_path: str, report: dict):
    """Phases 7–9: monitor replies, classify, notify."""

    # Rebuild a lookup of all leads by lead_id
    leads     = lead_parser.load(leads_path)
    leads_map = {l["lead_id"]: l for l in leads}

    print_header("PHASE 7 — Fetching new replies")
    new_replies = reply_monitor.fetch_new_replies()
    print(f"  Found {len(new_replies)} new replies")

    print_header("PHASE 8 — Classifying replies")
    for reply in new_replies:
        lid         = reply.get("lead_id", "unknown")
        sent_record = email_sender.load_sent_record(lid) or {}
        reply       = reply_classifier.classify(reply, sent_record)
        reply_monitor.save_reply(reply)

        cls = reply.get("classification", "UNKNOWN")
        report["reply_classifications"][cls] = report["reply_classifications"].get(cls, 0) + 1

    # Also load all previously classified replies for escalation check
    all_replies = reply_monitor.load_all_replies()

    print_header("PHASE 9 — Escalating HOT leads")
    for reply in all_replies:
        if reply.get("classification") != "HOT":
            continue
        if notifier.already_notified(reply.get("reply_key", "")):
            continue

        lid  = reply.get("lead_id", "")
        lead = leads_map.get(lid)
        if not lead:
            continue

        sent_record = email_sender.load_sent_record(lid) or {}
        success     = notifier.notify_hot(lead, reply, sent_record)
        if success:
            report["hot_escalated"] += 1
            print(f"  🔥 HOT LEAD notified: {lead.get('business_name')} → {config.NOTIFY_EMAIL}")


def build_recommendations(report: dict) -> list[str]:
    opts = []
    if report["skipped"] > report["qualified"]:
        opts.append("More than half your leads were skipped — improve data quality in the spreadsheet.")
    if report["review_needed"] > 0:
        opts.append(f"{report['review_needed']} leads need human review — check output/logs/actions.jsonl.")
    if not config.WEBSITE_BASE_URL:
        opts.append("Set WEBSITE_BASE_URL in .env to host previews and include real links in outreach emails.")
    if not config.DEMO_VIDEO_URL:
        opts.append("Add a DEMO_VIDEO_URL in .env (e.g. Loom) to increase reply rates.")
    neutral = report["reply_classifications"].get("NEUTRAL", 0)
    warm    = report["reply_classifications"].get("WARM", 0)
    if warm > 0:
        opts.append(f"{warm} WARM leads — consider a manual follow-up sequence for them.")
    if neutral > 0:
        opts.append(f"{neutral} NEUTRAL replies — test a different subject line or opening hook.")
    return opts


# ── Entry point ────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Lead-gen outreach workflow")
    parser.add_argument("--leads",        required=True, help="Path to leads spreadsheet (.xlsx or .csv)")
    parser.add_argument("--monitor-only", action="store_true", help="Skip outreach, only check replies")
    parser.add_argument("--dry-run",      action="store_true", help="Generate websites but do not send emails")
    args = parser.parse_args()

    if not os.path.exists(args.leads):
        print(f"Error: leads file not found: {args.leads}")
        sys.exit(1)

    # Config validation
    missing = config.validate()
    blockers = []
    if missing:
        blockers.append(f"Missing config: {', '.join(missing)}")
        print(f"\n⚠  Config warnings: {blockers[0]}")
        if "ANTHROPIC_API_KEY" in str(missing):
            print("   Website generation and reply classification require ANTHROPIC_API_KEY.")
            sys.exit(1)

    report = {
        "run_at":                datetime.now(timezone.utc).isoformat(),
        "leads_file":            args.leads,
        "total_leads":           0,
        "qualified":             0,
        "skipped":               0,
        "review_needed":         0,
        "websites_generated":    0,
        "emails_sent":           0,
        "reply_classifications": {},
        "hot_escalated":         0,
        "blockers":              blockers,
        "optimizations":         [],
    }

    print(f"\n{'='*60}")
    print(f"  LEAD-GEN WORKFLOW  —  {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    print(f"{'='*60}")

    if not args.monitor_only:
        run_outreach(args.leads, args.dry_run, report)

    run_monitoring(args.leads, report)

    report["optimizations"] = build_recommendations(report)
    print_summary(report)
    save_report(report)


if __name__ == "__main__":
    main()
