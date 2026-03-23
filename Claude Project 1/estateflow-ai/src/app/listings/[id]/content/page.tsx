"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";

const listing = {
  address: "128 Oak Ridge Drive",
  city: "Miami, FL 33101",
  price: "$485,000",
  beds: 4, baths: 3, sqft: 2100,
  agent: "Alex Johnson",
  agency: "Premier Realty Group",
  phone: "(305) 555-0192",
};

const igCaption = `🏡 Just Listed! Welcome to 128 Oak Ridge Drive — your dream home in the heart of Miami.

✨ This stunning 4-bedroom, 3-bathroom beauty boasts 2,100 sqft of refined living space with a chef's kitchen, resort-style pool, and breathtaking Florida living at its finest.

🔑 Listed at $485,000

📐 4 Beds | 3 Baths | 2,100 sqft
📍 Miami, FL

Swipe through to see every corner of this incredible property. DMs are open for private showings!

👤 Alex Johnson | Premier Realty Group
📞 (305) 555-0192

#MiamiRealEstate #JustListed #DreamHome #LuxuryLiving #MiamiHomes #RealtorLife #HomesForSale #FloridaRealEstate #NewListing #PremierRealty`;

const fbCaption = `🏠 JUST LISTED — 128 Oak Ridge Drive, Miami FL | $485,000

We are thrilled to present this exceptional 4-bedroom, 3-bathroom home offering 2,100 square feet of beautifully designed living space in one of Miami's most sought-after neighborhoods.

This property features:
✅ Open-concept floor plan with natural light throughout
✅ Chef's kitchen with premium appliances
✅ Resort-style pool & outdoor entertaining area
✅ 2-car garage with EV charging
✅ Smart home technology throughout
✅ Walking distance to top-rated schools

💰 Asking Price: $485,000
📅 Open House: This Saturday 11AM–2PM

For more information or to schedule a private showing, contact:
👤 Alex Johnson | Premier Realty Group
📞 (305) 555-0192
🌐 www.premierrealty.com

© 2026 Alex Johnson · Premier Realty Group · All Rights Reserved`;

const ttCaption = `✨ POV: You just found your dream home in Miami 🏡

128 Oak Ridge Drive just hit the market and it's STUNNING 😍

💫 4 beds | 3 baths | 2,100 sqft | $485,000

Pool ✅ Chef's kitchen ✅ Smart home ✅

DM me for a private tour! 🔑

Alex Johnson | Premier Realty Group
📞 (305) 555-0192

#MiamiRealEstate #JustListed #RealEstateTikTok #HomeTour #DreamHome #Realtor #FloridaHomes #HouseHunting`;

const carouselSlides = [
  { title: "Just Listed", sub: "128 Oak Ridge Drive", detail: "Miami, FL 33101", emoji: "🏡", bg: "linear-gradient(135deg,#7c6fff,#5a52d5)" },
  { title: "4 Bedrooms", sub: "Spacious & Bright", detail: "King-size rooms with walk-in closets", emoji: "🛏", bg: "linear-gradient(135deg,#43e0c4,#2ab5a0)" },
  { title: "Chef's Kitchen", sub: "Gourmet Appliances", detail: "Quartz countertops & custom cabinetry", emoji: "👨‍🍳", bg: "linear-gradient(135deg,#f5a623,#e0881a)" },
  { title: "Resort Pool", sub: "Outdoor Paradise", detail: "Heated pool with sun deck & outdoor kitchen", emoji: "🏊", bg: "linear-gradient(135deg,#ff6584,#d94f6c)" },
  { title: "Smart Home", sub: "Tech Everywhere", detail: "Nest, Ring, automated lighting & locks", emoji: "🏠", bg: "linear-gradient(135deg,#6c63ff,#4a43cc)" },
  { title: "$485,000", sub: "Exceptional Value", detail: "Priced to sell — schedule your tour today", emoji: "💰", bg: "linear-gradient(135deg,#43e0c4,#7c6fff)" },
];

type Tab = "instagram" | "facebook" | "tiktok" | "carousel" | "pdf";

export default function ContentPage() {
  const [tab, setTab] = useState<Tab>("instagram");
  const [copied, setCopied] = useState<string | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const tabs: { key: Tab; icon: string; label: string }[] = [
    { key: "instagram", icon: "📸", label: "Instagram" },
    { key: "facebook", icon: "🔵", label: "Facebook" },
    { key: "tiktok", icon: "🎵", label: "TikTok" },
    { key: "carousel", icon: "🖼️", label: "Carousel" },
    { key: "pdf", icon: "📄", label: "PDF Flyer" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />

      <main style={{ flex: 1, overflow: "auto" }}>
        {/* Header */}
        <div style={{ padding: "24px 32px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link href="/dashboard" style={{ color: "var(--muted)", fontSize: 18, textDecoration: "none" }}>←</Link>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800 }}>Generated Content</h1>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>{listing.address} · {listing.price}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-ghost" style={{ padding: "9px 16px", fontSize: 13 }}>↺ Regenerate</button>
            <Link href="/publish" className="btn btn-primary" style={{ padding: "9px 18px", fontSize: 13 }}>🚀 Publish All</Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 0, height: "calc(100vh - 80px)" }}>
          {/* Tab sidebar */}
          <div style={{ borderRight: "1px solid var(--border)", padding: "20px 14px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", letterSpacing: 1.5, marginBottom: 8, padding: "0 4px" }}>CONTENT TYPES</div>
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setTab(t.key)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", marginBottom: 2, textAlign: "left", fontSize: 13, fontWeight: 600, transition: "all 0.15s",
                  background: tab === t.key ? "rgba(124,111,255,0.12)" : "transparent",
                  color: tab === t.key ? "#7c6fff" : "var(--muted)"
                }}>
                <span style={{ fontSize: 18 }}>{t.icon}</span>
                {t.label}
                {tab === t.key && <span style={{ marginLeft: "auto", fontSize: 10, color: "#7c6fff" }}>●</span>}
              </button>
            ))}

            <div style={{ marginTop: 20, padding: "14px", borderRadius: 12, background: "rgba(124,111,255,0.06)", border: "1px solid rgba(124,111,255,0.15)" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#9d94ff", marginBottom: 8 }}>LISTING SUMMARY</div>
              <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.7 }}>
                <div>{listing.address}</div>
                <div>{listing.city}</div>
                <div style={{ color: "#7c6fff", fontWeight: 700, marginTop: 4 }}>{listing.price}</div>
                <div style={{ marginTop: 4 }}>{listing.beds}bd · {listing.baths}ba · {listing.sqft.toLocaleString()} sqft</div>
              </div>
            </div>
          </div>

          {/* Content area */}
          <div style={{ padding: "24px 28px", overflowY: "auto" }}>

            {/* Instagram */}
            {tab === "instagram" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>📸 Instagram Post</h2>
                    <p style={{ fontSize: 13, color: "var(--muted)" }}>Optimized for engagement · 30 hashtags included</p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => copy(igCaption, "ig")} className="btn btn-secondary" style={{ padding: "8px 14px", fontSize: 12 }}>
                      {copied === "ig" ? "✓ Copied!" : "Copy Caption"}
                    </button>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  {/* Phone mockup */}
                  <div>
                    <div style={{ background: "#1a1a1a", borderRadius: 24, padding: 12, maxWidth: 280, border: "2px solid #333", margin: "0 auto" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#7c6fff,#5a52d5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "white" }}>AJ</div>
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700 }}>alex.johnson.realtor</div>
                          <div style={{ fontSize: 9, color: "var(--muted)" }}>Premier Realty Group</div>
                        </div>
                      </div>
                      <div style={{ height: 200, borderRadius: 10, background: "linear-gradient(135deg,rgba(124,111,255,0.3),rgba(67,224,196,0.2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, marginBottom: 10 }}>🏡</div>
                      <div style={{ fontSize: 11, color: "#e0e0e0", lineHeight: 1.6, maxHeight: 120, overflow: "hidden" }}>
                        🏡 Just Listed! Welcome to 128 Oak Ridge Drive — your dream home in the heart of Miami...
                        <span style={{ color: "#7c6fff" }}> more</span>
                      </div>
                      <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
                        {["♥", "💬", "✈️"].map(i => <span key={i} style={{ fontSize: 16 }}>{i}</span>)}
                      </div>
                    </div>
                  </div>

                  {/* Caption text */}
                  <div>
                    <div className="card2" style={{ padding: 16, height: "100%", minHeight: 340 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)" }}>CAPTION</span>
                        <span style={{ fontSize: 11, color: "var(--muted)" }}>{igCaption.length} chars</span>
                      </div>
                      <div style={{ fontSize: 12, color: "#c0c0d8", lineHeight: 1.8, whiteSpace: "pre-line", overflowY: "auto", maxHeight: 320 }}>
                        {igCaption}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Facebook */}
            {tab === "facebook" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🔵 Facebook Post</h2>
                    <p style={{ fontSize: 13, color: "var(--muted)" }}>Detailed copy for Facebook audience · Includes open house info</p>
                  </div>
                  <button onClick={() => copy(fbCaption, "fb")} className="btn btn-secondary" style={{ padding: "8px 14px", fontSize: 12 }}>
                    {copied === "fb" ? "✓ Copied!" : "Copy Post"}
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  {/* FB mockup */}
                  <div style={{ background: "#f0f2f5", borderRadius: 12, padding: 14, maxWidth: 320 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#1877f2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, color: "white" }}>AJ</div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#050505" }}>Alex Johnson - Realtor</div>
                        <div style={{ fontSize: 10, color: "#65676b" }}>Just now · 🌐</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: "#050505", lineHeight: 1.7, marginBottom: 10 }}>
                      🏠 JUST LISTED — 128 Oak Ridge Drive, Miami FL | $485,000
                      <br /><br />
                      We are thrilled to present this exceptional 4-bedroom, 3-bathroom home...
                    </div>
                    <div style={{ height: 130, borderRadius: 8, background: "linear-gradient(135deg,rgba(124,111,255,0.3),rgba(67,224,196,0.2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🏡</div>
                    <div style={{ display: "flex", gap: 12, marginTop: 10, paddingTop: 8, borderTop: "1px solid #dadde1" }}>
                      {["👍 Like","💬 Comment","↗ Share"].map(a => <span key={a} style={{ fontSize: 11, color: "#65676b", fontWeight: 600 }}>{a}</span>)}
                    </div>
                  </div>

                  <div className="card2" style={{ padding: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 10 }}>POST TEXT</div>
                    <div style={{ fontSize: 12, color: "#c0c0d8", lineHeight: 1.85, whiteSpace: "pre-line", maxHeight: 340, overflowY: "auto" }}>
                      {fbCaption}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TikTok */}
            {tab === "tiktok" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🎵 TikTok Caption</h2>
                    <p style={{ fontSize: 13, color: "var(--muted)" }}>Short, punchy, trending style · Pair with your property video</p>
                  </div>
                  <button onClick={() => copy(ttCaption, "tt")} className="btn btn-secondary" style={{ padding: "8px 14px", fontSize: 12 }}>
                    {copied === "tt" ? "✓ Copied!" : "Copy Caption"}
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 20 }}>
                  {/* TT mockup */}
                  <div style={{ background: "#010101", borderRadius: 20, padding: 10, border: "2px solid #333", maxWidth: 200 }}>
                    <div style={{ height: 280, borderRadius: 12, background: "linear-gradient(180deg,rgba(124,111,255,0.3) 0%,rgba(8,8,15,0.8) 100%)", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 10, position: "relative" }}>
                      <div style={{ position: "absolute", top: 12, right: 10, display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
                        {["♥","💬","🔖","↗"].map(i => <span key={i} style={{ fontSize: 20 }}>{i}</span>)}
                      </div>
                      <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 40 }}>🏡</div>
                      <div style={{ fontSize: 9, color: "white", lineHeight: 1.5 }}>
                        <strong>@alex.realtor</strong><br />
                        ✨ POV: You just found your dream home in Miami 🏡
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
                        <span style={{ fontSize: 12 }}>♪</span>
                        <span style={{ fontSize: 9, color: "#e0e0e0" }}>Trending Sound — Real Estate</span>
                      </div>
                    </div>
                  </div>

                  <div className="card2" style={{ padding: 16 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 10 }}>CAPTION & HASHTAGS</div>
                    <div style={{ fontSize: 13, color: "#c0c0d8", lineHeight: 1.85, whiteSpace: "pre-line", marginBottom: 16 }}>{ttCaption}</div>
                    <div className="card2" style={{ padding: 12, background: "rgba(124,111,255,0.06)" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#9d94ff", marginBottom: 6 }}>💡 TIP</div>
                      <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.6 }}>
                        Post between 6-9PM for maximum reach. Use your property video (generated in Video Creator) with this caption for best results.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Carousel */}
            {tab === "carousel" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🖼️ Instagram Carousel</h2>
                    <p style={{ fontSize: 13, color: "var(--muted)" }}>{carouselSlides.length} slides · Swipe-worthy design · Branded</p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-ghost" style={{ padding: "8px 14px", fontSize: 12 }}>↓ Download All Slides</button>
                  </div>
                </div>

                {/* Slide preview */}
                <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
                  <div style={{ flex: "0 0 280px" }}>
                    <div style={{ borderRadius: 20, overflow: "hidden", border: "2px solid #333", background: "#000" }}>
                      <div style={{ height: 300, background: carouselSlides[slideIdx].bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", position: "relative" }}>
                        <div style={{ fontSize: 60, marginBottom: 16 }}>{carouselSlides[slideIdx].emoji}</div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "white", marginBottom: 6 }}>{carouselSlides[slideIdx].title}</div>
                        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.8)", marginBottom: 4 }}>{carouselSlides[slideIdx].sub}</div>
                        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{carouselSlides[slideIdx].detail}</div>
                        <div style={{ position: "absolute", bottom: 10, right: 10, fontSize: 9, color: "rgba(255,255,255,0.5)" }}>© 2026 Alex Johnson</div>
                      </div>
                      <div style={{ background: "#1a1a1a", padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ fontSize: 10, color: "#888" }}>Slide {slideIdx + 1} of {carouselSlides.length}</div>
                        <div style={{ display: "flex", gap: 4 }}>
                          {carouselSlides.map((_,i) => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: i === slideIdx ? "white" : "#555" }} />)}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 12 }}>
                      <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => setSlideIdx(i => Math.max(0, i-1))}>←</button>
                      <button className="btn btn-ghost" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => setSlideIdx(i => Math.min(carouselSlides.length-1, i+1))}>→</button>
                    </div>
                  </div>

                  {/* All slides grid */}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 12 }}>ALL SLIDES</div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
                      {carouselSlides.map((s, i) => (
                        <div key={i} onClick={() => setSlideIdx(i)} style={{ borderRadius: 10, overflow: "hidden", cursor: "pointer", border: `2px solid ${i === slideIdx ? "#7c6fff" : "var(--border)"}`, transition: "all 0.15s" }}>
                          <div style={{ height: 80, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{s.emoji}</div>
                          <div style={{ padding: "6px 8px", background: "var(--card2)" }}>
                            <div style={{ fontSize: 10, fontWeight: 700 }}>{s.title}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* PDF */}
            {tab === "pdf" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>📄 PDF Flyer</h2>
                    <p style={{ fontSize: 13, color: "var(--muted)" }}>Print-ready · Email-ready · Fully branded</p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-ghost" style={{ padding: "9px 14px", fontSize: 12 }}>✉️ Email to Client</button>
                    <button className="btn btn-primary" style={{ padding: "9px 16px", fontSize: 12 }}>↓ Download PDF</button>
                  </div>
                </div>

                {/* PDF preview */}
                <div style={{ maxWidth: 480, margin: "0 auto" }}>
                  <div style={{ background: "white", borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.5)", color: "#111" }}>
                    {/* Header banner */}
                    <div style={{ background: "linear-gradient(135deg,#7c6fff,#5a52d5)", padding: "28px 28px 20px", color: "white", textAlign: "center" }}>
                      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, marginBottom: 8, opacity: 0.8 }}>JUST LISTED</div>
                      <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4, lineHeight: 1.2 }}>128 Oak Ridge Drive</div>
                      <div style={{ fontSize: 14, opacity: 0.9 }}>Miami, FL 33101</div>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 12 }}>$485,000</div>
                    </div>

                    {/* Photo area */}
                    <div style={{ height: 180, background: "linear-gradient(135deg,rgba(124,111,255,0.15),rgba(67,224,196,0.1))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>🏡</div>

                    {/* Details */}
                    <div style={{ padding: "20px 24px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20, textAlign: "center" }}>
                        {[["4", "Beds"],["3", "Baths"],["2,100", "Sq Ft"],["2", "Garage"]].map(([val, label]) => (
                          <div key={label} style={{ background: "#f5f5ff", borderRadius: 10, padding: "12px 8px" }}>
                            <div style={{ fontSize: 18, fontWeight: 800, color: "#7c6fff" }}>{val}</div>
                            <div style={{ fontSize: 10, color: "#666", marginTop: 2 }}>{label}</div>
                          </div>
                        ))}
                      </div>

                      <div style={{ marginBottom: 16 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#333", marginBottom: 6 }}>ABOUT THIS HOME</div>
                        <div style={{ fontSize: 12, color: "#555", lineHeight: 1.75 }}>
                          Welcome to this stunning 4-bedroom, 3-bathroom home in Miami&apos;s most coveted neighborhood. Featuring an open-concept floor plan, chef&apos;s kitchen with premium appliances, resort-style pool, and cutting-edge smart home technology.
                        </div>
                      </div>

                      <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#333", marginBottom: 8 }}>FEATURES</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {["Heated Pool","Chef's Kitchen","Smart Home","2-Car Garage","Hardwood Floors","Master Suite"].map(f => (
                            <span key={f} style={{ background: "#f5f5ff", color: "#7c6fff", fontSize: 10, fontWeight: 600, padding: "4px 10px", borderRadius: 20 }}>✓ {f}</span>
                          ))}
                        </div>
                      </div>

                      {/* Agent footer */}
                      <div style={{ borderTop: "2px solid #f0f0f5", paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 800, color: "#111" }}>Alex Johnson</div>
                          <div style={{ fontSize: 11, color: "#666", marginTop: 1 }}>Premier Realty Group</div>
                          <div style={{ fontSize: 11, color: "#7c6fff", marginTop: 3 }}>(305) 555-0192</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#7c6fff,#5a52d5)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: 16, fontWeight: 700, marginLeft: "auto" }}>AJ</div>
                        </div>
                      </div>
                      <div style={{ textAlign: "center", fontSize: 9, color: "#aaa", marginTop: 12 }}>
                        © 2026 Alex Johnson · Premier Realty Group · All Rights Reserved
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
