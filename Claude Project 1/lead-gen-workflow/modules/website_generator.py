from __future__ import annotations
"""
Generate a high-converting one-page website draft for each qualified lead.
Sections: Hero + Contact Form → Trust Badges → Services → Why Us → Gallery → Reviews → CTA
"""

import os
import json
import re
from openai import OpenAI
import config
from modules import logger

_client = None

def _get_client():
    global _client
    if _client is None:
        _client = OpenAI(api_key=config.OPENAI_API_KEY)
    return _client


def _build_prompt(lead: dict) -> str:
    biz   = lead.get("business_name", "")
    cat   = lead.get("category", "")
    svc   = lead.get("services", "")
    addr  = lead.get("address", "")
    phone = lead.get("phone", "")
    notes = lead.get("notes", "")

    return f"""You are writing high-converting website copy for a local business that has no website yet.

Business details:
- Name: {biz}
- Category: {cat or "not specified"}
- Services: {svc or "not specified"}
- Location: {addr or "not specified"}
- Phone: {phone or "not specified"}
- Notes: {notes or "none"}

Rules:
- Do NOT invent specific facts: no years in business, no customer counts, no awards, no certifications unless stated in the notes.
- Keep all copy punchy, benefit-driven, and human.
- If data is sparse, use safe broad category language.

Return ONLY this exact JSON structure, no markdown, no extra keys:

{{
  "hero_headline": "5-8 word bold benefit-driven headline",
  "hero_subheadline": "One compelling sentence about what makes them the right choice.",
  "form_heading": "Short heading above the contact form, e.g. 'Get a Free Quote Today'",
  "form_subtext": "One short reassuring line under the form heading",
  "trust_badges": [
    {{"icon": "🛡️", "label": "Licensed & Insured"}},
    {{"icon": "⭐", "label": "5-Star Rated"}},
    {{"icon": "💬", "label": "Free Estimates"}},
    {{"icon": "✅", "label": "Satisfaction Guaranteed"}},
    {{"icon": "🏠", "label": "Locally Owned"}}
  ],
  "services": [
    {{"icon": "🔧", "name": "Service Name", "description": "One sentence description.", "highlight": false}},
    {{"icon": "⚡", "name": "Service Name", "description": "One sentence description.", "highlight": true}},
    {{"icon": "🔩", "name": "Service Name", "description": "One sentence description.", "highlight": false}}
  ],
  "why_us_heading": "Short punchy heading for the Why Us section",
  "why_us": [
    {{"icon": "🏆", "title": "Short reason title", "description": "One sentence expanding on it."}},
    {{"icon": "⚡", "title": "Short reason title", "description": "One sentence expanding on it."}},
    {{"icon": "💯", "title": "Short reason title", "description": "One sentence expanding on it."}},
    {{"icon": "🤝", "title": "Short reason title", "description": "One sentence expanding on it."}}
  ],
  "gallery_heading": "Short gallery section heading",
  "gallery_subtext": "One line inviting them to see the work",
  "reviews": [
    {{"name": "First name L.", "location": "City, ST", "stars": 5, "text": "Short genuine-sounding 1-2 sentence review. No invented specifics."}},
    {{"name": "First name L.", "location": "City, ST", "stars": 5, "text": "Short genuine-sounding 1-2 sentence review. No invented specifics."}},
    {{"name": "First name L.", "location": "City, ST", "stars": 5, "text": "Short genuine-sounding 1-2 sentence review. No invented specifics."}}
  ],
  "final_cta_headline": "Urgent but friendly closing headline",
  "final_cta_subtext": "One line that removes hesitation and drives action",
  "cta_button": "Button label e.g. 'Get Your Free Quote'",
  "nav_cta": "Short nav button e.g. 'Call Now' or 'Get a Quote'"
}}

For services, generate between 3 and 6 items based on what the business offers. Mark one as highlight:true (the most popular/important service).
For trust_badges, keep the 5 shown but adapt labels to fit the business category.
For reviews, write short, believable, generic-positive reviews — no invented specifics like "saved me $500" or "arrived in 10 minutes".
"""


# ── Category color themes ──────────────────────────────────────────────────

def _theme(category: str) -> dict:
    cat = category.lower()
    if any(w in cat for w in ["auto", "car", "mechanic", "tire", "tow"]):
        return {"primary": "#c1121f", "dark": "#1a0a0a", "light": "#fff5f5", "accent": "#e63946"}
    if any(w in cat for w in ["flor", "garden", "plant", "landscape", "tree"]):
        return {"primary": "#2d6a4f", "dark": "#081c15", "light": "#f0fdf4", "accent": "#40916c"}
    if any(w in cat for w in ["gym", "fit", "sport", "train", "crossfit", "yoga"]):
        return {"primary": "#e85d04", "dark": "#0a0a0a", "light": "#fff7ed", "accent": "#f77f00"}
    if any(w in cat for w in ["plumb", "electric", "hvac", "heat", "cool", "construct", "roof", "contractor"]):
        return {"primary": "#1e3a5f", "dark": "#0a1628", "light": "#eff6ff", "accent": "#2563eb"}
    if any(w in cat for w in ["food", "restaurant", "cafe", "bakery", "pizza", "bar", "grill", "kitchen", "catering"]):
        return {"primary": "#9b2226", "dark": "#1a0a0a", "light": "#fff5f5", "accent": "#ae2012"}
    if any(w in cat for w in ["salon", "hair", "beauty", "spa", "nail", "barber", "skin"]):
        return {"primary": "#5e2d79", "dark": "#1a0a2e", "light": "#fdf4ff", "accent": "#9d4edd"}
    if any(w in cat for w in ["clean", "maid", "janitorial", "pressure", "window"]):
        return {"primary": "#0077b6", "dark": "#03045e", "light": "#eff9ff", "accent": "#00b4d8"}
    if any(w in cat for w in ["dental", "doctor", "medical", "clinic", "health", "therapy", "chiro"]):
        return {"primary": "#0077b6", "dark": "#03045e", "light": "#eff9ff", "accent": "#48cae4"}
    if any(w in cat for w in ["law", "legal", "attorney", "notary"]):
        return {"primary": "#1a1a2e", "dark": "#0d0d1a", "light": "#f8f8ff", "accent": "#4a4e69"}
    if any(w in cat for w in ["real estate", "realt", "propert", "mortgage"]):
        return {"primary": "#2b2d42", "dark": "#0a0a14", "light": "#f8f8ff", "accent": "#ef233c"}
    if any(w in cat for w in ["pet", "vet", "groom", "dog", "animal"]):
        return {"primary": "#e07a5f", "dark": "#1a0a00", "light": "#fff8f6", "accent": "#f2cc8f"}
    return {"primary": "#1a1a2e", "dark": "#0a0a14", "light": "#f8f9ff", "accent": "#4361ee"}


def _stars(n: int) -> str:
    return "★" * n + "☆" * (5 - n)


def _gallery_placeholders(primary: str, accent: str) -> str:
    items = [
        (primary, "Our Work"),
        (accent,  "Project"),
        (primary, "Results"),
        (accent,  "Before &amp; After"),
        (primary, "Our Team"),
        (accent,  "In Action"),
    ]
    html = ""
    for color, label in items:
        html += f"""
        <div class="gallery-item">
          <div class="gallery-placeholder" style="background:linear-gradient(135deg,{color}cc,{color}88)">
            <div class="gallery-overlay">
              <span class="gallery-icon">📷</span>
              <span class="gallery-label">{label}</span>
            </div>
          </div>
        </div>"""
    return html


def _render_html(lead: dict, copy: dict) -> str:
    biz      = lead.get("business_name", "Business")
    phone    = lead.get("phone", "")
    email    = lead.get("contact_email", "")
    addr     = lead.get("address", "")
    category = lead.get("category", "")
    initials = "".join(w[0] for w in biz.split()[:2]).upper() or "BZ"

    t = _theme(category)
    primary = t["primary"]
    dark    = t["dark"]
    light   = t["light"]
    accent  = t["accent"]

    # ── Trust badges ──
    badges_html = ""
    for badge in copy.get("trust_badges", []):
        badges_html += f"""
        <div class="badge">
          <span class="badge-icon">{badge.get('icon','✓')}</span>
          <span>{badge.get('label','')}</span>
        </div>"""

    # ── Services ──
    services_html = ""
    for i, svc in enumerate(copy.get("services", [])):
        highlight = svc.get("highlight", False)
        cls = "service-card featured" if highlight else "service-card"
        tag = '<span class="featured-tag">Most Popular</span>' if highlight else ""
        services_html += f"""
          <div class="{cls}" style="--i:{i}">
            {tag}
            <div class="svc-icon">{svc.get('icon','✦')}</div>
            <h3>{svc.get('name','')}</h3>
            <p>{svc.get('description','')}</p>
          </div>"""

    # ── Why Us ──
    why_html = ""
    for i, item in enumerate(copy.get("why_us", [])):
        why_html += f"""
          <div class="why-card" style="--i:{i}">
            <div class="why-icon">{item.get('icon','✦')}</div>
            <h3>{item.get('title','')}</h3>
            <p>{item.get('description','')}</p>
          </div>"""

    # ── Gallery ──
    gallery_html = _gallery_placeholders(primary, accent)

    # ── Reviews ──
    reviews_html = ""
    for review in copy.get("reviews", []):
        stars = _stars(review.get("stars", 5))
        reviews_html += f"""
          <div class="review-card">
            <div class="review-stars">{stars}</div>
            <p class="review-text">"{review.get('text','')}"</p>
            <div class="reviewer">
              <div class="reviewer-avatar">{review.get('name','?')[0].upper()}</div>
              <div>
                <div class="reviewer-name">{review.get('name','')}</div>
                <div class="reviewer-loc">{review.get('location','')}</div>
              </div>
            </div>
          </div>"""

    # ── Contact chips ──
    chips_html = ""
    if phone:
        chips_html += f'<a href="tel:{phone}" class="chip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.22 1.18 2 2 0 012.2 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.56-.56a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>{phone}</a>'
    if email:
        chips_html += f'<a href="mailto:{email}" class="chip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>{email}</a>'
    if addr:
        chips_html += f'<div class="chip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>{addr}</div>'

    nav_cta  = copy.get("nav_cta", "Get a Quote")
    cta_btn  = copy.get("cta_button", "Get Your Free Quote")

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>{biz}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet"/>
  <style>
    :root {{
      --primary: {primary};
      --accent:  {accent};
      --dark:    {dark};
      --light:   {light};
      --text:    #111827;
      --muted:   #6b7280;
      --border:  #e5e7eb;
      --white:   #ffffff;
      --radius:  14px;
      --shadow:  0 4px 24px rgba(0,0,0,.08);
      --shadow-lg: 0 12px 48px rgba(0,0,0,.14);
    }}

    *, *::before, *::after {{ box-sizing: border-box; margin: 0; padding: 0; }}
    html {{ scroll-behavior: smooth; font-size: 16px; }}
    body {{ font-family: 'Inter', system-ui, sans-serif; color: var(--text); background: var(--white); line-height: 1.6; -webkit-font-smoothing: antialiased; }}
    a {{ color: inherit; text-decoration: none; }}
    img {{ max-width: 100%; display: block; }}

    /* ─── UTILITIES ─── */
    .section-label {{
      display: inline-block;
      font-size: .7rem;
      font-weight: 700;
      letter-spacing: .12em;
      text-transform: uppercase;
      color: var(--primary);
      background: color-mix(in srgb, var(--primary) 10%, transparent);
      padding: 5px 14px;
      border-radius: 50px;
      margin-bottom: 14px;
    }}
    .section-title {{
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(1.9rem, 4vw, 2.8rem);
      font-weight: 900;
      line-height: 1.1;
      letter-spacing: -.02em;
      color: var(--text);
      margin-bottom: 16px;
    }}
    .section-title.light {{ color: var(--white); }}
    .section-sub {{ color: var(--muted); font-size: 1.05rem; max-width: 540px; }}
    .center {{ text-align: center; }}
    .center .section-sub {{ margin: 0 auto; }}

    .btn {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 15px 32px;
      border-radius: 50px;
      font-size: .97rem;
      font-weight: 700;
      cursor: pointer;
      border: none;
      transition: transform .18s, box-shadow .18s, opacity .18s;
    }}
    .btn:hover {{ transform: translateY(-2px); }}
    .btn-primary {{ background: var(--primary); color: #fff; box-shadow: 0 4px 18px color-mix(in srgb, var(--primary) 40%, transparent); }}
    .btn-primary:hover {{ box-shadow: 0 8px 28px color-mix(in srgb, var(--primary) 50%, transparent); }}
    .btn-white {{ background: #fff; color: var(--primary); box-shadow: var(--shadow); }}
    .btn-white:hover {{ box-shadow: var(--shadow-lg); }}
    .btn-outline {{ background: transparent; color: #fff; border: 2px solid rgba(255,255,255,.5); }}
    .btn-outline:hover {{ background: rgba(255,255,255,.1); border-color: #fff; }}

    /* ─── DRAFT BANNER ─── */
    .draft-banner {{
      background: #fef9c3;
      border-bottom: 1px solid #fde047;
      text-align: center;
      padding: 9px 16px;
      font-size: .78rem;
      font-weight: 700;
      color: #854d0e;
      letter-spacing: .03em;
    }}

    /* ─── NAV ─── */
    nav {{
      position: sticky; top: 0; z-index: 200;
      background: rgba(255,255,255,.92);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--border);
      height: 68px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 5%;
    }}
    .nav-logo {{ display: flex; align-items: center; gap: 11px; font-weight: 800; font-size: 1rem; color: var(--text); }}
    .nav-badge {{
      width: 40px; height: 40px; border-radius: 11px;
      background: var(--primary); color: #fff;
      font-size: .82rem; font-weight: 900;
      display: flex; align-items: center; justify-content: center;
    }}
    .nav-right {{ display: flex; align-items: center; gap: 10px; }}
    .nav-phone {{ font-size: .88rem; font-weight: 600; color: var(--muted); display: none; }}
    @media(min-width:640px) {{ .nav-phone {{ display: block; }} }}
    .nav-cta {{ background: var(--primary); color: #fff; padding: 10px 22px; border-radius: 50px; font-size: .85rem; font-weight: 700; transition: opacity .2s; }}
    .nav-cta:hover {{ opacity: .85; }}

    /* ─── HERO ─── */
    .hero {{
      min-height: 100vh;
      background: var(--dark);
      display: grid;
      grid-template-columns: 1fr 1fr;
      align-items: center;
      padding: 60px 5%;
      gap: 60px;
      position: relative;
      overflow: hidden;
    }}
    .hero::before {{
      content: '';
      position: absolute; inset: 0;
      background:
        radial-gradient(ellipse 70% 80% at -10% 50%, color-mix(in srgb, var(--primary) 30%, transparent) 0%, transparent 60%),
        radial-gradient(ellipse 50% 60% at 110% 20%, color-mix(in srgb, var(--accent) 20%, transparent) 0%, transparent 55%);
      pointer-events: none;
    }}
    .hero-dots {{
      position: absolute; inset: 0;
      background-image: radial-gradient(rgba(255,255,255,.07) 1px, transparent 1px);
      background-size: 32px 32px;
      pointer-events: none;
    }}

    .hero-left {{ position: relative; z-index: 2; }}
    .hero-eyebrow {{
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(255,255,255,.1);
      border: 1px solid rgba(255,255,255,.2);
      color: rgba(255,255,255,.9);
      padding: 6px 16px; border-radius: 50px;
      font-size: .75rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase;
      margin-bottom: 24px;
    }}
    .hero h1 {{
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(2.4rem, 5.5vw, 4.2rem);
      font-weight: 900;
      color: #fff;
      line-height: 1.07;
      letter-spacing: -.03em;
      margin-bottom: 20px;
    }}
    .hero h1 em {{ color: var(--accent); font-style: normal; }}
    .hero-sub {{ font-size: 1.1rem; color: rgba(255,255,255,.7); margin-bottom: 36px; max-width: 460px; }}
    .hero-trust {{
      display: flex; flex-wrap: wrap; gap: 10px;
      margin-top: 36px;
    }}
    .hero-trust-item {{
      display: flex; align-items: center; gap: 7px;
      font-size: .8rem; color: rgba(255,255,255,.65); font-weight: 500;
    }}
    .hero-trust-item::before {{ content: '✓'; color: var(--accent); font-weight: 900; }}

    /* ─── HERO FORM ─── */
    .hero-right {{ position: relative; z-index: 2; }}
    .form-card {{
      background: #fff;
      border-radius: 24px;
      padding: 40px 36px;
      box-shadow: 0 24px 80px rgba(0,0,0,.35);
    }}
    .form-card h3 {{
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.6rem;
      font-weight: 900;
      color: var(--text);
      margin-bottom: 6px;
    }}
    .form-card .form-sub {{ font-size: .88rem; color: var(--muted); margin-bottom: 28px; }}
    .form-row {{ display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }}
    .form-group {{ display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }}
    .form-group label {{ font-size: .8rem; font-weight: 600; color: var(--text); }}
    .form-group input,
    .form-group select,
    .form-group textarea {{
      width: 100%;
      padding: 12px 16px;
      border: 1.5px solid var(--border);
      border-radius: 10px;
      font-size: .93rem;
      font-family: inherit;
      color: var(--text);
      background: #fff;
      transition: border-color .2s, box-shadow .2s;
      outline: none;
    }}
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {{
      border-color: var(--primary);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 15%, transparent);
    }}
    .form-group textarea {{ resize: vertical; min-height: 90px; }}
    .form-submit {{
      width: 100%;
      padding: 16px;
      background: var(--primary);
      color: #fff;
      border: none;
      border-radius: 50px;
      font-size: 1rem;
      font-weight: 700;
      font-family: inherit;
      cursor: pointer;
      transition: opacity .2s, transform .18s;
      margin-top: 6px;
    }}
    .form-submit:hover {{ opacity: .9; transform: translateY(-1px); }}
    .form-note {{ text-align: center; font-size: .75rem; color: var(--muted); margin-top: 12px; }}

    /* ─── TRUST BADGES ─── */
    .trust-strip {{
      background: var(--light);
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      padding: 28px 5%;
    }}
    .badges-row {{
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
      gap: 12px 32px;
      max-width: 1100px;
      margin: 0 auto;
    }}
    .badge {{
      display: flex;
      align-items: center;
      gap: 9px;
      font-size: .9rem;
      font-weight: 700;
      color: var(--text);
    }}
    .badge-icon {{ font-size: 1.4rem; }}
    .badge-divider {{ width: 1px; height: 32px; background: var(--border); display: none; }}
    @media(min-width:640px) {{ .badge-divider {{ display: block; }} }}

    /* ─── SERVICES ─── */
    .services {{
      padding: 100px 5%;
      background: var(--white);
    }}
    .services-header {{ max-width: 600px; margin: 0 auto 60px; }}
    .services-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
      gap: 20px;
      max-width: 1100px;
      margin: 0 auto;
    }}
    .service-card {{
      background: var(--white);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      padding: 36px 30px;
      position: relative;
      transition: transform .22s, box-shadow .22s, border-color .22s;
      animation: fadeUp .5s ease both;
      animation-delay: calc(var(--i) * .07s);
    }}
    .service-card:hover {{
      transform: translateY(-6px);
      box-shadow: var(--shadow-lg);
      border-color: var(--primary);
    }}
    .service-card.featured {{
      background: var(--primary);
      border-color: var(--primary);
      color: #fff;
    }}
    .service-card.featured h3,
    .service-card.featured p {{ color: #fff; }}
    .service-card.featured p {{ opacity: .85; }}
    .featured-tag {{
      position: absolute;
      top: -12px; left: 24px;
      background: var(--accent);
      color: #fff;
      font-size: .68rem;
      font-weight: 800;
      letter-spacing: .08em;
      text-transform: uppercase;
      padding: 4px 12px;
      border-radius: 50px;
    }}
    .svc-icon {{ font-size: 2.2rem; margin-bottom: 18px; display: block; }}
    .service-card h3 {{ font-size: 1.08rem; font-weight: 700; margin-bottom: 10px; }}
    .service-card p  {{ font-size: .9rem; color: var(--muted); line-height: 1.65; }}

    /* ─── WHY US ─── */
    .why-us {{
      padding: 100px 5%;
      background: var(--dark);
      position: relative;
      overflow: hidden;
    }}
    .why-us::before {{
      content: '';
      position: absolute; inset: 0;
      background: radial-gradient(ellipse 80% 60% at 50% 100%, color-mix(in srgb, var(--primary) 20%, transparent) 0%, transparent 60%);
      pointer-events: none;
    }}
    .why-us-header {{ max-width: 580px; margin: 0 auto 60px; position: relative; z-index: 1; }}
    .why-us-header .section-label {{ background: rgba(255,255,255,.1); color: rgba(255,255,255,.85); }}
    .why-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 24px;
      max-width: 1100px;
      margin: 0 auto;
      position: relative;
      z-index: 1;
    }}
    .why-card {{
      background: rgba(255,255,255,.06);
      border: 1px solid rgba(255,255,255,.1);
      border-radius: var(--radius);
      padding: 36px 28px;
      backdrop-filter: blur(8px);
      transition: background .22s, transform .22s;
      animation: fadeUp .5s ease both;
      animation-delay: calc(var(--i) * .08s);
    }}
    .why-card:hover {{ background: rgba(255,255,255,.1); transform: translateY(-4px); }}
    .why-icon {{ font-size: 2.4rem; margin-bottom: 18px; display: block; }}
    .why-card h3 {{ font-size: 1.05rem; font-weight: 700; color: #fff; margin-bottom: 10px; }}
    .why-card p  {{ font-size: .9rem; color: rgba(255,255,255,.6); line-height: 1.65; }}

    /* ─── GALLERY ─── */
    .gallery {{
      padding: 100px 5%;
      background: var(--light);
    }}
    .gallery-header {{ max-width: 560px; margin: 0 auto 52px; }}
    .gallery-grid {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      grid-template-rows: repeat(2, 220px);
      gap: 14px;
      max-width: 1100px;
      margin: 0 auto;
    }}
    .gallery-item:first-child {{
      grid-column: 1 / 2;
      grid-row: 1 / 3;
    }}
    .gallery-item:first-child .gallery-placeholder {{ height: 100%; }}
    .gallery-placeholder {{
      width: 100%;
      height: 220px;
      border-radius: var(--radius);
      position: relative;
      overflow: hidden;
      cursor: pointer;
    }}
    .gallery-overlay {{
      position: absolute; inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: rgba(0,0,0,.25);
      transition: background .25s;
    }}
    .gallery-placeholder:hover .gallery-overlay {{ background: rgba(0,0,0,.5); }}
    .gallery-icon {{ font-size: 2.2rem; }}
    .gallery-label {{ font-size: .85rem; font-weight: 700; color: rgba(255,255,255,.9); letter-spacing: .05em; }}
    .gallery-note {{
      text-align: center;
      margin-top: 24px;
      font-size: .82rem;
      color: var(--muted);
      font-style: italic;
    }}

    /* ─── REVIEWS ─── */
    .reviews {{
      padding: 100px 5%;
      background: var(--white);
    }}
    .reviews-header {{ max-width: 560px; margin: 0 auto 52px; }}
    .reviews-grid {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      max-width: 1100px;
      margin: 0 auto;
    }}
    .review-card {{
      background: var(--white);
      border: 1.5px solid var(--border);
      border-radius: var(--radius);
      padding: 32px 28px;
      transition: box-shadow .22s;
    }}
    .review-card:hover {{ box-shadow: var(--shadow-lg); }}
    .review-stars {{ font-size: 1.1rem; color: #f59e0b; margin-bottom: 16px; letter-spacing: 2px; }}
    .review-text {{
      font-size: .97rem;
      color: var(--text);
      line-height: 1.7;
      font-style: italic;
      margin-bottom: 24px;
    }}
    .reviewer {{ display: flex; align-items: center; gap: 12px; }}
    .reviewer-avatar {{
      width: 42px; height: 42px; border-radius: 50%;
      background: var(--primary);
      color: #fff; font-size: .95rem; font-weight: 800;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }}
    .reviewer-name {{ font-size: .92rem; font-weight: 700; color: var(--text); }}
    .reviewer-loc  {{ font-size: .78rem; color: var(--muted); }}

    /* ─── FINAL CTA ─── */
    .final-cta {{
      padding: 110px 5%;
      background: var(--primary);
      text-align: center;
      position: relative;
      overflow: hidden;
    }}
    .final-cta::before {{
      content: '';
      position: absolute; inset: 0;
      background:
        radial-gradient(ellipse 60% 80% at 50% 110%, rgba(255,255,255,.12) 0%, transparent 60%),
        radial-gradient(ellipse 40% 40% at 10% 10%, rgba(255,255,255,.06) 0%, transparent 50%);
      pointer-events: none;
    }}
    .final-cta-inner {{ position: relative; z-index: 1; max-width: 680px; margin: 0 auto; }}
    .final-cta h2 {{
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(2.2rem, 5vw, 3.4rem);
      font-weight: 900;
      color: #fff;
      margin-bottom: 18px;
      line-height: 1.1;
    }}
    .final-cta p {{ color: rgba(255,255,255,.75); font-size: 1.1rem; margin-bottom: 40px; }}
    .cta-btns {{ display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }}
    .cta-contact {{ display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; margin-top: 40px; }}
    .chip {{
      display: inline-flex; align-items: center; gap: 9px;
      background: rgba(255,255,255,.15);
      border: 1px solid rgba(255,255,255,.25);
      color: #fff; padding: 12px 22px; border-radius: 50px;
      font-size: .88rem; font-weight: 600;
      transition: background .2s;
    }}
    .chip:hover {{ background: rgba(255,255,255,.25); }}
    .chip svg {{ width: 16px; height: 16px; stroke: #fff; flex-shrink: 0; }}

    /* ─── FOOTER ─── */
    footer {{
      background: #0a0a0a;
      color: #6b7280;
      text-align: center;
      padding: 28px 24px;
      font-size: .82rem;
    }}
    footer strong {{ color: #e5e7eb; }}

    /* ─── ANIMATIONS ─── */
    @keyframes fadeUp {{
      from {{ opacity: 0; transform: translateY(28px); }}
      to   {{ opacity: 1; transform: translateY(0); }}
    }}

    /* ─── RESPONSIVE ─── */
    @media (max-width: 900px) {{
      .hero {{ grid-template-columns: 1fr; min-height: unset; padding: 60px 5%; }}
      .hero h1 {{ font-size: 2.6rem; }}
      .gallery-grid {{ grid-template-columns: repeat(2, 1fr); grid-template-rows: auto; }}
      .gallery-item:first-child {{ grid-column: auto; grid-row: auto; }}
      .gallery-item:first-child .gallery-placeholder {{ height: 220px; }}
    }}
    @media (max-width: 540px) {{
      .form-row {{ grid-template-columns: 1fr; }}
      .gallery-grid {{ grid-template-columns: 1fr 1fr; }}
      .form-card {{ padding: 28px 20px; }}
    }}
  </style>
</head>
<body>

  <div class="draft-banner">⚡ WEBSITE DRAFT — Prepared exclusively for {biz} · Not yet published</div>

  <!-- ── NAV ── -->
  <nav>
    <div class="nav-logo">
      <div class="nav-badge">{initials}</div>
      {biz}
    </div>
    <div class="nav-right">
      {f'<span class="nav-phone">{phone}</span>' if phone else ''}
      <a href="#contact-form" class="nav-cta">{nav_cta}</a>
    </div>
  </nav>

  <!-- ── HERO + FORM ── -->
  <section class="hero" id="home">
    <div class="hero-dots"></div>

    <div class="hero-left">
      <div class="hero-eyebrow">✦ {category or "Local Business"}</div>
      <h1>{copy.get('hero_headline', biz)}</h1>
      <p class="hero-sub">{copy.get('hero_subheadline', '')}</p>
      <div>
        <a href="#contact-form" class="btn btn-primary">Get a Free Quote</a>
      </div>
      <div class="hero-trust">
        <div class="hero-trust-item">Licensed &amp; Insured</div>
        <div class="hero-trust-item">Free Estimates</div>
        <div class="hero-trust-item">Local &amp; Family-Owned</div>
      </div>
    </div>

    <div class="hero-right" id="contact-form">
      <div class="form-card">
        <h3>{copy.get('form_heading', 'Get a Free Quote Today')}</h3>
        <p class="form-sub">{copy.get('form_subtext', 'Fill out the form and we will get back to you within 24 hours.')}</p>
        <form onsubmit="return false;">
          <div class="form-row">
            <div class="form-group">
              <label>First Name</label>
              <input type="text" placeholder="John"/>
            </div>
            <div class="form-group">
              <label>Last Name</label>
              <input type="text" placeholder="Smith"/>
            </div>
          </div>
          <div class="form-group">
            <label>Phone Number</label>
            <input type="tel" placeholder="(555) 000-0000"/>
          </div>
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="you@email.com"/>
          </div>
          <div class="form-group">
            <label>What do you need help with?</label>
            <textarea placeholder="Tell us about your project or what service you need..."></textarea>
          </div>
          <button type="submit" class="form-submit">{copy.get('cta_button', 'Send My Request →')}</button>
          <p class="form-note">🔒 Your info is private. No spam, ever.</p>
        </form>
      </div>
    </div>
  </section>

  <!-- ── TRUST BADGES ── -->
  <div class="trust-strip">
    <div class="badges-row">
      {badges_html}
    </div>
  </div>

  <!-- ── SERVICES ── -->
  <section class="services" id="services">
    <div class="services-header center">
      <span class="section-label">What We Offer</span>
      <h2 class="section-title">Our Services</h2>
      <p class="section-sub">{copy.get('hero_subheadline', f'Everything {biz} offers to serve you better.')}</p>
    </div>
    <div class="services-grid">
      {services_html}
    </div>
  </section>

  <!-- ── WHY US ── -->
  <section class="why-us" id="why-us">
    <div class="why-us-header center">
      <span class="section-label">Why Choose Us</span>
      <h2 class="section-title light">{copy.get('why_us_heading', f'Why {biz}?')}</h2>
    </div>
    <div class="why-grid">
      {why_html}
    </div>
  </section>

  <!-- ── GALLERY ── -->
  <section class="gallery" id="gallery">
    <div class="gallery-header center">
      <span class="section-label">Our Work</span>
      <h2 class="section-title">{copy.get('gallery_heading', 'See the Results')}</h2>
      <p class="section-sub">{copy.get('gallery_subtext', 'A look at some of our recent projects.')}</p>
    </div>
    <div class="gallery-grid">
      {gallery_html}
    </div>
    <p class="gallery-note">📸 Photo gallery — real project photos to be added before publishing.</p>
  </section>

  <!-- ── REVIEWS ── -->
  <section class="reviews" id="reviews">
    <div class="reviews-header center">
      <span class="section-label">Customer Reviews</span>
      <h2 class="section-title">What Our Customers Say</h2>
      <p class="section-sub center">Real feedback from real customers in our community.</p>
    </div>
    <div class="reviews-grid">
      {reviews_html}
    </div>
  </section>

  <!-- ── FINAL CTA ── -->
  <section class="final-cta" id="contact">
    <div class="final-cta-inner">
      <h2>{copy.get('final_cta_headline', 'Ready to Get Started?')}</h2>
      <p>{copy.get('final_cta_subtext', copy.get('cta_subtext', 'Reach out today. We make it easy.'))}</p>
      <div class="cta-btns">
        <a href="#contact-form" class="btn btn-white">{cta_btn}</a>
        {f'<a href="tel:{phone}" class="btn btn-outline">Call {phone}</a>' if phone else ''}
      </div>
      <div class="cta-contact">
        {chips_html}
      </div>
    </div>
  </section>

  <!-- ── FOOTER ── -->
  <footer>
    <p>&copy; 2025 <strong>{biz}</strong>. All rights reserved.{f" &nbsp;·&nbsp; {addr}" if addr else ""}</p>
  </footer>

</body>
</html>"""


def generate(lead: dict) -> dict:
    lid = lead["lead_id"]

    try:
        prompt = _build_prompt(lead)
        response = _get_client().chat.completions.create(
            model=config.GPT_MODEL,
            max_tokens=1800,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = response.choices[0].message.content.strip()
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
    svcs = [
        {"icon": "✦", "name": s.strip(), "description": f"Professional {s.strip().lower()} you can count on.", "highlight": i == 0}
        for i, s in enumerate(svc.split(",")) if s.strip()
    ] or [{"icon": "✦", "name": cat.title(), "description": f"Quality {cat} for our community.", "highlight": True}]
    return {
        "hero_headline":      f"The {cat.title()} Experts in Your Area",
        "hero_subheadline":   f"{biz} delivers reliable, professional service with a personal touch.",
        "form_heading":       "Get a Free Quote Today",
        "form_subtext":       "We will get back to you within 24 hours.",
        "trust_badges":       [
            {"icon": "🛡️", "label": "Licensed & Insured"},
            {"icon": "⭐", "label": "5-Star Rated"},
            {"icon": "💬", "label": "Free Estimates"},
            {"icon": "✅", "label": "Satisfaction Guaranteed"},
            {"icon": "🏠", "label": "Locally Owned"},
        ],
        "services":           svcs[:5],
        "why_us_heading":     f"Why Families Trust {biz}",
        "why_us":             [
            {"icon": "🏆", "title": "Quality Work",       "description": "We take pride in getting every job done right the first time."},
            {"icon": "⚡", "title": "Fast & Reliable",    "description": "We show up on time and get the work done when we say we will."},
            {"icon": "💯", "title": "Fair Pricing",       "description": "Honest, transparent pricing with no hidden fees or surprises."},
            {"icon": "🤝", "title": "Local & Trusted",    "description": "We are part of this community and stand behind everything we do."},
        ],
        "gallery_heading":    "Our Recent Work",
        "gallery_subtext":    "Take a look at some of the projects we are proud of.",
        "reviews":            [
            {"name": "James T.", "location": "Local Customer", "stars": 5, "text": "Great experience from start to finish. Professional, on time, and the results were exactly what I needed."},
            {"name": "Maria S.", "location": "Local Customer", "stars": 5, "text": "Very happy with the service. They were easy to work with and did a great job."},
            {"name": "David R.", "location": "Local Customer", "stars": 5, "text": "Would definitely recommend. Fair pricing and quality work."},
        ],
        "final_cta_headline": "Ready to Get Started?",
        "final_cta_subtext":  "Contact us today for a free, no-obligation quote.",
        "cta_button":         "Get Your Free Quote",
        "nav_cta":            "Get a Quote",
    }
