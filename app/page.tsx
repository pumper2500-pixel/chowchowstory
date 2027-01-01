import type { Metadata } from "next";
import Link from "next/link";
import { GameFooter } from "@/components/Chrome";
import GamePic from "@/components/GamePic";
import { NEW } from "@/lib/gallery";
import { PLAY_HREF, TEASER_URL } from "@/lib/site";
import { GAME_VERSION, UPDATES } from "@/lib/updates";

// หน้าแรก = หน้าแนะนำเกม ChowChowStory Live Simulator พร้อมปุ่มเล่นเกม
export const metadata: Metadata = {
  title: { absolute: "ChowChowStory · Chow Chow Live Simulator เกมเลี้ยงน้องเชาเชา 3D เล่นฟรีบนเว็บ" },
  description: "เกมเลี้ยงน้องเชาเชาในเมืองริมทะเลแบบ 3D เล่นฟรีบนเว็บด้วยคอมพิวเตอร์ (Windows · Mac) โต้คลื่นกับชาวเมือง ป้อนคาปิบาร่า ปิ้งย่างกองไฟ แข่งสุนัขชิงถ้วย แต่งตัว และรับน้องใหม่เข้าครอบครัว",
  alternates: { canonical: "/" },
};

// หนึ่งวันในเมือง: เวลาตรงกับนาฬิกาในเกม
const DAY = [
  { h: "08.00", f: "village", t: "หมู่บ้านตื่น", d: "เจ้าของบ้านเปิดประตูเดินไปขึ้นรถ แล้วขับออกไปทำงาน" },
  { h: "10.30", f: "capy-feed", t: "คาปิบาร่าหิว", d: "สามตัวเดินมารอที่ริมรั้ว ยื่นให้ตัวที่เงยหน้าขอ" },
  { h: "13.00", f: "cafe-day", t: "พักที่ Chow Cafe", d: "ชาวเมืองจิบกาแฟคุยกัน บางคนซื้อแก้วกลับ" },
  { h: "15.00", f: "capy-onsen", t: "เวลาดูแลสัตว์", d: "เจ้าหน้าที่ดูแลคอกทั้งวัน 10.00–18.00 แปรงฟันฮิปโป อาบน้ำลูกชุบ แปรงขนคาปิ" },
  { h: "18.00", f: "camp-bbq", t: "ล้อมวงปิ้งย่าง", d: "ซื้อเนื้อจากตู้ เดินถือไปย่างที่กองไฟ" },
  { h: "20.00", f: "wheel-night", t: "เมืองเปิดไฟ", d: "ขึ้นชิงช้าสวรรค์ แล้วไปดูวงดนตรีที่งานวัด" },
];

const DO = [
  { f: "howl-photo", t: "SKY HOWL รถไฟเหาะห้อยขา" },
  { f: "arena-agility", t: "แข่งวิ่งและว่ายน้ำชิงถ้วยทอง" },
  { f: "hippo-hat", t: "แต่งตัว 148 ชิ้น" },
  { f: "home-kitchen", t: "เข้าครัวทำอาหารให้น้อง" },
  { f: "dog-onsen", t: "แช่ออนเซ็นที่ Dog Spa" },
  { f: "mini-golf", t: "มินิกอล์ฟ 9 หลุม" },
  { f: "farm-sheep", t: "ต้อนแกะเข้าคอก" },
  { f: "ramen", t: "กินราเมงที่ตรอกโคมแดง" },
];

const day = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("th-TH", { day: "numeric", month: "short", timeZone: "UTC" });

export default function Home() {
  return (
    <div className="gx">
      <section className="hm-hero" aria-labelledby="gx-h">
        {TEASER_URL ? (
          <video autoPlay muted loop playsInline preload="metadata" poster="/img/game/hero-town.jpg" aria-hidden="true">
            <source src={TEASER_URL} type="video/mp4" />
          </video>
        ) : (
          <picture>
            <source media="(max-width:759px)" srcSet="/img/game/hero-town-m.webp" />
            <img src="/img/game/hero-town.jpg" width={1920} height={1080} alt="น้องเชาเชาแลบลิ้นสีม่วงบนฟุตบาทกลางเมือง มีชาวเมืองเดินผ่านไปมา" fetchPriority="high" />
          </picture>
        )}
        <div className="hm-hero-in">
          <h1 id="gx-h">ChowChowStory<span>Live Simulator</span></h1>
          <p>เลี้ยงน้องเชาเชาในเมืองริมทะเลที่ชาวเมืองมีชีวิตของตัวเอง เล่นฟรีบนเว็บ ไม่ต้องติดตั้ง</p>
          <div className="hm-go">
            <Link href={PLAY_HREF} className="gx-play">เล่นเกมเลย</Link>
            <a href="#new">ดูของใหม่ใน {GAME_VERSION}</a>
          </div>
          <small>เล่นบนคอมพิวเตอร์ Windows และ Mac ด้วยคีย์บอร์ดหรือจอยเกม</small>
          <small className="gx-pconly">มือถือและแท็บเล็ตยังเล่นไม่ได้ เปิดเว็บนี้บนคอมแล้วกดเล่นเกมนะ</small>
        </div>
      </section>

      <section className="gx-sec hm-sec" id="new">
        <h2>ช่วงนี้เพิ่มอะไรเข้ามาบ้าง</h2>
        <div className="hm-new">
          {NEW.map((h, i) => (
            <article key={h.f}>
              <GamePic f={h.f} alt="" sizes={i < 2 ? "(min-width:960px) 570px, 100vw" : "(min-width:960px) 280px, (min-width:600px) 50vw, 38vw"} />
              <div><Link href={`/updates/#${h.v}`} aria-label={`อ่านรายละเอียด ${h.v}`}>{h.v}</Link><h3>{h.t}</h3><p>{h.d}</p></div>
            </article>
          ))}
        </div>
        <Link href="/gallery/#new" className="gx-more">ดูภาพของใหม่ทั้งหมด ›</Link>
      </section>

      <section className="gx-sec hm-sec">
        <h2>หนึ่งวันในเมือง</h2>
        <p className="gx-lead">นาฬิกาในเกมเดินตลอด ชาวเมือง สัตว์ และร้านค้ามีเวลาของตัวเอง ออกไปตอนไหนก็เจอไม่เหมือนกัน</p>
        <ol className="hm-day">
          {DAY.map((x) => (
            <li key={x.h}>
              <time>{x.h}</time>
              <GamePic f={x.f} alt="" sizes="(min-width:960px) 380px, 78vw" />
              <h3>{x.t}</h3><p>{x.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="gx-sec hm-sec">
        <h2>แล้วยังมีให้เล่นอีก</h2>
        <div className="hm-do">
          {DO.map((x) => (
            <Link key={x.f} href="/features/"><GamePic f={x.f} alt="" sizes="(min-width:960px) 280px, 50vw" /><span>{x.t}</span></Link>
          ))}
        </div>
        <Link href="/features/" className="gx-more">ดูระบบทั้งหมดในเกม ›</Link>
      </section>

      <section className="gx-sec hm-sec">
        <h2>บันทึกการอัปเดต</h2>
        <div className="hm-log">
          {UPDATES.slice(0, 6).map((u) => (
            <Link key={u.v} href={`/updates/#${u.v}`}>
              <b>{u.v}</b><span>{u.title}</span><small>{day(u.date)} · {u.items.length} รายการ</small>
            </Link>
          ))}
        </div>
        <Link href="/updates/" className="gx-more">อ่านย้อนหลังทุกเวอร์ชัน ›</Link>
      </section>

      <section className="hm-about">
        <img src="/img/main.png" alt="" loading="lazy" />
        <div>
          <h2>ทำโดยคนที่เคยเลี้ยงเชาเชาจริง</h2>
          <p>ท่าทาง นิสัย ขนฟู และลิ้นสีม่วงของน้องในเกม ถอดแบบมาจากเชาเชาตัวจริง</p>
          <Link href={PLAY_HREF} className="gx-play">พาน้องออกไปเดินเล่น</Link>
        </div>
      </section>

      <GameFooter />
    </div>
  );
}
