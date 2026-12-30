import type { Metadata } from "next";
import Link from "next/link";
import Gallery from "@/components/Gallery";
import { GameFooter } from "@/components/Chrome";
import { SHOTS } from "@/lib/gallery";
import { PLAY_HREF, TEASER_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "แกลเลอรีเกม",
  description: "ภาพจากในเกม ChowChowStory Live Simulator ฮิปโปกับคาปิบาร่า Chow Cafe ปิ้งย่างกองไฟ เลนจักรยาน โต้คลื่นกับชาวเมือง รถไฟเหาะ สนามแข่ง และบ้านน้องเชาเชา",
  alternates: { canonical: "/gallery/" },
};

export default function GalleryPage() {
  return (
    <div className="gx">
      <header className="gx-ph">
        <h1>แกลเลอรีเกม</h1>
        <p className="gx-lead">{SHOTS.length} ภาพจากในเกม กดที่ภาพเพื่อดูขนาดใหญ่</p>
      </header>
      {TEASER_URL && (
        <section className="gx-sec">
          <video className="gx-video" controls playsInline preload="metadata" poster="/img/game/hero-town.jpg"><source src={TEASER_URL} type="video/mp4" /></video>
        </section>
      )}
      <section className="gx-sec">
        <Gallery />
        <p className="gx-lead" style={{ marginTop: 22 }}>อยากเห็นรูปน้องเชาเชาตัวจริงของผู้เล่น ดูได้ที่ <Link href="/share/">แกลเลอรีน้องเชาเชาจากผู้เล่น</Link></p>
      </section>
      <section className="gx-cta"><h2>ไปเดินเล่นในเมืองด้วยกัน</h2><Link href={PLAY_HREF} className="gx-play">เล่นเกมเลย</Link></section>
      <GameFooter />
    </div>
  );
}
