import type { Metadata } from "next";
import { GameFooter } from "@/components/Chrome";
import { UPDATES } from "@/lib/updates";

export const metadata: Metadata = {
  title: "อัปเดตและประวัติเวอร์ชัน",
  description: "ข่าวสารและประวัติการอัปเดตเกม ChowChowStory Live Simulator ทุกเวอร์ชัน",
  alternates: { canonical: "/updates/" },
};

export default function Updates() {
  return (
    <div className="gx">
      <header className="gx-ph"><p className="gx-eb">ข่าวสาร</p><h1>อัปเดตเวอร์ชัน</h1><p className="gx-lead">ของใหม่และสิ่งที่แก้ในแต่ละเวอร์ชัน ใหม่สุดอยู่บน</p></header>
      <section className="gx-sec">
        <ol className="gx-log">
          {UPDATES.map((u) => (
            <li key={u.v} id={u.v}>
              <div className="gx-log-h"><b>{u.v}</b><time dateTime={u.date}>{new Date(u.date + "T12:00:00+07:00").toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })}</time></div>
              <h2>{u.title}</h2>
              <ul>{u.items.map((t) => <li key={t}>{t}</li>)}</ul>
            </li>
          ))}
        </ol>
      </section>
      <GameFooter />
    </div>
  );
}
