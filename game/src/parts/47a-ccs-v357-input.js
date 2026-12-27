  // ===== v357: ปุ่มบนจอตามเครื่องที่ผู้เล่นใช้จริง — หยิบจอยขึ้นปุ่มจอย กลับมาพิมพ์ขึ้นปุ่มคีย์บอร์ด สลับทันทีทุกหน้า =====
  // เขียนในข้อความด้วย [[ชื่อปุ่ม]] แล้วแสดงผ่าน kyH (HTML) หรือ kyDOM (ข้อความที่อยู่บนจอแล้ว)
  function kyTable() {
    // ชื่อ: [คีย์บอร์ด, จอย (A B X Y = ปุ่มสี · อื่น ๆ = ป้ายเทา)]
    return kyTable.t ??= {
      space: ["Space", "A"], ok: ["Enter", "A"], esc: ["Esc", "B"], act: ["F", "A"], jump: ["Space", "X"], dress: ["", "Y"], cam: ["C", "Y"],
      left: ["←", "◀"], right: ["→", "▶"], up: ["↑", "▲"], down: ["↓", "▼"], lr: ["← →", "◀ ▶"], ud: ["↑ ↓", "▲ ▼"], arrows: ["← → ↑ ↓", "L"],
      run: ["↑", "RT"], brake: ["↓", "LT"], runT: ["Shift", "RT"], sniff: ["N", "LT"], quest: ["C", "⧉"], bag: ["B", "☰"], cat: ["Q E", "LB RB"], dir: ["← ↑ ↓ →", "▲ ▼ ◀ ▶"], page: ["PgUp PgDn", "LT RT"], sort: ["R", "Y"], off: ["X", "X"], qty: ["− +", "LT RT"], qm: ["−", "LT"], qp: ["+", "RT"], rot: ["ลากเมาส์", "R"], lb: ["Q", "LB"], rb: ["E", "RB"], zoom: ["+ −", "LB RB"], walk: ["W A S D", "L"], look: ["เมาส์ · Q E", "R"], look2: ["← → ↑ ↓ / เมาส์", "L"], aim: ["เมาส์ / ← → ↑ ↓", "L"], hold: ["คลิก / Space", "A"], item: ["1–9 / Z X", "◀ ▶"], itemx: ["กดซ้ำ", "▼"], photo: ["P", ""], poop: ["", "▲"], view: ["V", "R3"],
      a: ["A", "A"], x: ["X", "X"], y: ["Y", "Y"], pkhi: ["Q W E", "↖ ▲ ↗"], pklo: ["A S D", "◀ ▼ ▶"],
    };
  }
  function kyOne(k) {
    const t = kyTable()[k]; if (!t) return "[" + k + "]"; const kb = t[0] ? t[0].split(" ").map((s) => /^[·/]$/.test(s) ? "<u>" + s + "</u>" : "<kbd>" + s + "</kbd>").join("") : "", pd = t[1] ? t[1].split(" ").map((s) => '<b class="xb' + (/^[ABXY]$/.test(s) ? " x" + s : /^[LR]$/.test(s) ? " xS" : /^[◀▶▲▼↖↗]$/.test(s) ? " xD" : " xP") + '">' + s + "</b>").join("") : "";
    return '<i class="ky"><span class="kk">' + (kb || pd) + '</span><span class="kp">' + (pd || kb) + "</span></i>";
  }
  const kyH = (s) => String(s).replace(/\[\[(\w+)\]\]/g, (_, k) => kyOne(k));
  function kyDOM(root) {
    if (!root || !root.textContent.includes("[[")) return root; const w = document.createTreeWalker(root, 4), L = []; for (let n; (n = w.nextNode());) n.data.includes("[[") && L.push(n);
    for (const n of L) { const f = document.createDocumentFragment(); n.data.split(/(\[\[\w+\]\])/).forEach((s) => { const m = /^\[\[(\w+)\]\]$/.exec(s); if (m) { const t = document.createElement("template"); t.innerHTML = kyOne(m[1]); f.append(t.content); } else s && f.append(s); }); n.replaceWith(f); } return root;
  }
  // ตรวจเครื่องที่ใช้ล่าสุด: ขยับ/กดจอยจริงเท่านั้นถึงเปลี่ยนเป็นจอย (เสียบทิ้งไว้เฉย ๆ ไม่นับ)
  const kyIn = { pad: !1, id: "", ax: [] };
  function kyMode(p) { if (kyIn.pad === p) return; kyIn.pad = p; document.body.classList.toggle("pad", p); }
  function kySense() {
    const gp = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.connected); if (!gp) return void kyMode(!1);
    let on = gp.buttons.some((b) => b.pressed || b.value > .5); gp.axes.forEach((v, i) => { if (Math.abs(v) > .45 && Math.abs(v - (kyIn.ax[i] ?? 0)) > .12) on = !0; if (on || Math.abs(v) < .45) kyIn.ax[i] = v; }); on && kyMode(!0);
  }
  addEventListener("keydown", (e) => { e.isTrusted && !/^(F\d+|Meta|Alt|Control|PrintScreen)$/.test(e.key) && kyMode(!1); }, !0);
  addEventListener("keydown", (e) => { const d = { Equal: -1, NumpadAdd: -1, Minus: 1, NumpadSubtract: 1 }[e.code]; if (!d || !j.started || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? "") || C0() || ccsMoreOpen()) return; ccsZoomBy(d * (e.repeat ? .7 : 1.4)); });   // v369: ปุ่ม + − ซูมกล้อง (คำใบ้บอกไว้แต่เดิมกดแล้วไม่มีอะไรเกิดขึ้น)
  addEventListener("pointerdown", (e) => { e.isTrusted && kyMode(!1); }, !0); addEventListener("gamepadconnected", () => { document.hidden || kyMode(!0); }); addEventListener("gamepaddisconnected", () => kyMode(!1));
