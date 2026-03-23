"""
Generate a one-page HTML website draft for each qualified lead.
Uses Claude to write the copy, renders it into an HTML template.
"""

import os
import json
import re
import anthropic
import config
from modules import logger

_client = None

def _get_client():
    global _client
    if _client is None:
        _client = anthropic.Anthropic(api_key=config.ANTHROPIC_API_KEY)
    return _client


def _build_prompt(lead: dict) -> str:
    biz   = lead.get("business_name", "")
    cat   = lead.get("category", "")
    svc   = lead.get("services", "")
    addr  = lead.get("address", "")
    phone = lead.get("phone", "")
    notes = lead.get("notes", "")

    return f"""You are writing website copy for a small local business that currently has no website.

Business details:
- Name: {biz}
- Category: {cat or "not specified"}
- Services: {svc or "not specified"}
- Location: {addr or "not specified"}
- Phone: {phone or "not specified"}
- Notes: {notes or "none"}

Generate a one-page website draft with these exact sections. Return ONLY valid JSON, no markdown.

Rules:
- Use only the data provided. Do not invent testimonials, awards, years in business, customer counts, or certifications.
- If data is sparse, use safe, broad category language.
- Keep copy concise and professional.
- hero_headline: 6-10 words, benefit-focused.
- subheadline: 1 sentence, expands on the headline.
- about: 2-3 sentences about the business.
- services: array of up to 5 objects with "name" and "description" (1 sentence each).
- trust_statement: 1-2 sentences about reliability/quality without invented claims.
- cta_text: short action phrase for the contact button (e.g. "Get a Free Quote").
- cta_subtext: 1 sentence below the CTA button.

Return this exact JSON structure:
{{
  "hero_headline": "...",
  "subheadline": "...",
  "about": "...",
  "services": [
    {{"name": "...", "description": "..."}},
    ...
  ],
  "trust_statement": "...",
  "cta_text": "...",
  "cta_subtext": "..."
}}"""


def _render_html(lead: dict, copy: dict) -> str:
    biz   = lead.get("business_name", "Business")
    phone = lead.get("phone", "")
    email = lead.get("contact_email", "")
    addr  = lead.get("address", "")

    services_html = ""
    for svc in copy.get("services", []):
        services_html += f"""
        <div class="service-card">
          <h3>{svc.get('name', '')}</h3>
          <p>{svc.get('description', '')}</p>
        </div>"""

    contact_items = ""
    if phone:
        contact_items += f'<p><strong>Phone:</strong> <a href="tel:{phone}">{phone}</a></p>'
    if email:
        contact_items += f'<p><strong>Email:</strong> <a href="mailto:{email}">{email}</a></p>'
    if addr:
        contact_items += f'<p><strong>Location:</strong> {addr}</p>'

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{biz}</title>
  <style>
    *, *::before, *::after {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{ font-family: 'Segoe UI', system-ui, sans-serif; color: #1a1a2e; line-height: 1.6; }}
    a {{ color: inherit; text-decoration: none; }}

    /* Hero */
    .hero {{
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%);
      color: #fff;
      padding: 100px 24px 80px;
      text-align: center;
    }}
    .hero h1 {{ font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 800; margin-bottom: 20px; line-height: 1.2; }}
    .hero p  {{ font-size: 1.25rem; opacity: .85; max-width: 600px; margin: 0 auto; }}

    /* About */
    .about {{ background: #f8f9ff; padding: 72px 24px; text-align: center; }}
    .about h2 {{ font-size: 1.75rem; margin-bottom: 16px; color: #0f3460; }}
    .about p  {{ max-width: 680px; margin: 0 auto; font-size: 1.05rem; color: #444; }}

    /* Services */
    .services {{ padding: 72px 24px; background: #fff; }}
    .services h2 {{ text-align: center; font-size: 1.75rem; margin-bottom: 40px; color: #0f3460; }}
    .services-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 24px; max-width: 960px; margin: 0 auto; }}
    .service-card {{ background: #f8f9ff; border-radius: 12px; padding: 28px 24px; }}
    .service-card h3 {{ font-size: 1.1rem; margin-bottom: 10px; color: #0f3460; }}
    .service-card p  {{ font-size: .95rem; color: #555; }}

    /* Trust */
    .trust {{ background: #0f3460; color: #fff; padding: 60px 24px; text-align: center; }}
    .trust h2 {{ font-size: 1.5rem; margin-bottom: 16px; }}
    .trust p  {{ max-width: 640px; margin: 0 auto; opacity: .85; font-size: 1.05rem; }}

    /* CTA */
    .cta {{ padding: 80px 24px; text-align: center; background: #fff; }}
    .cta h2 {{ font-size: 2rem; margin-bottom: 24px; color: #0f3460; }}
    .cta-btn {{
      display: inline-block;
      background: #e94560;
      color: #fff;
      padding: 16px 40px;
      border-radius: 50px;
      font-size: 1.1rem;
      font-weight: 700;
      margin-bottom: 16px;
      cursor: pointer;
    }}
    .cta p {{ color: #666; font-size: .95rem; margin-top: 8px; }}
    .contact-details {{ margin-top: 32px; color: #444; font-size: .95rem; line-height: 2; }}
    .contact-details a {{ color: #0f3460; font-weight: 600; }}

    /* Footer */
    footer {{ background: #1a1a2e; color: #aaa; text-align: center; padding: 24px; font-size: .85rem; }}

    /* Draft banner */
    .draft-banner {{
      background: #fffbcc;
      border-bottom: 2px solid #f0c000;
      text-align: center;
      padding: 10px;
      font-size: .85rem;
      color: #7a6000;
      font-weight: 600;
    }}
  </style>
</head>
<body>

  <div class="draft-banner">⚠ WEBSITE DRAFT — For review purposes only. Not yet published.</div>

  <!-- Hero -->
  <section class="hero">
    <h1>{copy.get('hero_headline', biz)}</h1>
    <p>{copy.get('subheadline', '')}</p>
  </section>

  <!-- About -->
  <section class="about">
    <h2>About Us</h2>
    <p>{copy.get('about', '')}</p>
  </section>

  <!-- Services -->
  <section class="services">
    <h2>What We Offer</h2>
    <div class="services-grid">{services_html}
    </div>
  </section>

  <!-- Trust -->
  <section class="trust">
    <h2>Why Choose Us</h2>
    <p>{copy.get('trust_statement', '')}</p>
  </section>

  <!-- CTA -->
  <section class="cta">
    <h2>Ready to Get Started?</h2>
    <div class="cta-btn">{copy.get('cta_text', 'Contact Us Today')}</div>
    <p>{copy.get('cta_subtext', '')}</p>
    <div class="contact-details">
      {contact_items}
    </div>
  </section>

  <footer>
    <p>&copy; {biz}. All rights reserved.</p>
  </footer>

</body>
</html>"""


def generate(lead: dict) -> dict:
    """
    Generate website draft for one lead.
    Returns dict with keys: html_path, preview_url, copy
    """
    lid = lead["lead_id"]

    try:
        prompt = _build_prompt(lead)
        response = _get_client().messages.create(
            model=config.CLAUDE_MODEL,
            max_tokens=1200,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = response.content[0].text.strip()

        # Strip markdown code fences if present
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        copy = json.loads(raw)

    except json.JSONDecodeError as e:
        logger.log(lid, "website_generate", "error", {"reason": f"JSON parse failed: {e}"})
        copy = _fallback_copy(lead)
    except Exception as e:
        logger.log(lid, "website_generate", "error", {"reason": str(e)})
        copy = _fallback_copy(lead)

    html = _render_html(lead, copy)

    os.makedirs(config.WEBSITES_DIR, exist_ok=True)
    filename = f"{lid}.html"
    filepath = os.path.join(config.WEBSITES_DIR, filename)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(html)

    preview_url = (
        f"{config.WEBSITE_BASE_URL}/{filename}"
        if config.WEBSITE_BASE_URL
        else f"file://{os.path.abspath(filepath)}"
    )

    logger.log(lid, "website_generate", "ok", {"file": filename, "url": preview_url})
    return {"html_path": filepath, "preview_url": preview_url, "copy": copy}


def _fallback_copy(lead: dict) -> dict:
    biz = lead.get("business_name", "Our Business")
    cat = lead.get("category", "professional services")
    svc = lead.get("services", "")
    svcs = [{"name": s.strip(), "description": f"Professional {s.strip().lower()} tailored to your needs."}
            for s in svc.split(",") if s.strip()] or [{"name": cat.title(), "description": f"Quality {cat} for our community."}]
    return {
        "hero_headline": f"Professional {cat.title()} You Can Trust",
        "subheadline":   f"{biz} is here to serve you with quality and care.",
        "about":         f"{biz} is a local {cat} business committed to serving our community with quality work and reliable service.",
        "services":      svcs[:5],
        "trust_statement": "We take pride in delivering consistent, professional results for every client we serve.",
        "cta_text":      "Get in Touch",
        "cta_subtext":   "We'd love to hear from you. Reach out today.",
    }
