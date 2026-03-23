"use client";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { useState } from "react";

const allListings = [
  { id: "1", address: "128 Oak Ridge Drive", city: "Miami, FL", price: "$485,000", beds: 4, baths: 3, sqft: 2100, status: "active", img: "🏡", posted: ["ig","fb"], date: "Mar 18, 2026" },
  { id: "2", address: "55 Maple Creek Lane", city: "Boca Raton, FL", price: "$724,000", beds: 5, baths: 4, sqft: 3200, status: "active", img: "🏘️", posted: ["ig","fb","tt"], date: "Mar 14, 2026" },
  { id: "3", address: "901 Sunset Blvd #12", city: "Fort Lauderdale, FL", price: "$312,000", beds: 2, baths: 2, sqft: 1100, status: "draft", img: "🏢", posted: [], date: "Mar 10, 2026" },
  { id: "4", address: "44 Coral Bay Court", city: "Naples, FL", price: "$1,250,000", beds: 6, baths: 5, sqft: 5400, status: "active", img: "🏠", posted: ["ig"], date: "Mar 5, 2026" },
  { id: "5", address: "712 Palm Breeze Dr", city: "Orlando, FL", price: "$395,000", beds: 3, baths: 2, sqft: 1800, status: "sold", img: "🌴", posted: ["ig","fb","tt"], date: "Feb 28, 2026" },
  { id: "6", address: "233 Lighthouse Way", city: "Tampa, FL", price: "$567,000", beds: 4, baths: 3, sqft: 2600, status: "active", img: "🏡", posted: ["ig","fb"], date: "Feb 20, 2026" },
];

const platformColors: Record<string, string> = { ig: "#e1306c", fb: "#1877f2", tt: "#010101" };
const platformLabels: Record<string, string> = { ig: "IG", fb: "FB", tt: "TT" };

export default function ListingsPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = allListings.filter(l => {
    const matchFilter = filter === "all" || l.status === filter;
    const matchSearch = l.address.toLowerCase().includes(search.toLowerCase()) || l.city.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: "auto" }}>
        <div style={{ padding: "28px 32px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4 }}>My Listings</h1>
            <p style={{ fontSize: 14, color: "var(--muted)" }}>{allListings.length} total listings</p>
          </div>
          <Link href="/listings/new" className="btn btn-primary" style={{ padding: "10px 20px" }}>+ New Listing</Link>
        </div>

        <div style={{ padding: "24px 32px" }}>
          {/* Filters + search */}
          <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center" }}>
            <input className="input" type="text" placeholder="Search by address or city..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
            <div style={{ display: "flex", gap: 4, background: "var(--card2)", borderRadius: 10, padding: 3, border: "1px solid var(--border)" }}>
              {["all","active","draft","sold"].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  style={{ padding: "5px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.15s",
                    background: filter === f ? "#7c6fff" : "transparent",
                    color: filter === f ? "white" : "var(--muted)" }}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", padding: "10px 16px", borderBottom: "1px solid var(--border)" }}>
              {["Property","Price","Details","Status","Platforms","Actions"].map(h => (
                <div key={h} style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", letterSpacing: 0.5 }}>{h}</div>
              ))}
            </div>

            {filtered.map((l, i) => (
              <div key={l.id} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", padding: "14px 16px", borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none", alignItems: "center", transition: "background 0.15s" }}
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span style={{ fontSize: 22 }}>{l.img}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{l.address}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)" }}>{l.city} · {l.date}</div>
                  </div>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#7c6fff" }}>{l.price}</div>
                <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.7 }}>
                  {l.beds}bd · {l.baths}ba<br />{l.sqft.toLocaleString()} sqft
                </div>
                <div>
                  <span className="badge" style={{
                    background: l.status === "active" ? "rgba(67,224,196,0.12)" : l.status === "sold" ? "rgba(245,166,35,0.12)" : "rgba(255,255,255,0.06)",
                    color: l.status === "active" ? "#43e0c4" : l.status === "sold" ? "#f5a623" : "var(--muted)",
                    border: "none", fontSize: 10
                  }}>{l.status}</span>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  {l.posted.length > 0 ? l.posted.map(p => (
                    <span key={p} style={{ width: 20, height: 20, borderRadius: 5, background: platformColors[p], color: "white", fontSize: 8, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {platformLabels[p]}
                    </span>
                  )) : <span style={{ fontSize: 10, color: "var(--muted)" }}>—</span>}
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <Link href={`/listings/${l.id}/content`} className="btn btn-secondary" style={{ padding: "4px 10px", fontSize: 10 }}>Content</Link>
                  <Link href="/publish" className="btn btn-ghost" style={{ padding: "4px 10px", fontSize: 10 }}>Publish</Link>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div style={{ padding: "48px", textAlign: "center", color: "var(--muted)" }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>🔍</div>
                <div style={{ fontSize: 14 }}>No listings found</div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
