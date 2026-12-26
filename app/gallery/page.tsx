import type { Metadata } from "next";
import Link from "next/link";
import { GameFooter } from "@/components/Chrome";
import { PLAY_HREF, TEASER_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "แกลเลอรีเกม",
  description: "ภาพและวิดีโอจากในเกม ChowChowStory Live Simulator น้องเชาเชาบนชายหาด ในเมือง งานวัดกลางคืน รถไฟเหาะ ฟุตบอล ในบ้าน และที่ร้านกรูมมิ่ง",
  alternates: { canonical: "/gallery/" },
};

const SHOTS = [
  { f: "seafood-bar", t: "ร้านลุงทะเล ซีฟู้ดบาร์แบบโมเดิร์น" },
  { f: "camp-night", t: "แคมป์ไฟยามค่ำที่ลานแคมป์เชาเชา" },
  { f: "camp-day", t: "ทางเข้าลานแคมป์เชาเชา" },
  { f: "grass-sled", t: "แข่งสไลเดอร์เนินหญ้าบนกล่องกระดาษ" },
  { f: "alley-night", t: "ตรอกโคมแดงยามค่ำ" },
  { f: "ramen", t: "เชฟลวกเส้นที่ร้านราเมง" },
  { f: "sticker-booth", t: "ตู้สติกเกอร์น้องเชา" },
  { f: "cinema-night", t: "หนังกลางแปลง นักแสดงคือน้องเชา" },
  { f: "bakery-shop", t: "ร้านขนมปังลุงปั้มกับเตาอบอิฐ" },
  { f: "farm-sheep", t: "แกะขนฟูในฟาร์มท้ายเมือง" },
  { f: "farm-view", t: "ฟาร์มท้ายเมือง โรงนาแดงกับทุ่งทานตะวัน" },
  { f: "mini-golf", t: "มินิกอล์ฟ 9 หลุม มองเห็นทะเล" },
  { f: "dog-onsen", t: "แช่ออนเซ็นชมสวนไผ่" },
  { f: "spa-lobby", t: "ล็อบบี้ Dog Spa" },
  { f: "fountain-night", t: "น้ำพุกลางลานยามค่ำ" },
  { f: "coco-bar", t: "ร้านมะพร้าว & ผลไม้ปั่น" },
  { f: "charcoal-grill", t: "ครัวเตาถ่านยามค่ำ" },
  { f: "chicken-stall", t: "ไก่ย่างป้าอู้ด" },
  { f: "meadow", t: "ทุ่งหญ้าและต้นไม้เปลี่ยนสี" },
  { f: "beach-home", t: "บ้านไม้ชายทะเลของข้าวต้ม" },
  { f: "home-kitchen", t: "ครัวในบ้าน มองเห็นทะเลจากหน้าต่าง" },
  { f: "home-night", t: "บ้านข้าวต้มยามค่ำ เปิดไฟอุ่นทั้งหลัง" },
  { f: "autumn", t: "เดินเล่นข้างสนามฟุตบอล ใต้ต้นไม้หลากสี" },
  { f: "arena-agility", t: "แข่งวิ่งผ่านอุปสรรค ลงจากเนิน A-Frame" },
  { f: "arena-swim", t: "แข่งว่ายน้ำ 6 ลู่ รุ่นมาสเตอร์" },
  { f: "arena-podium", t: "รับถ้วยทองรุ่นมาสเตอร์" },
  { f: "trophy-cabinet", t: "ตู้โชว์ถ้วยรางวัลในบ้านน้อง" },
  { f: "secret-collar", t: "ปลอกคอราชันทองคำ ไอเท็มลับจากสนามแข่ง" },
  { f: "ride-wheel", t: "ทางเข้าชิงช้าสวรรค์ ซุ้มกุหลาบกับศาลาขายตั๋ว" },
  { f: "ride-fall", t: "สถานี THE FALL อิฐแดงกับเฟืองหมุน" },
  { f: "mart-front", t: "ถูกจัง! มาร์ท โฉมใหม่" },
  { f: "mart-night", t: "ถูกจัง! มาร์ท ยามค่ำ เปิดไฟทั้งร้าน" },
  { f: "mart-aisle", t: "ในร้านถูกจัง! ของแน่นทุกชั้น" },
  { f: "mart-snack", t: "ช่องของใช้กับบะหมี่ถ้วย" },
  { f: "mart-bento", t: "ตู้เบนโตะ ซูชิ และเครื่องดื่มเย็น" },
  { f: "howl-pov", t: "ห้อยขาที่ปากเหวบน SKY HOWL" },
  { f: "howl-photo", t: "รูปถ่ายตอนดิ่งบน SKY HOWL" },
  { f: "howl-park", t: "ขบวน SKY HOWL กับสวนสนุกในหุบเขา" },
  { f: "howl-gate", t: "ซุ้มขายตั๋ว SKY HOWL" },
  { f: "surf-bay", t: "ลอดอุโมงค์น้ำที่อ่าวคลื่นใหญ่" },
  { f: "surf-air", t: "พุ่งขึ้นจากยอดคลื่น ลอดห่วงทอง" },
  { f: "kitchen-menu", t: "เมนูครัวหน้าใหญ่ หมุนดูจานจริง" },
  { f: "lighthouse-isle", t: "เกาะประภาคารแบบใหม่" },
  { f: "waterfall-isle", t: "เกาะหน้าผาและน้ำตก" },
  { f: "beach-waves", t: "คลื่นลากฟองขึ้นหาดหน้าท่าเรือ" },
  { f: "beacon-game", t: "ส่องไฟประภาคารนำเรือเข้าฝั่ง" },
  { f: "hero", t: "ชายหาดกับประภาคารบนเกาะ" },
  { f: "pier-beach", t: "เดินเล่นริมหาดหน้าท่าเรือ" },
  { f: "town-village", t: "หมู่บ้าน 12 หลังริมถนนเส้นใหม่" },
  { f: "town-park", t: "สวนเชาเชากับน้ำพุกลางเมือง" },
  { f: "sunset", t: "พระอาทิตย์ตกริมหาดกับประภาคาร" },
  { f: "night", t: "ชิงช้าสวรรค์กับรถไฟเหาะ THE FALL ยามค่ำ" },
  { f: "coaster", t: "นั่งรถไฟเหาะขึ้นไปบนยอดราง มองเห็นทะเลทั้งอ่าว" },
  { f: "night-fair", t: "งานวัดกลางคืนที่ท่าเรือ" },
  { f: "band", t: "วงคลื่นครามเล่นสดบนเวที" },
  { f: "fish-scoop", t: "ซุ้มตักปลาคาร์ปกับปลาทอง" },
  { f: "job-board", t: "บอร์ดรับงานใกล้ชิงช้าสวรรค์" },
  { f: "swim", t: "ว่ายน้ำในทะเล มีเกาะน้ำตกอยู่ไกล ๆ" },
  { f: "football", t: "ฟุตบอล 2 ต่อ 2 กับเพื่อนเชาเชา" },
  { f: "stadium", t: "สนามฟุตบอลใหม่ อัฒจันทร์รอบสนามและป้ายจอ LED" },
  { f: "open-air-gym", t: "ยิมกลางแจ้ง CHOW FIT ชาวเมืองมาออกกำลังกาย" },
  { f: "dino-outfit", t: "แต่งชุดไดโนเสาร์เดินเล่นชายหาด" },
  { f: "vet-clinic", t: "ตรวจสุขภาพที่คลินิกหมอหมา" },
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
