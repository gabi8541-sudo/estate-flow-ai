"use client";
import { useState } from "react";
import Sidebar from "@/components/Sidebar";

const listings = [
  { id: "1", address: "128 Oak Ridge Drive", price: "$485,000", img: "🏡" },
  { id: "2", address: "55 Maple Creek Lane", price: "$724,000", img: "🏘️" },
  { id: "3", address: "901 Sunset Blvd #12", price: "$312,000", img: "🏢" },
];

const platforms = [
  { id: "instagram", icon: "📸", name: "Instagram", sub: "Feed Post", color: "#e1306c", connected: true },
  { id: "ig_story", icon: "⭕", name: "Instagram", sub: "Story", color: "#e1306c", connected: true },
  { id: "ig_reel", icon: "🎬", name: "Instagram", sub: "Reel", color: "#e1306c", connected: true },
  { id: "facebook", icon: "🔵", name: "Facebook", sub: "Post", color: "#1877f2", connected: true },
  { id: "fb_story", icon: "🔵", name: "Facebook", sub: "Story", color: "#1877f2", connected: true },
  { id: "tiktok", icon: "🎵", name: "TikTok", sub: "Video", color: "#ff0050", connected: false },
];

type Status = "idle" | "publishing" | "done" | "error";

export default function PublishPage() {
  const [selectedListing, setSelectedListing] = useState(listings[0]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["instagram","facebook"]);
  const [scheduleType, setScheduleType] = useState<"now" | "schedule">("now");
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState<Record<string, "pending" | "posting" | "done" | "error">>({});

  const togglePlatform = (id: string) => {
    setSelectedPlatforms(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
  };

  const handlePublish = () => {
    if (selectedPlatforms.length === 0) return;
    setStatus("publishing");
    const init: Record<string, "pending" | "posting" | "done" | "error"> = {};
    selectedPlatforms.forEach(p => init[p] = "pending");
    setProgress(init);

    selectedPlatforms.forEach((p, i) => {
      setTimeout(() => setProgress(prev => ({ ...prev, [p]: "posting" })), i * 800 + 300);
      setTimeout(() => setProgress(prev => ({ ...prev, [p]: "done" })), i * 800 + 1400);
    });
    setTimeout(() => setStatus("done"), selectedPlatforms.length * 800 + 1600);
  };

  const reset = () => { setStatus("idle"); setProgress({}); };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />

      <main style={{ flex: 1, overflow: "auto" }}>
        <div style={{ padding: "28px 32px", borderBottom: "1px solid var(--border)" }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4 }}>🚀 Publish</h1>
          <p style={{ fontSize: 14, color: "var(--muted)" }}>Post your listing content to all platforms in one click</p>
        </div>

        {status === "done" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 32px", textAlign: "center" }}>
            <div style={{ fontSize: 72, marginBottom: 20 }}>🎉</div>
            <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 10 }}>Successfully Published!</h2>
            <p style={{ fontSize: 15, color: "var(--muted)", marginBottom: 36, maxWidth: 420, lineHeight: 1.7 }}>
              Your listing has been posted to all selected platforms. Your audience will see it in just a moment.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginBottom: 40 }}>
              {selectedPlatforms.map(pid => {
                const p = platforms.find(x => x.id === pid);
                if (!p) return null;
                return (
                  <div key={pid} className="card2" style={{ padding: "10px 16px", display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 18 }}>{p.icon}</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>{p.name} {p.sub}</div>
                      <div style={{ fontSize: 10, color: "#43e0c4" }}>✓ Posted successfully</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <button className="btn btn-ghost" style={{ padding: "10px 24px" }} onClick={reset}>← Publish Another</button>
          </div>
        ) : status === "publishing" ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 32px", textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 20 }}>📡</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>Publishing to platforms...</h2>
            <p style={{ fontSize: 14, color: "var(--muted)", marginBottom: 40 }}>Please wait while we post to each platform</p>
            <div style={{ width: "100%", maxWidth: 420 }}>
              {selectedPlatforms.map(pid => {
                const p = platforms.find(x => x.id === pid);
                if (!p) return null;
                const s = progress[pid];
                return (
                  <div key={pid} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                    <span style={{ fontSize: 20 }}>{p.icon}</span>
                    <div style={{ flex: 1, textAlign: "left" }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name} · {p.sub}</div>
                    </div>
                    <div style={{ fontSize: 18 }}>
                      {s === "pending" && <span style={{ color: "var(--muted)" }}>⏳</span>}
                      {s === "posting" && <span className="animate-spin" style={{ display: "inline-block", width: 16, height: 16, border: "2px solid rgba(124,111,255,0.3)", borderTopColor: "#7c6fff", borderRadius: "50%" }} />}
                      {s === "done" && <span style={{ color: "#43e0c4" }}>✓</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 0, minHeight: "calc(100vh - 81px)" }}>
            {/* Left — config */}
            <div style={{ padding: "28px 32px", borderRight: "1px solid var(--border)" }}>

              {/* Select listing */}
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>1. Select Listing</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {listings.map(l => (
                    <div key={l.id} onClick={() => setSelectedListing(l)}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 12, cursor: "pointer", border: `1px solid ${selectedListing.id === l.id ? "rgba(124,111,255,0.4)" : "var(--border)"}`, background: selectedListing.id === l.id ? "rgba(124,111,255,0.06)" : "var(--card2)", transition: "all 0.15s" }}>
                      <span style={{ fontSize: 24 }}>{l.img}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{l.address}</div>
                        <div style={{ fontSize: 12, color: "#7c6fff", fontWeight: 700, marginTop: 1 }}>{l.price}</div>
                      </div>
                      <div style={{ width: 20, height: 20, borderRadius: "50%", border: `2px solid ${selectedListing.id === l.id ? "#7c6fff" : "var(--muted)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {selectedListing.id === l.id && <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#7c6fff" }} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Select platforms */}
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>2. Choose Platforms</h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
                  {platforms.map(p => {
                    const sel = selectedPlatforms.includes(p.id);
                    return (
                      <div key={p.id} onClick={() => p.connected && togglePlatform(p.id)}
                        style={{ padding: "14px 10px", borderRadius: 12, cursor: p.connected ? "pointer" : "not-allowed", border: `1px solid ${sel ? p.color + "50" : "var(--border)"}`, background: sel ? p.color + "0d" : "var(--card2)", textAlign: "center", transition: "all 0.15s", opacity: p.connected ? 1 : 0.45 }}>
                        <div style={{ fontSize: 22, marginBottom: 4 }}>{p.icon}</div>
                        <div style={{ fontSize: 11, fontWeight: 700 }}>{p.name}</div>
                        <div style={{ fontSize: 10, color: "var(--muted)" }}>{p.sub}</div>
                        {!p.connected && <div style={{ fontSize: 9, color: "#ff6584", marginTop: 3 }}>Connect →</div>}
                        {sel && <div style={{ fontSize: 9, color: p.color, marginTop: 3, fontWeight: 700 }}>✓ Selected</div>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Schedule */}
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>3. When to Post</h2>
                <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                  {["now","schedule"].map(t => (
                    <button key={t} onClick={() => setScheduleType(t as "now" | "schedule")}
                      className={scheduleType === t ? "btn btn-secondary" : "btn btn-ghost"}
                      style={{ flex: 1, padding: "9px", fontSize: 13 }}>
                      {t === "now" ? "⚡ Post Now" : "📅 Schedule"}
                    </button>
                  ))}
                </div>
                {scheduleType === "schedule" && (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", display: "block", marginBottom: 5 }}>Date</label>
                      <input className="input" type="date" />
                    </div>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)", display: "block", marginBottom: 5 }}>Time</label>
                      <input className="input" type="time" defaultValue="18:00" />
                    </div>
                  </div>
                )}
              </div>

              {/* Caption override */}
              <div>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>4. Caption Preview</h2>
                <div className="card2" style={{ padding: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)" }}>AI GENERATED CAPTION</span>
                    <button style={{ fontSize: 11, color: "#7c6fff", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Edit</button>
                  </div>
                  <div style={{ fontSize: 12, color: "#c0c0d8", lineHeight: 1.7 }}>
                    🏡 Just Listed! 128 Oak Ridge Drive — Miami, FL. Stunning 4-bed, 3-bath with resort-style pool. Listed at $485,000. DM for a showing!
                    <br /><br />
                    Alex Johnson | Premier Realty Group | (305) 555-0192<br />
                    © 2026 Alex Johnson · Premier Realty Group
                  </div>
                </div>
              </div>
            </div>

            {/* Right — summary */}
            <div style={{ padding: "28px 24px", background: "var(--card)" }}>
              <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 20 }}>Publish Summary</h2>

              <div className="card2" style={{ padding: 14, marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>LISTING</div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 24 }}>{selectedListing.img}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{selectedListing.address}</div>
                    <div style={{ fontSize: 12, color: "#7c6fff", fontWeight: 700 }}>{selectedListing.price}</div>
                  </div>
                </div>
              </div>

              <div className="card2" style={{ padding: 14, marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", marginBottom: 10 }}>PLATFORMS ({selectedPlatforms.length})</div>
                {selectedPlatforms.length === 0 ? (
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>No platforms selected</div>
                ) : selectedPlatforms.map(pid => {
                  const p = platforms.find(x => x.id === pid);
                  if (!p) return null;
                  return (
                    <div key={pid} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                      <span style={{ fontSize: 16 }}>{p.icon}</span>
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{p.name} · {p.sub}</span>
                      <span style={{ fontSize: 10, color: "#43e0c4", marginLeft: "auto" }}>Ready</span>
                    </div>
                  );
                })}
              </div>

              <div className="card2" style={{ padding: 14, marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>TIMING</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{scheduleType === "now" ? "⚡ Immediately" : "📅 Scheduled"}</div>
              </div>

              <div style={{ padding: "12px", borderRadius: 10, background: "rgba(124,111,255,0.06)", border: "1px solid rgba(124,111,255,0.15)", marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#9d94ff", marginBottom: 4 }}>© COPYRIGHT</div>
                <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.6 }}>All content will include:<br /><strong style={{ color: "var(--text)" }}>© 2026 Alex Johnson · Premier Realty Group</strong></div>
              </div>

              <button
                className="btn btn-primary"
                style={{ width: "100%", padding: "13px", fontSize: 15 }}
                disabled={selectedPlatforms.length === 0}
                onClick={handlePublish}
              >
                🚀 {scheduleType === "now" ? "Publish Now" : "Schedule Post"}
              </button>
              <p style={{ fontSize: 11, color: "var(--muted)", textAlign: "center", marginTop: 10, lineHeight: 1.6 }}>
                Posting to {selectedPlatforms.length} platform{selectedPlatforms.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
