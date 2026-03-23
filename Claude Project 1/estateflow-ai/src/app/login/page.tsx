"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => router.push("/dashboard"), 1200);
  };

  return (
    <div className="hero-bg" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 10, textDecoration: "none", color: "inherit" }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg,#7c6fff,#43e0c4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏠</div>
            <span style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.3px" }}>Estate<span className="gradient-text">Flow</span> AI</span>
          </Link>
        </div>

        <div className="card glow" style={{ padding: "36px 32px", borderRadius: 20 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6, letterSpacing: "-0.5px" }}>Welcome back</h1>
          <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 28 }}>Sign in to your agent account</p>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#c0c0d8" }}>Email address</label>
              <input
                type="email" required
                className="input"
                placeholder="you@realty.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#c0c0d8" }}>Password</label>
                <a href="#" style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none" }}>Forgot password?</a>
              </div>
              <input
                type="password" required
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", padding: "12px", fontSize: 15, opacity: loading ? 0.7 : 1, position: "relative" }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                  <span className="animate-spin" style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", borderRadius: "50%", display: "inline-block" }} />
                  Signing in...
                </span>
              ) : "Sign In →"}
            </button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0" }}>
            <div className="divider" />
            <span style={{ fontSize: 12, color: "var(--muted)", whiteSpace: "nowrap" }}>or continue with</span>
            <div className="divider" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[{ icon: "G", label: "Google", bg: "#ea4335" },{ icon: "f", label: "Facebook", bg: "#1877f2" }].map((p) => (
              <button key={p.label} className="btn btn-ghost" style={{ fontSize: 13 }}>
                <span style={{ fontWeight: 700, color: p.bg }}>{p.icon}</span> {p.label}
              </button>
            ))}
          </div>

          <p style={{ textAlign: "center", fontSize: 13, color: "var(--muted)", marginTop: 24 }}>
            Don&apos;t have an account?{" "}
            <Link href="/signup" style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "none" }}>Create one free →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
