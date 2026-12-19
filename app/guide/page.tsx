import type { Metadata } from "next";
import Link from "next/link";
import { GameFooter } from "@/components/Chrome";
import { PLAY_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "วิธีเล่นและการควบคุม",
  description: "วิธีเล่นเกม ChowChowStory Live Simulator ปุ่มควบคุมบนคีย์บอร์ดและจอยเกม (เล่นบนคอมพิวเตอร์) พร้อมเคล็ดลับดูแลน้องเชาเชาในเกม",
  alternates: { canonical: "/guide/" },
};

const KEYS: [string, string, string, string][] = [
  ["เดิน", "W A S D / ลูกศร", "จอยซ้ายบนจอ", "สติ๊กซ้าย"],
  ["วิ่ง", "Shift ค้าง", "ปุ่มวิ่ง", "RT ค้าง · กด L3 สลับวิ่ง"],
  ["กระโดด", "Space / J", "ปุ่มกระโดด", "Ⓧ"],
  ["ทำสิ่งที่ปุ่มเหลืองบอก (คุย ซื้อ เข้าร้าน เล่น)", "F / Enter", "ปุ่มเหลือง", "Ⓐ"],
  ["ปิดเมนู", "Esc", "ปุ่ม ✕", "Ⓑ"],
  ["แต่งตัว", "—", "ปุ่มตู้เสื้อผ้า", "Ⓨ"],
  ["ดมกลิ่นหาของ", "N", "ปุ่มดมกลิ่น", "LT / R3"],
  ["ภารกิจ", "C", "ปุ่มภารกิจ", "Start"],
  ["กระเป๋าเป้", "B", "ปุ่มเป้", "D-pad ◀ ▶ เลือกของ"],
  ["ถ่ายรูป", "P", "ปุ่มกล้อง", "—"],
  ["หมุนกล้อง", "Q / E", "ลากนิ้วบนจอ", "สติ๊กขวา"],
  ["ซูมกล้อง", "ลูกกลิ้งเมาส์", "ปุ่ม + / −", "LB / RB"],
  ["รีเซ็ตกล้อง", "V / Home", "—", "—"],
  ["ขับถ่าย", "—", "ปุ่ม 💩", "Select"],
];

const TIPS = [
  ["🥣", "ให้อาหารและน้ำ", "ดูหลอดอิ่ม หิวน้ำ และพลังงาน ซื้ออาหารจากร้าน หรือกินที่ชามในบ้าน"],
  ["🛁", "รักษาความสะอาด", "เล่นซนแล้วตัวเลอะ พาไปอาบน้ำที่ร้านกรูมมิ่ง หรือลงเล่นน้ำทะเล"],
  ["🏥", "ตรวจสุขภาพ", "ไปคลินิกชั่งน้ำหนัก ตรวจร่างกาย ฉีดวัคซีน แล้วสะสมแสตมป์แลกรางวัล"],
  ["💩", "ขับถ่ายให้ถูกที่", "ใช้กระบะทรายหรือแผ่นรองซับในบ้าน ได้คะแนนมารยาท"],
  ["🐾", "สั่งเพื่อนเชาเชา", "เข้าไปใกล้เพื่อนแล้วกดปุ่มเหลือง เลือกเล่นไล่จับ เดินตาม เฝ้าบ้าน หรือลูบหัว"],
  ["😴", "พักผ่อน", "พลังงานน้อยแล้วน้องจะวิ่งช้า พากลับบ้านไปนอนที่เบาะ"],
];

export default function HowTo() {
  return (
    <div className="gx">
      <header className="gx-ph"><p className="gx-eb">คู่มือผู้เล่น</p><h1>วิธีเล่นและการควบคุม</h1><p className="gx-lead">เล่นได้ทั้งคีย์บอร์ด จอสัมผัส และจอยเกม (Xbox / PlayStation / จอยบลูทูธ)</p></header>
      <section className="gx-sec">
        <h2>เริ่มเล่น</h2>
        <ol className="gx-steps">
          <li>กด <Link href={PLAY_HREF}>PLAY NOW</Link> รอเกมโหลดครั้งแรกสักครู่ (ครั้งต่อไปเร็วขึ้น)</li>
          <li>กดเริ่ม แล้วพาน้องเดินไปรอบเมือง เดินใกล้คนหรือร้านแล้วจะมีปุ่มเหลืองขึ้นมา</li>
          <li>ความคืบหน้าบันทึกในเครื่องอัตโนมัติ สมัครสมาชิกฟรีเพื่อฝากรอยเท้าของน้องไว้ให้ผู้เล่นคนอื่นเห็น</li>
        </ol>
      </section>
      <section className="gx-sec">
        <h2>ปุ่มควบคุม</h2>
        <div className="gx-tbl-wrap">
          <table className="gx-tbl">
            <thead><tr><th>ทำอะไร</th><th>⌨️ คีย์บอร์ด</th><th>🎮 จอยเกม</th></tr></thead>
            <tbody>{KEYS.map((k) => <tr key={k[0]}>{k.filter((_, i) => i !== 2).map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className="gx-note">เกมนี้เล่นบนคอมพิวเตอร์ (Windows · Mac) ด้วยคีย์บอร์ดหรือจอยเกม ยังไม่รองรับมือถือและแท็บเล็ต เพราะเป็นเกม 3D ที่ต้องใช้เครื่องแรง</p>
      </section>
      <section className="gx-sec">
        <h2>เคล็ดลับดูแลน้อง</h2>
        <div className="gx-feats">
          {TIPS.map(([i, t, d]) => <div key={t} className="gx-feat"><i aria-hidden="true">{i}</i><div><h3>{t}</h3><p>{d}</p></div></div>)}
        </div>
      </section>
      <section className="gx-cta"><h2>ลองเลย</h2><Link href={PLAY_HREF} className="gx-play"><span aria-hidden="true">🎮</span> PLAY NOW</Link></section>
      <GameFooter />
    </div>
  );
}
