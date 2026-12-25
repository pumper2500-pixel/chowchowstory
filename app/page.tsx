import type { Metadata } from "next";
import Link from "next/link";
import { GameFooter } from "@/components/Chrome";
import { PLAY_HREF, TEASER_URL } from "@/lib/site";
import { GAME_VERSION, UPDATES } from "@/lib/updates";

// v215: หน้าแรก = หน้าแนะนำเกม ChowChowStory Live Simulator พร้อมปุ่มเล่นเกม
export const metadata: Metadata = {
  title: { absolute: "ChowChowStory · Chow Chow Live Simulator เกมเลี้ยงน้องเชาเชา 3D เล่นฟรีบนเว็บ" },
  description: "เกมเลี้ยงน้องเชาเชาในเมืองริมทะเลแบบ 3D เล่นฟรีบนเว็บด้วยคอมพิวเตอร์ (Windows · Mac) เดินเล่นชายหาด โต้คลื่น แข่งสุนัขชิงถ้วย แต่งตัว พาไปคลินิก อาบน้ำ และมีเพื่อนเชาเชาเดินตาม",
  alternates: { canonical: "/" },
};

const MENU = [
  { href: "/features/", label: "เกี่ยวกับเกม", icon: "✨" },
  { href: "/features/#contest", label: "สนามแข่ง · ถ้วยรางวัล", icon: "🏆" },
  { href: "/features/#activities", label: "กิจกรรมในเกม", icon: "🎯" },
  { href: "/updates/", label: "อัปเดตเวอร์ชัน", icon: "📰" },
  { href: "/gallery/", label: "แกลเลอรีเกม", icon: "🖼️" },
  { href: "/guide/", label: "วิธีเล่น", icon: "🕹️" },
  { href: "/contact/", label: "ชุมชนผู้เล่น · แจ้งบั๊ก", icon: "💬" },
];

// ของใหม่ในเวอร์ชันล่าสุด (ภาพจากเกมจริง) — แก้ทุกครั้งที่มีของเด่นใหม่
const NEW = [
  { img: "seafood-bar", t: "ร้านลุงทะเลโฉมใหม่", d: "ซีฟู้ดบาร์โมเดิร์น ตู้ปลาเต็มผนัง แท่นน้ำแข็งอาหารทะเลสด และไฟนีออนรูปปลา" },
  { img: "camp-night", t: "ลานแคมป์เชาเชา", d: "ย่างมาร์ชเมลโลว์ นอนดูดาวขอพร และรับงานดมกลิ่นตามหาของหาย" },
  { img: "grass-sled", t: "สไลเดอร์เนินหญ้า", d: "นั่งกล่องกระดาษแข่งลงเนิน 4 ตัว เหินจากทางลาด เก็บกระดูกระหว่างทาง" },
  { img: "alley-night", t: "ตรอกโคมแดง", d: "ร้านราเมง ตู้สติกเกอร์ที่เก็บรูปลงเครื่องได้ และหนังกลางแปลง 3 เรื่อง" },
  { img: "farm-sheep", t: "ฟาร์มต้อนแกะ", d: "แกะขนฟู 8 ตัว ต้อนเข้าคอกแข่งกับเวลา" },
  { img: "mini-golf", t: "มินิกอล์ฟ 9 หลุม", d: "ใช้จมูกดันลูกผ่านกังหันลม ภูเขาไฟ และซุ้มหอระฆัง" },
  { img: "dog-onsen", t: "Dog Spa กับห้องออนเซ็น", d: "แช่น้ำร้อนมีผ้าขนหนูบนหัว ส้มยูซุลอยรอบตัว ชมสวนไผ่" },
  { img: "fountain-night", t: "น้ำพุดนตรี", d: "น้ำพุสามชั้นกลางลาน กดเริ่มโชว์ได้ กลางคืนไฟหลากสี" },
  { img: "band", t: "เวทีวงคลื่นครามใหม่", d: "โค้งเวทีไฟวิ่ง จอหลังเวที และสปอตไลต์ตามเพลง" },
  { img: "mart-front", t: "ถูกจัง! มาร์ท โฉมใหม่", d: "ป้ายไฟกะพริบ ตู้ปลาหน้าร้าน โคมแดง และบอลลูนน้องเชายักษ์บนหลังคา" },
  { img: "mart-aisle", t: "ของแน่นกว่า 8,000 ชิ้น", d: "ชั้นสูงทางเดินวงกต ป้ายราคาเขียนมือเต็มเพดาน ตู้เบนโตะ ตู้แช่ และกระบะตุ๊กตา" },
  { img: "howl-pov", t: "SKY HOWL รถไฟเหาะห้อยขา", d: "ราง 2.7 กม. สูง 95 เมตร ค้างที่ปากเหวแล้วดิ่งลงเกือบตั้งฉาก เห็นอุ้งเท้าน้องห้อยเหนือราง" },
  { img: "howl-photo", t: "ชาวเมืองขึ้นด้วยทั้งขบวน", d: "ชูมือตอนดิ่ง มีรูปถ่ายให้ดูตอนจบพร้อมความเร็วและแรง G" },
  { img: "howl-park", t: "สวนสนุกในหุบเขา", d: "ชิงช้าสวรรค์ ม้าหมุน บอลลูน ทะเลสาบ และป่าหลากสีใต้ราง" },
  { img: "surf-bay", t: "โต้คลื่นยักษ์กลางทะเลเปิด", d: "ขี่ไปทางไหนก็ได้ คลื่นก่อตัวให้เห็นแต่ไกล ลอดอุโมงค์น้ำแล้วพุ่งขึ้นฟ้า" },
  { img: "surf-air", t: "ลอยเหนือยอดคลื่น เล่นท่ากลางอากาศ", d: "หมุนตัว ตีลังกา จับกระดาน ลอดห่วงทอง ต่อคอมโบให้ยาวที่สุด" },
  { img: "kitchen-menu", t: "เมนูครัวหน้าใหญ่", d: "เลือกสูตร ดูวัตถุดิบที่ขาด และหมุนดูอาหารจริงทั้ง 7 จานก่อนลงมือทำ" },
  { img: "grill-menu", t: "ครัวเตาถ่านและร้านขนมปัง", d: "สเต๊กลายตะแกรง เนื้อตุ๋นหม้อดิน เพรทเซล วาฟเฟิล ปั้นใหม่ทั้งร้านให้เหมือนของจริง" },
  { img: "xmas-tree", t: "ต้นคริสต์มาสกลางเมือง", d: "กิ่งสนหนาแน่น หิมะ ริบบิ้น ลูกแก้ว คุกกี้กระดูก และกองของขวัญ กลางคืนไฟส่องอุ่นทั้งต้น (ถึง 27 ธันวาคม)" },
  { img: "sailboat", t: "เรือสองลำที่เกาะประภาคาร", d: "เรือใบไม้และเรือพายปั้นใหม่ โคลงตามคลื่นจริง กลางคืนมีไฟ" },
  { img: "rain-drops", t: "หยดน้ำฝนเกาะรถและกระจก", d: "ฝนตกแล้วเห็นหยดน้ำเป็นเม็ด บางเม็ดไหลลง และชาวเมืองกางร่มคันใหญ่คลุมหัว" },
  { img: "meadow", t: "หญ้าและต้นไม้ใหม่ทั้งเมือง", d: "หญ้าใบจริงพลิ้วตามลม แหวกตอนน้องเดินผ่าน ต้นไม้เปลี่ยนสี มะพร้าว ดอกไม้ และผีเสื้อ" },
  { img: "beach-home", t: "บ้านไม้ชายทะเลหลังใหม่", d: "ระเบียงรอบบ้าน เปลญวน ซุ้มเฟื่องฟ้า ปล่องไฟหิน กลางคืนไฟอุ่นทั้งหลัง" },
  { img: "home-kitchen", t: "ครัวในบ้าน วิวทะเล", d: "เตาอบ อ่างล้าง ตู้เย็น และโต๊ะกลางครัว ทำเมนูพิเศษให้น้องได้ในบ้านเลย" },
  { img: "town-park", t: "สวนเชาเชา กลางเมือง", d: "น้ำพุใหญ่อยู่กลางสวน มีสนามเด็กเล่น ลานปิกนิก ศาลา ทางเดินดอกไม้ และซากุระ" },
  { img: "town-village", t: "หมู่บ้าน 12 หลังที่มีคนอยู่จริง", d: "เจ้าของบ้านเปิดประตูเดินไปขึ้นรถ ขับออกไปทำงาน เย็นขับกลับมาจอดหน้าบ้าน" },
  { img: "arena-agility", t: "แข่งวิ่งผ่านอุปสรรค", d: "กระโดดรั้ว ลอดห่วง มุดอุโมงค์ ซิกแซกเสา แข่งเวลากับอีก 7 ตัวต่อหน้าคนดูเต็มสนาม มี 4 รุ่น" },
  { img: "arena-swim", t: "แข่งว่ายน้ำ 6 ลู่", d: "กระโดดน้ำ ว่ายให้ตรงจังหวะ เร่งสปรินต์ และกลับตัวที่ขอบสระ" },
  { img: "arena-podium", t: "แท่นรับรางวัลและถ้วยทอง", d: "ชนะแล้วได้เงินรางวัล เหรียญ และถ้วยทอง 8 ใบไม่ซ้ำแบบ ยิ่งรุ่นสูงถ้วยยิ่งใหญ่" },
  { img: "trophy-cabinet", t: "ตู้โชว์ถ้วยในบ้าน", d: "ถ้วยทองที่ได้ไปตั้งในตู้กระจกที่บ้านน้องเอง" },
  { img: "secret-collar", t: "ไอเท็มลับ 3 ชิ้น", d: "หาซื้อไม่ได้ ต้องชนะเท่านั้น ชิ้นสุดท้ายเดินแล้วมีรอยเท้าทอง" },
  { img: "beacon-game", t: "ส่องไฟนำเรือเข้าฝั่ง", d: "ใช้ไฟประภาคารนำเรือหลบโขดหิน เก็บเหรียญ แล้วพาเข้าท่า" },
  { img: "beach-waves", t: "คลื่น ฝน และเกาะใหม่", d: "คลื่นลากฟองบนทราย ฝนมีแอ่งน้ำ เกาะประภาคารและเกาะน้ำตกทำใหม่" },
];

const HL = [
  { img: "hero", t: "เมืองริมทะเล 3D", d: "ชายหาด ท่าเรือ ประภาคาร ย่านร้านค้า สวนสนุก เดินไปได้ทั่วเมือง" },
  { img: "home", t: "เพื่อนเชาเชาที่มีชีวิต", d: "เดินตาม เฝ้าบ้าน เล่นของเล่น กินข้าวเอง และเล่นไล่จับกับน้อง" },
  { img: "bath", t: "ดูแลน้องเหมือนจริง", d: "แช่ออนเซ็นและอาบน้ำที่ Dog Spa ชั่งน้ำหนัก ตรวจสุขภาพ ฉีดวัคซีนที่คลินิก" },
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

      <section className="gx-sec" id="new">
        <h2>มีอะไรใหม่ในเกม</h2>
        <p className="gx-lead">{UPDATES[0].title}</p>
        <div className="gx-cards">
          {NEW.map((h) => (
            <article key={h.img} className="gx-card">
              <img src={`/img/game/${h.img}.jpg`} alt={h.t} loading="lazy" />
              <div><h3>{h.t}</h3><p>{h.d}</p></div>
            </article>
          ))}
        </div>
        <Link href={`/updates/#${GAME_VERSION}`} className="gx-more">อ่านทุกอย่างที่เพิ่มใน {GAME_VERSION} ›</Link>
      </section>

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
