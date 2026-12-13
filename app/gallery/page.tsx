import type { Metadata } from "next";
import Link from "next/link";
import { GameFooter } from "@/components/Chrome";
import { PLAY_HREF, TEASER_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "แกลเลอรีเกม",
  description: "ภาพและวิดีโอจากในเกม ChowChowStory Live Simulator น้องเชาเชาบนชายหาด ในเมือง ตอนกลางคืน ในบ้าน และที่ร้านกรูมมิ่ง",
  alternates: { canonical: "/gallery/" },
};

const SHOTS = [
  { f: "hero", t: "ชายหาดกับประภาคาร" },
  { f: "town", t: "เดินเล่นในเมือง มีทิวเขาหิมะอยู่ด้านหลัง" },
  { f: "sunset", t: "พระอาทิตย์ตกริมหาดกับประภาคาร" },
  { f: "night", t: "ชิงช้าสวรรค์ยามพลบค่ำ" },
  { f: "swim", t: "ว่ายน้ำในทะเล มีเกาะน้ำตกอยู่ไกล ๆ" },
  { f: "bath", t: "อาบน้ำที่ร้านกรูมมิ่ง" },
  { f: "home", t: "บ้านของน้องกับเพื่อนเชาเชา" },
  { f: "shop", t: "คอกลูกหมาในร้านสัตว์เลี้ยง" },
];

export default function Gallery() {
  return (
    <div className="gx">
      <header className="gx-ph"><p className="gx-eb">ภาพจากในเกม</p><h1>แกลเลอรีเกม</h1><p className="gx-lead">ทุกภาพจับจากเกมจริง ไม่ได้ตกแต่ง</p></header>
      {TEASER_URL && (
        <section className="gx-sec">
          <video className="gx-video" controls playsInline preload="metadata" poster="/img/game/hero.jpg"><source src={TEASER_URL} type="video/mp4" /></video>
        </section>
      )}
      <section className="gx-sec">
        <div className="gx-gal">
          {SHOTS.map((s) => (
            <a key={s.f} href={`/img/game/${s.f}.jpg`} className="gx-shot" target="_blank" rel="noopener">
              <img src={`/img/game/${s.f}.jpg`} alt={s.t} loading="lazy" />
              <span>{s.t}</span>
            </a>
          ))}
        </div>
        <p className="gx-lead" style={{ marginTop: 18 }}>อยากเห็นรูปน้องเชาเชาตัวจริงของผู้เล่น ดูได้ที่ <Link href="/share/">แกลเลอรีน้องเชาเชาจากผู้เล่น</Link></p>
      </section>
      <section className="gx-cta"><h2>ไปเที่ยวด้วยกัน</h2><Link href={PLAY_HREF} className="gx-play"><span aria-hidden="true">🎮</span> PLAY NOW</Link></section>
      <GameFooter />
    </div>
  );
}
