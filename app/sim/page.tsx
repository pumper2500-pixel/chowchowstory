"use client";
import { GAME_VERSION } from "@/lib/updates";
import { useOwner } from "@/lib/use-owner";


import { useCallback, useEffect, useRef, useState } from "react";
import { useGame } from "@/lib/game";
import { supabase } from "@/lib/supabase";

// Chow Chow Live Simulator: ฝังเกมเมืองเชาเชา 3D (/farm/) ไว้ในแอป
const MODES = [
  { id: "farm", src: "/farm/", label: "🏡 เมืองเชาเชา 3D" },
] as const;

export default function SimPage() {
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("farm");
  const cur = MODES.find((m) => m.id === mode)!;
  const { session } = useGame();
  const [requested, setRequested] = useState<boolean | null>(null);
  const status = useOwner();
  const [message, setMessage] = useState("");
  // v332: เกมเล่นบนคอมเท่านั้น — มือถือ/แท็บเล็ตเห็นหน้าบอกให้เปิดบนคอมแทน (ไม่โหลดเกม 3D ที่หนัก)
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const ua = navigator.userAgent;
    const ipad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    const touchOnly = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
    setMobile(/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini/i.test(ua) || ipad || touchOnly);
  }, []);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRequested(new URLSearchParams(location.search).get("admin") === "1");
  }, []);
  const canTest = status === "ok";
  const admin = canTest && requested === true;
  const switchMode = () => location.replace(admin ? "/sim/" : "/sim/?admin=1");
  const src = cur.id === "farm" ? `${cur.src}?v=${GAME_VERSION}` : cur.src;
  // ส่งขอบรอยบาก (safe area) ให้เกมใน iframe — ใน iframe อ่านค่าเองไม่ได้ เกมเต็มจอแล้ว HUD จะได้ไม่จมใต้รอยบาก
  const frame = useRef<HTMLIFrameElement | null>(null);
  const bindFrame = useCallback((node: HTMLIFrameElement | null) => {
    frame.current = node;
    if (node && admin) {
      Object.defineProperty(node, "ccsOwnerFrame", {
        configurable: true,
        value: (caller: Window) => frame.current === node && node.contentWindow === caller
      });
    }
  }, [admin]);
  useEffect(() => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
    document.body.appendChild(probe);
    const send = () => { const cs = getComputedStyle(probe); const v = (x: string) => parseFloat(x) || 0;
      const T = v(cs.paddingTop), R = v(cs.paddingRight), B = v(cs.paddingBottom), L = v(cs.paddingLeft);
      // แนวตั้งที่หมุนเกม 90°: ขอบบนจอ (รอยบาก) = ซ้ายของเกม, ขอบล่าง (แถบโฮม) = ขวาของเกม
      const rot = matchMedia("(orientation: portrait) and (max-width: 600px)").matches;
      frame.current?.contentWindow?.postMessage(rot ? { type: "ccs-safe", l: T, r: B, t: R, b: L } : { type: "ccs-safe", t: T, r: R, b: B, l: L }, location.origin); };
    const iv = setInterval(send, 1500); addEventListener("resize", send); addEventListener("orientationchange", send); send();
    return () => { clearInterval(iv); removeEventListener("resize", send); removeEventListener("orientationchange", send); probe.remove(); };
  }, [src]);
  if (requested === null || mobile === null) return null;
  if (mobile && !requested) return (
    <main className="pc-only">
      <div className="box">
        <div className="ic" aria-hidden="true">🖥️🐾</div>
        <h1>เล่นบนคอมพิวเตอร์นะ</h1>
        <p>Chow Chow Live Simulator เป็นเกม 3D ที่ต้องใช้เครื่องแรง ตอนนี้เล่นได้บนคอมพิวเตอร์ (Windows · Mac) ด้วยคีย์บอร์ดหรือจอยเกม</p>
        <p>เปิด <b>chowchowstory.com</b> บนคอมแล้วกด PLAY NOW ได้เลย</p>
        <div className="btns">
          <button className="y" onClick={() => { navigator.clipboard?.writeText(location.origin + "/sim/").then(() => setCopied(true), () => setCopied(false)); }}>{copied ? "✅ คัดลอกลิงก์แล้ว" : "📋 คัดลอกลิงก์ไปเปิดบนคอม"}</button>
          <a className="g" href="/gallery/">🖼️ ดูภาพในเกม</a>
          <a className="g" href="/">← กลับหน้าแรก</a>
        </div>
      </div>
    </main>
  );
  if (requested && !admin) return (
    <main style={{maxWidth:420,margin:"8vh auto",padding:24}}>
      <h1>🛠️ แอดมินเกม</h1>
      {!session ? <form className="card" style={{display:"grid",gap:14,padding:20}} onSubmit={async e=>{
        e.preventDefault();
        if (busy) return;
        const fields = new FormData(e.currentTarget);
        setBusy(true);
        setMessage("");
        try {
          const {error} = await supabase.auth.signInWithPassword({
            email:String(fields.get("email")).trim(), password:String(fields.get("password"))
          });
          if (error) setMessage("เข้าสู่ระบบไม่สำเร็จ กรุณาตรวจสอบอีเมลและรหัสผ่าน");
        } catch { setMessage("เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง"); }
        finally { setBusy(false); }
      }}>
        <b>ใช้บัญชีเจ้าของเกมที่มีสิทธิ์แอดมิน</b>
        <input style={{padding:12,border:"1px solid #aaa",borderRadius:10}} aria-label="อีเมล" name="email" type="email" autoComplete="username" placeholder="อีเมล" required />
        <input style={{padding:12,border:"1px solid #aaa",borderRadius:10}} aria-label="รหัสผ่าน" name="password" type="password" autoComplete="current-password" placeholder="รหัสผ่าน" required />
        <button style={{background:"#ffd23f",color:"#241c15",padding:12,borderRadius:20}} disabled={busy}>{busy?"กำลังเข้าสู่ระบบ…":"เข้าเกมแบบแอดมิน"}</button>
        <span role="alert">{message}</span>
        <a href="/account/">จัดการบัญชี / ลืมรหัสผ่าน</a>
      </form> : !status ? <p>กำลังตรวจสิทธิ์…</p> : status === "error" ?
        <button onClick={()=>location.reload()}>ตรวจสิทธิ์ไม่สำเร็จ กดเพื่อลองใหม่</button> :
        <p>บัญชี {session.user.email} ยังไม่มีสิทธิ์แอดมิน · <a href="/account/">เปลี่ยนบัญชี</a></p>}
      <p style={{marginTop:20}}><a href="/sim/">กลับเข้าเกมแบบผู้เล่น</a></p>
    </main>
  );
  return (
    <div className="sim">
      <header className="sim-bar">
        <b>Chow Chow Live Simulator</b>
        <div className="sim-modes" role="tablist" aria-label="เลือกโลก">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="tab" aria-selected={m.id === mode} className={m.id === mode ? "on" : ""} onClick={() => setMode(m.id)}>{m.label}</button>
          ))}
          {canTest && <button type="button" aria-pressed={admin} onClick={switchMode}>
            {admin ? "กลับโหมดผู้เล่น" : "🛠️ Admin"}
          </button>}
          {!admin && <a className="sim-full" href="#fullscreen" onClick={e => {
            e.preventDefault();
            const game = frame.current;
            if (!game) return;
            if (game.requestFullscreen) void game.requestFullscreen().catch(() => game.focus());
            else game.focus();
          }} aria-label="เปิดเต็มจอ">⛶</a>}
        </div>
      </header>
      <a className="sim-exit" href="/" aria-label="ออกจากเกม">✕</a>
      {canTest && <button type="button" className="sim-exit" style={{marginTop:36,marginLeft:36}} aria-label={admin?"กลับโหมดผู้เล่น":"เข้า Admin"} onClick={switchMode}>{admin?"🎮":"🛠️"}</button>}
      <iframe ref={bindFrame} onLoad={() => setTimeout(() => dispatchEvent(new Event("resize")), 300)} key={cur.id + (admin ? "-a" : "")} className="sim-frame" src={src} title={`Chow Chow Live Simulator · ${cur.label}`} allow="fullscreen; autoplay; gamepad" />
    </div>
  );
}
