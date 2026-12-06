import type { Metadata } from "next";
import { GameFooter } from "@/components/Chrome";
import { CONTACT_EMAIL } from "@/lib/site";
import { GAME_VERSION } from "@/lib/updates";

export const metadata: Metadata = {
  title: "ติดต่อและแจ้งบั๊ก",
  description: "ติดต่อทีม ChowChowStory แจ้งปัญหาในเกม เสนอไอเดีย หรือขอลบข้อมูล",
  alternates: { canonical: "/contact/" },
};

export default function Contact() {
  const mail = CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`[ChowChowStory ${GAME_VERSION}] แจ้งบั๊ก / ติดต่อ`)}` : "";
  return (
    <div className="gx">
      <header className="gx-ph"><p className="gx-eb">ชุมชนผู้เล่น</p><h1>ติดต่อและแจ้งบั๊ก</h1><p className="gx-lead">เจอปัญหา อยากเสนอไอเดีย หรืออยากขอลบข้อมูล บอกเราได้เลย</p></header>
      <section className="gx-sec" id="community">
        <h2>ช่องทางติดต่อ</h2>
        {CONTACT_EMAIL
          ? <p className="gx-lead">อีเมล <a href={mail}>{CONTACT_EMAIL}</a></p>
          : <p className="gx-lead">กำลังเปิดช่องทางติดต่อ เร็ว ๆ นี้</p>}
      </section>
      <section className="gx-sec gx-prose">
        <h2>แจ้งบั๊กให้แก้ได้เร็ว</h2>
        <ul>
          <li>เวอร์ชันเกม (ตอนนี้ {GAME_VERSION})</li>
          <li>อุปกรณ์และเบราว์เซอร์ เช่น iPhone 13 / Safari, Windows / Chrome</li>
          <li>ทำอะไรอยู่ตอนเกิดปัญหา และอยู่ตรงไหนในเมือง</li>
          <li>ภาพหน้าจอหรือคลิปสั้น ๆ ช่วยได้มาก</li>
        </ul>
      </section>
      <GameFooter />
    </div>
  );
}
