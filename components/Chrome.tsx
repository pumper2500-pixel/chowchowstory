"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGame } from "@/lib/game";

// ไอคอนแถบเมนู: หน้าน้องจากในเกม + อีโมจิชุดเดียวกับเมนูในเกม (ไม่ซ้ำกัน)
const NAV = [
  { href: "/", label: "หน้าแรก", icon: <img src="/img/chow-face.png" alt="" /> },
  { href: "/stories/", label: "เรื่องเล่า", icon: "📒" },
  { href: "/guide/", label: "คู่มือ", icon: "📋" },
  { href: "/sim/", label: "Live Sim", icon: "🎮" },
  { href: "/tools/", label: "เครื่องมือ", icon: "📊" },
  { href: "/memorial/", label: "ความทรงจำ", icon: "🖼️" },
];

export function BottomNav() {
  const path = usePathname() || "/";
  const norm = (p: string) => (p.endsWith("/") ? p : p + "/");
  return (
    <nav className="nav" aria-label="เมนูหลัก">
      <div>
        <Link href="/" className="brand" aria-label="ChowChowStory หน้าแรก"><img src="/img/logo.png" alt="" /><b>ChowChowStory</b></Link>
        {NAV.map((n) => {
          const on = n.href === "/" ? path === "/" : norm(path).startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
              <i className="ico" aria-hidden="true">{n.icon}</i>
              <span>{n.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function ToastHost() {
  const { toast } = useGame();
  return (
    <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite"
      dangerouslySetInnerHTML={{ __html: toast?.html ?? "" }} />
  );
}

export function AccountButton({ className = "" }: { className?: string }) {
  const { session, displayName } = useGame();
  const label = session ? `บัญชีของ ${displayName || session.user.email}` : "สมัครสมาชิก / เข้าสู่ระบบ";
  return (
    <Link href="/account/" className={`acct-btn ${className}${session ? " in" : ""}`} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c1.2-3.8 4.2-5.6 7.5-5.6s6.3 1.8 7.5 5.6" /></svg>
      {session && <i className="ok" />}
    </Link>
  );
}

export function PageHead({ img, eyebrow, title }: { img: string; eyebrow: string; title: string }) {
  return (
    <header className="phead">
      <AccountButton className="ph-acct" />
      <img src={`/img/${img}.png`} alt="" />
      <div><p className="eb">{eyebrow}</p><h1>{title}</h1></div>
    </header>
  );
}
