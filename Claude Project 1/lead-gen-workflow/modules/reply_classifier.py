from __future__ import annotations
"""
Classify incoming replies using Claude.
Classifications: HOT | WARM | NEUTRAL | NOT_INTERESTED | BOUNCE | AUTO_REPLY | INVALID
"""

import re
import json
from openai import OpenAI
import config
from modules import logger

_client = None

CLASSIFICATIONS = ["HOT", "WARM", "NEUTRAL", "NOT_INTERESTED", "BOUNCE", "AUTO_REPLY", "INVALID"]


def _get_client():
    global _client
    if _client is None:
        _client = OpenAI(api_key=config.OPENAI_API_KEY)
    return _client


def _build_prompt(reply: dict, original_email: dict) -> str:
    return f"""You are classifying a reply to a cold outreach email about a website offer for a local business.

ORIGINAL OUTREACH EMAIL:
Subject: {original_email.get('subject', '')}
Body:
{original_email.get('body', '')}

REPLY RECEIVED:
From: {reply.get('from_name', '')} <{reply.get('from_email', '')}>
Subject: {reply.get('subject', '')}
Body:
{reply.get('body', '')}

Classify this reply into exactly ONE of these categories:

HOT — Strong buying intent. Signals: they like the site, want to move forward, ask about pricing, ask for next steps, ask for a call, request edits with clear purchase intent.
WARM — Interested but not yet committed. Asking general questions, want to think about it, positive but vague.
NEUTRAL — No clear signal either way. Just acknowledging, asking unrelated questions.
NOT_INTERESTED — Clearly not interested. Explicit decline, asking to be removed, hostile.
BOUNCE — Email delivery failure / bounce message.
AUTO_REPLY — Automated out-of-office or vacation reply with no real engagement.
INVALID — Spam, unrelated message, or cannot be meaningfully interpreted.

Return ONLY valid JSON, no markdown:
{{
  "classification": "HOT",
  "confidence": "high",
  "reasoning": "Brief explanation of why this classification was chosen.",
  "hot_signals": ["signal 1", "signal 2"],
  "recommended_next_step": "Concrete next action to take with this lead."
}}

Only include "hot_signals" if classification is HOT, otherwise set it to [].
"""


def classify(reply: dict, sent_record: dict | None) -> dict:
    """
    Classify one reply. Returns updated reply dict with classification fields.
    """
    lid = reply.get("lead_id", "unknown")

    # Fast-path rule-based checks before calling Claude
    body_lower = reply.get("body", "").lower()
    subject_lower = reply.get("subject", "").lower()

    bounce_signals = ["mailer-daemon", "delivery status notification", "undeliverable",
                      "failed delivery", "mail delivery failed", "returned mail"]
    auto_signals   = ["out of office", "out-of-office", "automatic reply", "auto-reply",
                      "i am away", "i'm away", "i will be out", "vacation reply"]

    combined = f"{subject_lower} {body_lower}"

    if any(s in combined for s in bounce_signals):
        result = {"classification": "BOUNCE", "confidence": "high",
                  "reasoning": "Delivery failure signals detected.", "hot_signals": [],
                  "recommended_next_step": "Mark lead as undeliverable. Try alternate contact if available."}
        _apply(reply, result)
        logger.log(lid, "reply_classify", "ok", {"classification": "BOUNCE"})
        return reply

    if any(s in combined for s in auto_signals):
        result = {"classification": "AUTO_REPLY", "confidence": "high",
                  "reasoning": "Auto-reply/out-of-office signals detected.", "hot_signals": [],
                  "recommended_next_step": "Re-attempt follow-up after the stated return date if visible."}
        _apply(reply, result)
        logger.log(lid, "reply_classify", "ok", {"classification": "AUTO_REPLY"})
        return reply

    if not reply.get("body", "").strip():
        result = {"classification": "INVALID", "confidence": "high",
                  "reasoning": "Empty reply body.", "hot_signals": [],
                  "recommended_next_step": "Ignore."}
        _apply(reply, result)
        logger.log(lid, "reply_classify", "ok", {"classification": "INVALID"})
        return reply

    # OpenAI classification
    try:
        prompt = _build_prompt(reply, sent_record or {})
        response = _get_client().chat.completions.create(
            model=config.GPT_MODEL,
            max_tokens=400,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)
        result = json.loads(raw)

        if result.get("classification") not in CLASSIFICATIONS:
            result["classification"] = "NEUTRAL"

    except Exception as e:
        logger.log(lid, "reply_classify", "error", {"reason": str(e)})
        result = {"classification": "NEUTRAL", "confidence": "low",
                  "reasoning": f"Classification failed: {e}", "hot_signals": [],
                  "recommended_next_step": "Review manually."}

    _apply(reply, result)
    logger.log(lid, "reply_classify", "ok", {"classification": result["classification"]})
    return reply


def _apply(reply: dict, result: dict):
    reply["classification"]       = result.get("classification", "NEUTRAL")
    reply["classification_confidence"] = result.get("confidence", "low")
    reply["classification_reasoning"]  = result.get("reasoning", "")
    reply["hot_signals"]               = result.get("hot_signals", [])
    reply["recommended_next_step"]     = result.get("recommended_next_step", "")
