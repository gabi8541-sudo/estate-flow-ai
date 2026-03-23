"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", agency: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) { setStep(2); return; }
    setLoading(true);
    setTimeout(() => router.push("/dashboard"), 1400);
  };

  return (
    <div className="hero-bg" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: 460 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", color: "inherit" }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg,#7c6fff,#43e0c4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏠</div>
            <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.3px" }}>Estate<span className="gradient-text">Flow</span> AI</span>
          </Link>
        </div>

        <div className="card glow" style={{ padding: "36px 32px", borderRadius: 20 }}>
          {/* Step indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 28 }}>
            {[1, 2].map((s) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div className={`step-dot ${s < step ? "done" : s === step ? "active" : "inactive"}`}>
                  {s < step ? "✓" : s}
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: s === step ? "var(--text)" : "var(--muted)" }}>
                  {s === 1 ? "Your Info" : "Agency Details"}
                </span>
                {s < 2 && <div style={{ width: 40, height: 1, background: "var(--border)", margin: "0 4px" }} />}
              </div>
            ))}
          </div>

          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6, letterSpacing: "-0.5px" }}>
            {step === 1 ? "Create your account" : "Tell us about your agency"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 24 }}>
            {step === 1 ? "Start marketing listings in minutes. Free forever." : "This will appear on all your generated content."}
          </p>

          <form onSubmit={handleSubmit}>
            {step === 1 ? (
              <>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>Full Name</label>
                  <input className="input" type="text" required placeholder="Alex Johnson" value={form.name} onChange={e => set("name", e.target.value)} />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>Email Address</label>
                  <input className="input" type="email" required placeholder="alex@realty.com" value={form.email} onChange={e => set("email", e.target.value)} />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>Phone Number</label>
                  <input className="input" type="tel" placeholder="(555) 000-0000" value={form.phone} onChange={e => set("phone", e.target.value)} />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>Password</label>
                  <input className="input" type="password" required placeholder="Min. 8 characters" value={form.password} onChange={e => set("password", e.target.value)} />
                </div>
              </>
            ) : (
              <>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>Agency / Brokerage Name</label>
                  <input className="input" type="text" required placeholder="Premier Realty Group" value={form.agency} onChange={e => set("agency", e.target.value)} />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>License Number (optional)</label>
                  <input className="input" type="text" placeholder="e.g. RE123456" />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>State / Region</label>
                  <input className="input" type="text" placeholder="e.g. Florida" />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>Tagline (shown on posts)</label>
                  <input className="input" type="text" placeholder="Your Dream Home Awaits" />
                </div>

                {/* Logo upload preview */}
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8, color: "#c0c0d8" }}>Profile Photo / Logo</label>
                  <div className="upload-zone" style={{ padding: "20px", textAlign: "center" }}>
                    <div style={{ fontSize: 28, marginBottom: 6 }}>🖼️</div>
                    <p style={{ fontSize: 13, color: "var(--muted)" }}>Click to upload or drag & drop</p>
                    <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>PNG, JPG · Max 5MB</p>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", padding: "12px", fontSize: 15, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                  <span className="animate-spin" style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block" }} />
                  Creating account...
                </span>
              ) : step === 1 ? "Continue →" : "Create Account →"}
            </button>
          </form>

          <p style={{ textAlign: "center", fontSize: 13, color: "var(--muted)", marginTop: 20 }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "none" }}>Sign in →</Link>
          </p>
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 20 }}>
          By signing up you agree to our{" "}
          <a href="#" style={{ color: "var(--primary)", textDecoration: "none" }}>Terms</a>{" "}and{" "}
          <a href="#" style={{ color: "var(--primary)", textDecoration: "none" }}>Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}
