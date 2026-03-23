"use client";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";

const listings = [
  { id: "1", address: "128 Oak Ridge Drive", city: "Miami, FL", price: "$485,000", beds: 4, baths: 3, sqft: 2100, status: "active", img: "🏡", posted: ["ig","fb"] },
  { id: "2", address: "55 Maple Creek Lane", city: "Boca Raton, FL", price: "$724,000", beds: 5, baths: 4, sqft: 3200, status: "active", img: "🏘️", posted: ["ig","fb","tt"] },
  { id: "3", address: "901 Sunset Blvd #12", city: "Fort Lauderdale, FL", price: "$312,000", beds: 2, baths: 2, sqft: 1100, status: "draft", img: "🏢", posted: [] },
  { id: "4", address: "44 Coral Bay Court", city: "Naples, FL", price: "$1,250,000", beds: 6, baths: 5, sqft: 5400, status: "active", img: "🏠", posted: ["ig"] },
];

const stats = [
  { label: "Active Listings", value: "12", change: "+2 this week", color: "#7c6fff", icon: "🏠" },
  { label: "Posts Published", value: "48", change: "+8 this month", color: "#43e0c4", icon: "📱" },
  { label: "PDFs Sent", value: "23", change: "+5 this month", color: "#f5a623", icon: "📄" },
  { label: "Videos Created", value: "9", change: "+3 this month", color: "#ff6584", icon: "🎬" },
];

const platformColors: Record<string, string> = { ig: "#e1306c", fb: "#1877f2", tt: "#010101" };
const platformLabels: Record<string, string> = { ig: "IG", fb: "FB", tt: "TT" };

export default function DashboardPage() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />

      <main style={{ flex: 1, overflow: "auto" }}>
        {/* Header */}
        <div style={{ padding: "28px 32px 0", display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4 }}>Good morning, Alex 👋</h1>
            <p style={{ fontSize: 14, color: "var(--muted)" }}>Here&apos;s what&apos;s happening with your listings today.</p>
          </div>
          <Link href="/listings/new" className="btn btn-primary" style={{ padding: "10px 20px" }}>
            + New Listing
          </Link>
        </div>

        <div style={{ padding: "24px 32px" }}>
          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 28 }}>
            {stats.map((s) => (
              <div key={s.label} className="stat-card" style={{ padding: "20px 20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ fontSize: 24 }}>{s.icon}</div>
                  <div className="badge" style={{ background: `${s.color}18`, color: s.color, border: `1px solid ${s.color}30`, fontSize: 11 }}>
                    {s.change}
                  </div>
                </div>
                <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-1px", color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Quick actions */}
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Quick Actions</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
              {[
                { icon: "➕", label: "New Listing", sub: "Upload & create content", href: "/listings/new", color: "#7c6fff" },
                { icon: "📱", label: "Publish Now", sub: "Post to all platforms", href: "/publish", color: "#43e0c4" },
                { icon: "🎬", label: "Create Video", sub: "Dynamic property video", href: "/video", color: "#f5a623" },
                { icon: "📄", label: "Generate PDF", sub: "Printable flyer", href: "/listings", color: "#ff6584" },
              ].map((a) => (
                <Link key={a.label} href={a.href} style={{ textDecoration: "none" }}>
                  <div className="card2" style={{ padding: "18px 16px", cursor: "pointer", transition: "all 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = `${a.color}40`; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}>
                    <div style={{ fontSize: 26, marginBottom: 10 }}>{a.icon}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>{a.label}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{a.sub}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Listings */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Listings</h2>
              <Link href="/listings" style={{ fontSize: 13, color: "var(--primary)", textDecoration: "none", fontWeight: 600 }}>View all →</Link>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
              {listings.map((l) => (
                <div key={l.id} className="card" style={{ padding: 18, transition: "all 0.2s", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(124,111,255,0.25)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; }}>
                  <div style={{ display: "flex", gap: 14 }}>
                    {/* Photo placeholder */}
                    <div style={{ width: 80, height: 80, borderRadius: 10, background: "linear-gradient(135deg,rgba(124,111,255,0.15),rgba(67,224,196,0.1))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, flexShrink: 0 }}>
                      {l.img}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 14, fontWeight: 700, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.address}</span>
                        <span className="badge" style={{ background: l.status === "active" ? "rgba(67,224,196,0.12)" : "rgba(255,255,255,0.06)", color: l.status === "active" ? "#43e0c4" : "var(--muted)", border: "none", flexShrink: 0, fontSize: 10 }}>
                          {l.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>{l.city}</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "#7c6fff", marginBottom: 8 }}>{l.price}</div>
                      <div style={{ display: "flex", gap: 12, fontSize: 11, color: "var(--muted)" }}>
                        <span>🛏 {l.beds} bd</span>
                        <span>🚿 {l.baths} ba</span>
                        <span>📐 {l.sqft.toLocaleString()} sqft</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {l.posted.length > 0 ? l.posted.map(p => (
                        <span key={p} style={{ width: 22, height: 22, borderRadius: 6, background: platformColors[p], color: "white", fontSize: 9, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {platformLabels[p]}
                        </span>
                      )) : (
                        <span style={{ fontSize: 11, color: "var(--muted)" }}>Not posted yet</span>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <Link href={`/listings/${l.id}/content`} className="btn btn-secondary" style={{ padding: "5px 12px", fontSize: 11 }}>View Content</Link>
                      <Link href="/publish" className="btn btn-ghost" style={{ padding: "5px 12px", fontSize: 11 }}>Publish</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
