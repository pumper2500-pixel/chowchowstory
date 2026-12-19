import type { Metadata } from "next";
import Link from "next/link";
import { GameFooter } from "@/components/Chrome";
import { PLAY_HREF, TEASER_URL } from "@/lib/site";
import { GAME_VERSION, UPDATES } from "@/lib/updates";

// v215: หน้าแรก = หน้าแนะนำเกม ChowChowStory Live Simulator พร้อมปุ่มเล่นเกม
export const metadata: Metadata = {
  title: { absolute: "ChowChowStory · Chow Chow Live Simulator เกมเลี้ยงน้องเชาเชา 3D เล่นฟรีบนเว็บ" },
  description: "เกมเลี้ยงน้องเชาเชาในเมืองริมทะเลแบบ 3D เล่นฟรีบนเว็บด้วยคอมพิวเตอร์ (Windows · Mac) เดินเล่นชายหาด ว่ายน้ำ แต่งตัว พาไปคลินิก อาบน้ำ และมีเพื่อนเชาเชาเดินตาม",
  alternates: { canonical: "/" },
};

const MENU = [
  { href: "/features/", label: "เกี่ยวกับเกม", icon: "✨" },
  { href: "/features/#activities", label: "กิจกรรมในเกม", icon: "🎯" },
  { href: "/updates/", label: "อัปเดตเวอร์ชัน", icon: "📰" },
  { href: "/gallery/", label: "แกลเลอรีเกม", icon: "🖼️" },
  { href: "/guide/", label: "วิธีเล่น", icon: "🕹️" },
  { href: "/contact/", label: "ชุมชนผู้เล่น · แจ้งบั๊ก", icon: "💬" },
];

const HL = [
  { img: "hero", t: "เมืองริมทะเล 3D", d: "ชายหาด ท่าเรือ ประภาคาร ย่านร้านค้า สวนสนุก เดินไปได้ทั่วเมือง" },
  { img: "home", t: "เพื่อนเชาเชาที่มีชีวิต", d: "เดินตาม เฝ้าบ้าน เล่นของเล่น กินข้าวเอง และเล่นไล่จับกับน้อง" },
  { img: "bath", t: "ดูแลน้องเหมือนจริง", d: "อาบน้ำที่ร้านกรูมมิ่ง ชั่งน้ำหนัก ตรวจสุขภาพ ฉีดวัคซีนที่คลินิก" },
  { img: "swim", t: "ว่ายน้ำและเล่นน้ำ", d: "ลงทะเลแล้วขนเปียก ขึ้นฝั่งสะบัดตัวไล่น้ำ" },
];

export default function Home() {
  return (
    <div className="gx">
      <section className="gx-hero" aria-labelledby="gx-h">
        {TEASER_URL ? (
          <video className="gx-media" autoPlay muted loop playsInline preload="metadata" poster="/img/game/hero.jpg" aria-hidden="true">
            <source src={TEASER_URL} type="video/mp4" />
          </video>
        ) : (
          <img className="gx-media" src="/img/game/hero.jpg" alt="น้องเชาเชาบนชายหาดในเกม ChowChowStory" />
        )}
        <div className="gx-hero-in">
          <p className="gx-eb">OFFICIAL GAME · เล่นฟรีบนเว็บ</p>
          <h1 id="gx-h">ChowChowStory<span>Live Simulator</span></h1>
          <p className="gx-tag">A little dog. A whole world of happiness.<br />น้องเชาเชาตัวน้อย กับโลกใบใหญ่แห่งความสุข</p>
          <Link href={PLAY_HREF} className="gx-play"><span aria-hidden="true">🎮</span> PLAY NOW</Link>
          <p className="gx-note">เล่นบนคอมพิวเตอร์ (Windows · Mac) · คีย์บอร์ด หรือจอยเกม · เวอร์ชัน {GAME_VERSION}</p>
          <p className="gx-note gx-pconly">📱 มือถือและแท็บเล็ตยังเล่นไม่ได้ เปิดเว็บนี้บนคอมแล้วกด PLAY NOW นะ</p>
        </div>
      </section>

      <nav className="gx-menu" aria-label="เมนูเกม">
        {MENU.map((m) => (
          <Link key={m.href} href={m.href}><i aria-hidden="true">{m.icon}</i>{m.label}</Link>
        ))}
      </nav>

      <section className="gx-sec">
        <h2>เลี้ยงน้องเชาเชาในโลก 3D</h2>
        <p className="gx-lead">ChowChowStory Live Simulator คือเกมเลี้ยงน้องเชาเชาแนวผ่อนคลาย ทำโดยคนที่เคยเลี้ยงเชาเชาจริง ท่าทาง นิสัย ขนฟู และลิ้นสีม่วงของน้อง ถอดแบบมาจากเชาเชาตัวจริง เปิดเล่นบนเว็บได้ทันที ไม่ต้องติดตั้ง</p>
        <div className="gx-cards">
          {HL.map((h) => (
            <article key={h.img} className="gx-card">
              <img src={`/img/game/${h.img}.jpg`} alt={h.t} loading="lazy" />
              <div><h3>{h.t}</h3><p>{h.d}</p></div>
            </article>
          ))}
        </div>
        <Link href="/features/" className="gx-more">ดูระบบทั้งหมดในเกม ›</Link>
      </section>

      <section className="gx-sec">
        <h2>อัปเดตล่าสุด</h2>
        <div className="gx-ups">
          {UPDATES.slice(0, 3).map((u) => (
            <Link key={u.v} href={`/updates/#${u.v}`} className="gx-up">
              <b>{u.v}</b><span>{u.title}</span><small>{u.items[0]}</small>
            </Link>
          ))}
        </div>
        <Link href="/updates/" className="gx-more">ประวัติเวอร์ชันทั้งหมด ›</Link>
      </section>

      <section className="gx-cta">
        <h2>พร้อมพาน้องออกไปเดินเล่นหรือยัง</h2>
        <Link href={PLAY_HREF} className="gx-play"><span aria-hidden="true">🎮</span> PLAY NOW</Link>
      </section>

      <GameFooter />
    </div>
  );
}
