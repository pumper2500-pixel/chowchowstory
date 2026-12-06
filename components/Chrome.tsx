"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGame } from "@/lib/game";

// v215: เว็บไซต์ของเกม — เมนูหลักเหลือเฉพาะเรื่องเกม (ไอคอนไม่ซ้ำกัน) · m = แสดงบนแถบล่างมือถือด้วย
const NAV = [
  { href: "/", label: "หน้าแรก", icon: <img src="/img/chow-face.png" alt="" />, m: true },
  { href: "/sim/", label: "เล่นเกม", icon: "🎮", m: true },
  { href: "/features/", label: "ระบบในเกม", icon: "✨", m: true },
  { href: "/updates/", label: "อัปเดต", icon: "📰", m: false },
  { href: "/gallery/", label: "แกลเลอรี", icon: "🖼️", m: true },
  { href: "/guide/", label: "วิธีเล่น", icon: "🕹️", m: true },
  { href: "/contact/", label: "ติดต่อ", icon: "✉️", m: false },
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
            <Link key={n.href} href={n.href} className={`${on ? "on" : ""}${n.m ? "" : " dk"}`} aria-current={on ? "page" : undefined}>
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

// ท้ายหน้าเว็บไซต์เกม: ลิงก์นโยบาย/ติดต่อ + บทความเดิม (เก็บไว้ให้คนค้นเจอ)
export function GameFooter() {
  return (
    <footer className="gx-foot">
      <div className="gx-foot-links">
        <Link href="/sim/">เล่นเกม</Link>
        <Link href="/features/">ระบบในเกม</Link>
        <Link href="/updates/">อัปเดต</Link>
        <Link href="/gallery/">แกลเลอรี</Link>
        <Link href="/guide/">วิธีเล่น</Link>
        <Link href="/privacy/">นโยบายความเป็นส่วนตัว</Link>
        <Link href="/contact/">ติดต่อ / แจ้งบั๊ก</Link>
        <a href="https://www.facebook.com/ChowChowStory/" target="_blank" rel="noopener">Facebook</a>
      </div>
      <p className="gx-foot-more">อ่านเพิ่ม: <Link href="/stories/">เรื่องเล่าเชาเชา</Link> · <Link href="/care/">คู่มือเลี้ยงเชาเชา</Link> · <Link href="/tools/">เช็กความร้อนก่อนพาเดิน</Link> · <Link href="/memorial/">ความทรงจำ</Link> · <Link href="/share/">ส่งรูปน้องเชาเชา</Link></p>
      <p className="gx-copy">© {new Date().getFullYear()} ChowChowStory · Chow Chow Live Simulator</p>
    </footer>
  );
}
