"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GamePic from "@/components/GamePic";
import { CATS, SHOTS, type Cat } from "@/lib/gallery";

type Pick = "all" | "new" | Cat;
const has = (p: Pick) => SHOTS.filter((s) => (p === "all" ? true : p === "new" ? !!s.v : s.c.includes(p)));
const TABS: { id: Pick; n: string }[] = [{ id: "new", n: "มาใหม่" }, { id: "all", n: "ทั้งหมด" }, ...CATS];

export default function Gallery() {
  const [tab, setTab] = useState<Pick>("new");
  const [at, setAt] = useState(-1);
  const box = useRef<HTMLDialogElement>(null);
  const list = useMemo(() => has(tab), [tab]);
  const s = list[at];
  const big = (i: number) => i % 9 === 0 && i < list.length - 2;

  // ลิงก์ตรงเข้าหมวดได้ เช่น /gallery/#animal
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1); const t = TABS.find((x) => x.id === h); t && setTab(t.id); };
    read(); addEventListener("hashchange", read); return () => removeEventListener("hashchange", read);
  }, []);
  const go = useCallback((d: number) => setAt((i) => (i < 0 ? i : (i + d + list.length) % list.length)), [list.length]);
  useEffect(() => {
    const d = box.current; if (!d) return;
    if (at >= 0 && !d.open) d.showModal(); if (at < 0 && d.open) d.close();
  }, [at]);

  return (
    <>
      <div className="gl-tabs" role="group" aria-label="เลือกหมวดภาพ">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-pressed={tab === t.id}
            onClick={() => { setTab(t.id); history.replaceState(null, "", "#" + t.id); }}>
            {t.n} <small>{has(t.id).length}</small>
          </button>
        ))}
      </div>
      <div className="gl-grid">
        {list.map((x, i) => (
          <a key={x.f} href={`/img/game/${x.f}.jpg`} className={big(i) ? "gl-shot big" : "gl-shot"}
            onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); setAt(i); }}>
            <GamePic f={x.f} alt="" eager={i < 3}
              sizes={big(i) ? "(min-width:960px) 780px, 100vw" : "(min-width:960px) 380px, (min-width:600px) 50vw, 100vw"} />
            <span>{x.t}{x.v && <b>{x.v}</b>}</span>
          </a>
        ))}
      </div>
      <dialog ref={box} className="gl-box" aria-label="ดูภาพขนาดใหญ่" onClose={() => setAt(-1)}
        onClick={(e) => { if (e.target === e.currentTarget) setAt(-1); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}>
        {s && (
          <figure>
            <img src={`/img/game/${s.f}.jpg`} alt={s.t} width={1280} height={720} />
            <figcaption><span>{s.t}</span><small>{at + 1} / {list.length}</small></figcaption>
          </figure>
        )}
        <button type="button" className="gl-prev" aria-label="ภาพก่อนหน้า" onClick={() => go(-1)}>‹</button>
        <button type="button" className="gl-next" aria-label="ภาพถัดไป" onClick={() => go(1)}>›</button>
        <button type="button" className="gl-x" aria-label="ปิด" onClick={() => setAt(-1)}>✕</button>
      </dialog>
    </>
  );
}
