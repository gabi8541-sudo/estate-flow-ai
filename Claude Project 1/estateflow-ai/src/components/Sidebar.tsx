"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", icon: "📊", label: "Dashboard" },
  { href: "/listings", icon: "🏠", label: "My Listings" },
  { href: "/listings/new", icon: "➕", label: "New Listing" },
  { href: "/publish", icon: "📱", label: "Publish" },
  { href: "/video", icon: "🎬", label: "Video Creator" },
  { href: "/settings", icon: "⚙️", label: "Settings" },
];

export default function Sidebar({ agent }: { agent?: { name: string; agency: string; avatar: string } }) {
  const pathname = usePathname();
  const ag = agent ?? { name: "Alex Johnson", agency: "Premier Realty Group", avatar: "AJ" };

  return (
    <aside style={{
      width: 220, flexShrink: 0,
      background: "var(--card)",
      borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column",
      height: "100vh", position: "sticky", top: 0,
      overflow: "hidden",
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px", borderBottom: "1px solid var(--border)" }}>
        <Link href="/dashboard" style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none", color: "inherit" }}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#7c6fff,#43e0c4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🏠</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 13, lineHeight: 1 }}>EstateFlow AI</div>
            <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>Real Estate Marketing</div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--muted)", letterSpacing: 1.5, padding: "4px 6px", marginBottom: 6 }}>MENU</div>
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} className={`nav-item ${active ? "active" : ""}`} style={{ marginBottom: 2 }}>
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              <span style={{ fontSize: 13 }}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Agent profile */}
      <div style={{ padding: "14px 14px 18px", borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
            background: "linear-gradient(135deg,#7c6fff,#5a52d5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 700, color: "white"
          }}>{ag.avatar}</div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ag.name}</div>
            <div style={{ fontSize: 10, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ag.agency}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
