"use client";
import Link from "next/link";
import { useState, useEffect } from "react";

const features = [
  { icon: "📸", title: "Smart Listing Upload", desc: "Upload photos and property details in seconds. AI organizes everything automatically." },
  { icon: "✍️", title: "AI-Generated Copy", desc: "Get tailored captions for Instagram, Facebook, and TikTok. Professional tone, every time." },
  { icon: "📄", title: "PDF Flyers", desc: "Branded, print-ready PDF flyers generated automatically and ready to email to clients." },
  { icon: "🎬", title: "Dynamic Video Creator", desc: "Turn listing photos into stunning property showcase videos ready for social media." },
  { icon: "📱", title: "Instagram Carousel", desc: "Multi-slide carousels designed beautifully with your branding baked in." },
  { icon: "🚀", title: "One-Click Publishing", desc: "Post to Instagram, Facebook, and TikTok simultaneously from a single dashboard." },
];

const stats = [
  { value: "10x", label: "Faster Listings" },
  { value: "3", label: "Platforms at Once" },
  { value: "100%", label: "Agent Branded" },
  { value: "5 min", label: "Avg. Time to Post" },
];

const testimonials = [
  { name: "Sarah Mitchell", role: "Realtor · Keller Williams", avatar: "SM", text: "EstateFlow AI transformed how I market listings. What used to take half a day now takes 5 minutes. My clients love the PDF flyers!", color: "#7c6fff" },
  { name: "James Okonkwo", role: "Broker · Coldwell Banker", avatar: "JO", text: "The video creator is unreal. I'm getting 3x more engagement on Instagram since I started using EstateFlow. Every listing looks luxury.", color: "#43e0c4" },
  { name: "Maria Delgado", role: "Agent · RE/MAX", avatar: "MD", text: "I manage 20+ listings at a time and this saves me hours every week. The AI copy is spot-on and my branding is always consistent.", color: "#f5a623" },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div className="hero-bg min-h-screen">
      {/* Navbar */}
      <header style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, transition: "all 0.3s ease",
        background: scrolled ? "rgba(8,8,15,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg,#7c6fff,#43e0c4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🏠</div>
            <span style={{ fontWeight: 800, fontSize: 17, letterSpacing: "-0.3px" }}>Estate<span className="gradient-text">Flow</span> AI</span>
          </div>
          <nav style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <a href="#features" style={{ color: "var(--muted)", fontSize: 14, fontWeight: 500, padding: "8px 12px", borderRadius: 8, textDecoration: "none" }}>Features</a>
            <a href="#testimonials" style={{ color: "var(--muted)", fontSize: 14, fontWeight: 500, padding: "8px 12px", borderRadius: 8, textDecoration: "none" }}>Testimonials</a>
            <Link href="/login" style={{ color: "var(--muted)", fontSize: 14, fontWeight: 500, padding: "8px 12px", borderRadius: 8, textDecoration: "none" }}>Log in</Link>
            <Link href="/signup" className="btn btn-primary" style={{ padding: "8px 16px", fontSize: 14 }}>Get Started Free</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section style={{ padding: "160px 24px 100px", maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
        <div className="badge badge-purple" style={{ marginBottom: 24, display: "inline-flex" }}>✨ AI-Powered Real Estate Marketing</div>
        <h1 style={{ fontSize: "clamp(40px,6vw,70px)", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-1.5px", marginBottom: 24 }}>
          List Once.{" "}<span className="gradient-text">Post Everywhere.</span><br />Sell Faster.
        </h1>
        <p style={{ fontSize: 19, color: "var(--muted)", maxWidth: 540, margin: "0 auto 48px", lineHeight: 1.75 }}>
          Upload listing photos, add property details, and EstateFlow AI generates professional posts, carousels, PDF flyers, and videos — branded with your name.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 80 }}>
          <Link href="/signup" className="btn btn-primary" style={{ padding: "14px 28px", fontSize: 16 }}>Start for Free →</Link>
          <Link href="/dashboard" className="btn btn-ghost" style={{ padding: "14px 28px", fontSize: 16 }}>View Demo</Link>
        </div>

        {/* Stats bar */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)" }}>
          {stats.map((s) => (
            <div key={s.label} style={{ background: "var(--card)", padding: "22px 12px", textAlign: "center", borderRight: "1px solid var(--border)" }}>
              <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-1px" }} className="gradient-text">{s.value}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* App Preview */}
        <div style={{ marginTop: 72, position: "relative" }}>
          <div className="card glow" style={{ overflow: "hidden", borderRadius: 20 }}>
            <div style={{ background: "var(--card2)", padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#ff5f57" }} />
              <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#febc2e" }} />
              <div style={{ width: 11, height: 11, borderRadius: "50%", background: "#28c840" }} />
              <div style={{ flex: 1, background: "rgba(255,255,255,0.05)", borderRadius: 6, height: 24, margin: "0 12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>app.estateflowai.com/dashboard</span>
              </div>
            </div>
            <div style={{ padding: 20, background: "var(--bg)", display: "grid", gridTemplateColumns: "200px 1fr", gap: 14, minHeight: 380 }}>
              <div style={{ background: "var(--card)", borderRadius: 12, padding: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, paddingBottom: 14, borderBottom: "1px solid var(--border)" }}>
                  <div style={{ width: 28, height: 28, borderRadius: 7, background: "linear-gradient(135deg,#7c6fff,#43e0c4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🏠</div>
                  <span style={{ fontWeight: 700, fontSize: 12 }}>EstateFlow AI</span>
                </div>
                {["Dashboard","My Listings","New Listing","Publish","Video Creator"].map((item, i) => (
                  <div key={item} className={`nav-item ${i === 0 ? "active" : ""}`} style={{ marginBottom: 2, fontSize: 12 }}>
                    <span>{["📊","🏠","➕","📱","🎬"][i]}</span>{item}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
                  {[{ label: "Active Listings", val: "12", c: "#7c6fff" },{ label: "Posts This Month", val: "48", c: "#43e0c4" },{ label: "PDFs Sent", val: "23", c: "#f5a623" }].map((s) => (
                    <div key={s.label} className="stat-card" style={{ padding: 14 }}>
                      <div style={{ fontSize: 22, fontWeight: 800, color: s.c }}>{s.val}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {[{ addr: "128 Oak Ridge Drive", price: "$485,000", info: "4bd · 3ba · 2,100 sqft" },{ addr: "55 Maple Creek Lane", price: "$724,000", info: "5bd · 4ba · 3,200 sqft" }].map((l) => (
                    <div key={l.addr} className="card2" style={{ padding: 12 }}>
                      <div style={{ height: 70, borderRadius: 8, background: "linear-gradient(135deg,rgba(124,111,255,0.15),rgba(67,224,196,0.1))", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🏡</div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{l.addr}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: "#7c6fff", marginTop: 3 }}>{l.price}</div>
                      <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 1 }}>{l.info}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div className="badge badge-teal" style={{ marginBottom: 16, display: "inline-flex" }}>Everything You Need</div>
          <h2 style={{ fontSize: "clamp(30px,4vw,46px)", fontWeight: 800, letterSpacing: "-1px", marginBottom: 14 }}>Built for Real Estate Agents</h2>
          <p style={{ fontSize: 17, color: "var(--muted)", maxWidth: 480, margin: "0 auto" }}>Every tool to market listings professionally — in one place.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 14 }}>
          {features.map((f) => (
            <div key={f.title} className="card" style={{ padding: 26, transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(124,111,255,0.3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              <div style={{ fontSize: 34, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 7 }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section style={{ maxWidth: 1000, margin: "0 auto", padding: "60px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div className="badge badge-gold" style={{ marginBottom: 16, display: "inline-flex" }}>Simple Process</div>
          <h2 style={{ fontSize: "clamp(30px,4vw,46px)", fontWeight: 800, letterSpacing: "-1px" }}>From Photos to Published in Minutes</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 28 }}>
          {[
            { step: "01", icon: "📸", title: "Upload Photos", desc: "Drag & drop listing photos and fill in property details." },
            { step: "02", icon: "🤖", title: "AI Generates", desc: "AI writes captions, designs carousels, and creates a PDF flyer." },
            { step: "03", icon: "🎬", title: "Create Video", desc: "Turn photos into a dynamic property showcase video." },
            { step: "04", icon: "🚀", title: "Publish Everywhere", desc: "Post to Instagram, Facebook, and TikTok with one click." },
          ].map((s) => (
            <div key={s.step} style={{ textAlign: "center" }}>
              <div style={{ width: 60, height: 60, borderRadius: 14, background: "rgba(124,111,255,0.1)", border: "1px solid rgba(124,111,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, margin: "0 auto 14px" }}>{s.icon}</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: "var(--primary)", letterSpacing: 2, marginBottom: 7 }}>{s.step}</div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 7 }}>{s.title}</h3>
              <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.7 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div className="badge badge-purple" style={{ marginBottom: 16, display: "inline-flex" }}>Trusted by Agents</div>
          <h2 style={{ fontSize: "clamp(30px,4vw,46px)", fontWeight: 800, letterSpacing: "-1px" }}>Agents Love EstateFlow AI</h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>
          {testimonials.map((t) => (
            <div key={t.name} className="card" style={{ padding: 26 }}>
              <div style={{ fontSize: 32, marginBottom: 14, opacity: 0.35, color: t.color }}>"</div>
              <p style={{ fontSize: 14, color: "#c0c0d8", lineHeight: 1.8, marginBottom: 20 }}>{t.text}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: "50%", background: t.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "white", flexShrink: 0 }}>{t.avatar}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{t.name}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ maxWidth: 680, margin: "0 auto", padding: "60px 24px 100px", textAlign: "center" }}>
        <div className="card glow" style={{ padding: "52px 40px", borderRadius: 22 }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>🏠</div>
          <h2 style={{ fontSize: "clamp(26px,4vw,40px)", fontWeight: 800, letterSpacing: "-1px", marginBottom: 14 }}>Ready to Transform Your Listings?</h2>
          <p style={{ fontSize: 16, color: "var(--muted)", marginBottom: 32, lineHeight: 1.75 }}>Join real estate agents already saving hours every week. Your branding. Your listings. Automated.</p>
          <Link href="/signup" className="btn btn-primary" style={{ padding: "14px 32px", fontSize: 16 }}>Create Your Free Account →</Link>
          <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 14 }}>No credit card required · Cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "28px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <span style={{ fontWeight: 700, fontSize: 14 }}>Estate<span className="gradient-text">Flow</span> AI</span>
          <p style={{ fontSize: 12, color: "var(--muted)" }}>© 2026 EstateFlow AI · All rights reserved.</p>
          <div style={{ display: "flex", gap: 16 }}>
            {["Privacy","Terms","Contact"].map((l) => (
              <a key={l} href="#" style={{ fontSize: 12, color: "var(--muted)", textDecoration: "none" }}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
