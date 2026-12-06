import type { Metadata } from "next";
import { GameFooter } from "@/components/Chrome";
import { CONTACT_EMAIL, FACEBOOK_URL } from "@/lib/site";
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
        <a className="gx-fb" href={FACEBOOK_URL} target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.1v3h2.5V21h2.9z" /></svg>
          <span><b>Facebook: ChowChowStory</b><small>ทักแชตเพจ แจ้งบั๊ก เสนอไอเดีย อัปเดตข่าวเกม</small></span>
        </a>
        {CONTACT_EMAIL && <p className="gx-lead" style={{ marginTop: 12 }}>อีเมล <a href={mail}>{CONTACT_EMAIL}</a></p>}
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
