  // v288: ของเล่นใหม่ 4 ชิ้นในร้านเพ็ทช็อป (โมเดล GLB ที่พี่ปั๊มส่งมา · โหลดแยกจากไฟล์เกมหลัก)
  //   spike = ลูกบอลหนามบีบมีเสียง · croc = จระเข้ยางกัดแทะ · kong = คองยางแดงยัดขนม · pizza = ชุดตุ๊กตาพิซซ่า
  var CCS_TOYS2 = {
    spike: { f: "spikeball.glb", name: "ลูกบอลหนามบีบมีเสียง", emo: "🔵", price: 80, tag: "+15💪 ผูกพัน +3 · บีบดังปี๊บ", kind: "squeak" },
    croc: { f: "croc.glb", name: "จระเข้ยางกัดแทะ", emo: "🐊", price: 120, tag: "+20💪 ขัดฟัน", kind: "chew", color: 0x5f9e4a },
    kong: { f: "kong.glb", name: "คองยางแดงยัดขนม", emo: "🔴", price: 110, tag: "+15💪 +10🍖 · กัดแทะ", kind: "chew" },
    pizza: { f: "pizzaset.glb", name: "ชุดตุ๊กตาพิซซ่า", emo: "🍕", price: 180, tag: "ตุ๊กตา+บอล+กระดูก · +20💪 ผูกพัน +5", kind: "plush" },
  };
  var ccsToys2Req = null;
  function ccsToys2Load() {
    if (ccsToys2Req) return ccsToys2Req;
    return (ccsToys2Req = Promise.all(
      Object.entries(CCS_TOYS2).map(([id, d]) =>
        Po("/farm/toys/" + d.f)
          .then((g) => {
            let s = g.scene;
            s.traverse((m) => {
              if (!m.isMesh) return;
              ((m.castShadow = !0), (m.receiveShadow = !0));
              if (d.color != null) {
                m.material = m.material.clone();
                (m.material.color.setHex(d.color), (m.material.roughness = 0.55), (m.material.metalness = 0));
              }
            });
            ((s.name = "toy2_" + id), (vp["toy2_" + id] = s));
          })
          .catch((e) => console.warn("toy2", id, e)),
      ),
    ));
  }
  // โหลดล่วงหน้าหลังเกมเริ่ม (รวม ~600KB) ให้เมนูร้าน/ของที่คาบมีโมเดลพร้อม
  setTimeout(() => ccsToys2Load(), 6000);
  function ccsToys2Wares() {
    ccsToys2Load();
    return Object.entries(CCS_TOYS2)
      .filter(([id]) => ze("toy2_" + id))
      .map(([id, d]) => ({
        key: "toy:" + id,
        label: `${d.name} ${d.emo} (${d.tag})`,
        price: d.price,
        make: () => je("toy2_" + id, id === "pizza" ? 0.62 : id === "croc" ? 0.6 : 0.42),
      }));
  }
  // ผลของเล่น (เรียกจาก ccsItemFx) · คืน true = จัดการแล้ว
  function ccsToys2Fx(e) {
    let id = e.startsWith("toy:") ? e.slice(4) : "",
      d = CCS_TOYS2[id];
    if (!d) return !1;
    let en = (v) => (z.energy = Math.min(100, z.energy + v));
    j.score += 5;
    if (id === "spike") (en(15), ccsBondAdd(3, "play"), ccsToySfx(e, "shake"), De("🔵 บีบดังปี๊บ ๆ น้องตื่นเต้นใหญ่! +15💪 ผูกพัน +3", 1800));
    else if (id === "croc") (en(20), ccsToySfx(e, "chew"), De("🐊 กัดแทะจระเข้ยาง เคี้ยวเพลินฟันสะอาด! +20💪", 1800));
    else if (id === "kong") (en(15), mi(10, 0), ccsToySfx(e, "chew"), De("🔴 แทะคองหาขนมข้างใน อร่อยด้วยสนุกด้วย! +15💪 +10🍖", 1900));
    else (en(20), ccsBondAdd(5, "play"), ccsToySfx(e, "shake"), De("🍕 กอดตุ๊กตาพิซซ่า สะบัดบอล แทะกระดูก! +20💪 ผูกพัน +5", 1900));
    return !0;
  }
  // เสียงของเล่น: บีบปี๊บ (ของเล่นมีเสียง/ตุ๊กตา) · กึก ๆ (ยางกัดแทะ)
  var squeak344, squeakAt344=-1;
  function biteSound344(k){
    if(k!=="toy:spike"&&k!=="plush:plush_police")return false;
    const c=_i();if(!c||c.currentTime-squeakAt344<.31)return true;
    const at=squeakAt344=c.currentTime;
    (squeak344??=fetch("squeak344.mp3").then(r=>r.arrayBuffer()).then(b=>c.decodeAudioData(b)))
      .then(buffer=>{
        if(at!==squeakAt344||c.currentTime-at>.6||document.hidden)return;
        const node=c.createBufferSource(),g=c.createGain();
        node.buffer=buffer;g.gain.value=.44;node.connect(g);g.connect(c.destination);
        const [start,len]=[[.17,.22],[.76,.24],[1.46,.45],[2.42,.25],[2.95,.52],[3.76,.58]][Math.floor(Math.random()*6)];
        node.start(0,start,len);
      }).catch(()=>{squeak344=null});
    return true;
  }
  function ccsToySfx(k, a) {
    if(k==="toy:spike"||k==="plush:plush_police"){
      if(a==="shake"||a==="chew")biteSound344(k);
      return;
    }
    let d = CCS_TOYS2[(k ?? "").replace(/^toy:/, "")] ?? (k === "toy:squeak" ? { kind: "squeak" } : null);
    if (!d || (a !== "shake" && a !== "chew" && a !== "pounce")) return;
    let c = _i();
    if (!c) return;
    let t0 = c.currentTime,
      out = c.createGain();
    ((out.gain.value = 0.16), out.connect(c.destination));
    let beep = (t, f0, f1, dur, type) => {
      let o = c.createOscillator(),
        g = c.createGain();
      ((o.type = type), o.frequency.setValueAtTime(f0, t), o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7));
      (g.gain.setValueAtTime(0.0001, t), g.gain.exponentialRampToValueAtTime(1, t + 0.012), g.gain.exponentialRampToValueAtTime(0.0001, t + dur));
      (o.connect(g), g.connect(out), o.start(t), o.stop(t + dur + 0.02));
    };
    if (d.kind === "chew") for (let i = 0; i < 3; i++) beep(t0 + i * 0.16, 190 - i * 15, 90, 0.07, "square");
    else {
      let n = d.kind === "plush" ? 1 : 2;
      for (let i = 0; i < n; i++) beep(t0 + i * 0.2, 1500, 2400, 0.14, "sine");
    }
  }
