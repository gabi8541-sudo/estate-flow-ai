"use client";
import Sidebar from "@/components/Sidebar";
import { useState } from "react";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: "auto" }}>
        <div style={{ padding: "28px 32px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4 }}>⚙️ Settings</h1>
            <p style={{ fontSize: 14, color: "var(--muted)" }}>Manage your account, branding, and integrations</p>
          </div>
          <button className="btn btn-primary" style={{ padding: "10px 20px" }} onClick={save}>
            {saved ? "✓ Saved!" : "Save Changes"}
          </button>
        </div>

        <div style={{ maxWidth: 700, padding: "28px 32px", display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Profile */}
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>👤 Agent Profile</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                { label: "First Name", val: "Alex" }, { label: "Last Name", val: "Johnson" },
                { label: "Email", val: "alex@premierrealty.com" }, { label: "Phone", val: "(305) 555-0192" },
                { label: "Agency Name", val: "Premier Realty Group" }, { label: "License Number", val: "RE-123456" },
                { label: "Website", val: "www.premierrealty.com" }, { label: "State", val: "Florida" },
              ].map(({ label, val }) => (
                <div key={label}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>{label}</label>
                  <input className="input" type="text" defaultValue={val} />
                </div>
              ))}
            </div>
          </div>

          {/* Branding */}
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>🎨 Brand & Copyright</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>Copyright Line (appears on ALL content)</label>
                <input className="input" type="text" defaultValue="© 2026 Alex Johnson · Premier Realty Group · All Rights Reserved" />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>Agent Tagline</label>
                <input className="input" type="text" defaultValue="Your Dream Home Awaits" />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6, color: "var(--muted)" }}>Logo / Profile Photo</label>
                <div className="upload-zone" style={{ padding: "20px", textAlign: "center" }}>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>🖼️</div>
                  <p style={{ fontSize: 13, color: "var(--muted)" }}>Click to upload or drag & drop</p>
                  <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>PNG, JPG · Max 5MB · Recommended: 400×400</p>
                </div>
              </div>
            </div>
          </div>

          {/* Social Connections */}
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>📱 Social Media Connections</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { icon: "📸", name: "Instagram", handle: "@alex.johnson.realtor", connected: true, color: "#e1306c" },
                { icon: "🔵", name: "Facebook", handle: "Alex Johnson - Realtor", connected: true, color: "#1877f2" },
                { icon: "🎵", name: "TikTok", handle: "Not connected", connected: false, color: "#ff0050" },
              ].map((p) => (
                <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px", borderRadius: 12, border: "1px solid var(--border)", background: "var(--card2)" }}>
                  <span style={{ fontSize: 22 }}>{p.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: p.connected ? "#43e0c4" : "var(--muted)" }}>{p.handle}</div>
                  </div>
                  <button className={p.connected ? "btn btn-ghost" : "btn btn-secondary"} style={{ padding: "6px 14px", fontSize: 12 }}>
                    {p.connected ? "Disconnect" : "Connect"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications */}
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 18, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>🔔 Notifications</h2>
            {[
              { label: "Email when content is generated", on: true },
              { label: "Email when post is published", on: true },
              { label: "Weekly performance summary", on: false },
            ].map(({ label, on }, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < 2 ? "1px solid var(--border)" : "none" }}>
                <span style={{ fontSize: 13 }}>{label}</span>
                <div style={{ width: 36, height: 20, borderRadius: 10, background: on ? "#7c6fff" : "rgba(255,255,255,0.1)", cursor: "pointer", position: "relative" }}>
                  <div style={{ position: "absolute", top: 3, left: on ? 18 : 3, width: 14, height: 14, borderRadius: "50%", background: "white", transition: "left 0.2s" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
