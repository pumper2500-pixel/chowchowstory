  // ===== v408: ChowChow Story NEWS — หอจอ OLED 4 ด้านกลางเมือง น้องข้าวต้มใส่สูทอ่านข่าว ตัดเข้าคลิปเหตุการณ์จริงของแต่ละข่าว =====
  const NWCAT = { sport: ["ข่าวกีฬา", "#0f7a4a", "#7dffb0"], pol: ["การเมืองเรื่องหมา ๆ", "#a32a3a", "#ffc2b8"], ent: ["บันเทิง", "#8a2c9a", "#ffbdf4"], var: ["วาไรตี้", "#c05a14", "#ffd79a"], real: ["เรื่องจริงน่ารู้", "#1c5fb4", "#a9dbff"], town: ["รอบเมืองเชาเชา", "#9a7418", "#ffe9a0"], wx: ["พยากรณ์อากาศ", "#1f7f9c", "#aef2ff"] };
  // [หมวด, พาดหัว, รายละเอียด, ชาวเมืองพูดถึง, เงื่อนไขออกอากาศ] · คลิป = /farm/news/nXX.mp4 ตามลำดับ
  const NEWS9_L = [
    ["town", "ลุงชัยโดนผึ้งตอมหมวก", "เจ้าตัวยืนยัน ผึ้งแค่แวะมาทักทาย หมวกกลิ่นน้ำผึ้งเอง", "ลุงชัยโดนผึ้งตอมอีกแล้ว เลิกใส่หมวกใบนั้นเถอะ"],
    ["pol", "สภาหมาลงมติ 9 ต่อ 1 เพิ่มขนมมื้อบ่าย", "เสียงเดียวที่ค้านคือแมว ซึ่งไม่ได้เป็นสมาชิกสภา", "เพิ่มขนมมื้อบ่ายตั้ง 9 ต่อ 1 ฉันเห็นด้วยนะ"],
    ["sport", "เนยสดวิ่งครบด่านใน 9 วินาที", "โค้ชเผยเคล็ดลับ มีไส้กรอกรออยู่ที่เส้นชัย", "วิ่ง 9 วินาทีเพราะไส้กรอก แหม เข้าใจเลย"],
    ["real", "เชาเชามีลิ้นสีน้ำเงินอมม่วง", "ตอนเกิดลิ้นเป็นสีชมพู แล้วค่อยเปลี่ยนสีตอนอายุราว 2 เดือน", "รู้ไหม ลิ้นเชาเชาตอนเกิดเป็นสีชมพูนะ"],
    ["ent", "วงคลื่นครามเปิดเพลงใหม่ \"อย่าเพิ่งหอน\"", "แฟนคลับสี่ขาหอนตามตั้งแต่ท่อนแรก", "เพลงใหม่ชื่ออย่าเพิ่งหอน แต่หมาหอนทั้งซอยเลย"],
    ["var", "ชายปริศนาซื้อไก่ย่าง 7 ตัว บอกว่ากินคนเดียว", "พยานหมา 5 ตัวให้การตรงกันว่าไม่จริง", "ไก่ย่าง 7 ตัวกินคนเดียว ใครจะเชื่อ"],
    ["real", "ปลาหมึกยักษ์มีหัวใจ 3 ดวง", "แถมเลือดยังเป็นสีน้ำเงิน เพราะมีทองแดงแทนเหล็ก", "ปลาหมึกมีหัวใจตั้ง 3 ดวง อกหักทีคงเจ็บสามเท่า"],
    ["real", "น้ำผึ้งแท้แทบไม่มีวันบูด", "นักโบราณคดีเคยพบน้ำผึ้งในสุสานอียิปต์โบราณ", "น้ำผึ้งเก็บเป็นพันปีก็ไม่บูด งั้นฉันจะซื้อเก็บไว้"],
    ["real", "วอมแบตอึเป็นทรงลูกบาศก์", "สัตว์ชนิดเดียวในโลกที่ทำได้ ใช้วางกองบอกอาณาเขต", "วอมแบตอึเป็นลูกเต๋า ฉันขำจนกาแฟหก"],
    ["real", "ฮิปโปหลั่งเหงื่อสีแดงเป็นครีมกันแดด", "ช่วยกันทั้งแดดและเชื้อโรค ไม่ใช่เลือดอย่างที่คิด", "ฮิปโปมีครีมกันแดดในตัว อิจฉาจัง"],
    ["real", "แกะจำหน้ากันได้ถึง 50 ตัว", "แถมจำได้นานถึงสองปี และจำหน้าคนได้ด้วย", "แกะยังจำหน้าได้ แต่เธอจำวันเกิดฉันไม่ได้"],
    ["real", "หมามองเห็นสีน้ำเงินกับสีเหลืองชัดที่สุด", "ส่วนสีแดงกับเขียวจะดูคล้าย ๆ กันไปหมด", "ซื้อของเล่นให้หมา เลือกสีน้ำเงินกับเหลืองนะ"],
    ["real", "ไก่เป็นญาติใกล้ชิดของทีเร็กซ์", "นกทุกชนิดวันนี้สืบสายมาจากไดโนเสาร์", "ไก่เป็นญาติทีเร็กซ์ ต่อไปจะพูดเพราะ ๆ กับไก่"],
    ["real", "คาปิบาราคือสัตว์ฟันแทะตัวใหญ่ที่สุดในโลก", "ญาติห่าง ๆ ของหนูตะเภา แต่หนักได้กว่า 60 กิโล", "คาปิบาราเป็นญาติหนูตะเภา ใครจะเชื่อล่ะ"],
    ["real", "โลมามีชื่อเรียกประจำตัว", "แต่ละตัวมีเสียงผิวปากของตัวเอง เพื่อนเรียกแล้วหันมาตอบ", "โลมาเรียกชื่อกันได้ด้วย ฉลาดกว่าแฟนเก่าฉันอีก"],
    ["real", "ในอวกาศไม่มีใครได้ยินเสียงหมาเห่า", "เสียงต้องมีอากาศเป็นทางเดิน อวกาศไม่มี", "ในอวกาศเห่าไปก็ไม่ได้ยิน สงบดีจัง"],
    ["real", "ม้าน้ำตัวผู้เป็นฝ่ายอุ้มท้อง", "คลอดทีหนึ่งได้ลูกหลักร้อยถึงหลักพันตัว", "ม้าน้ำให้พ่ออุ้มท้อง แม่ ๆ ทั้งเมืองปรบมือ"],
    ["real", "หมาหาวตามคนได้", "งานวิจัยพบว่ายิ่งสนิทกับเจ้าของ ยิ่งหาวตามง่าย", "ลองหาวใส่หมาดูสิ ถ้าหาวตามแปลว่ารักเรา"],
    ["sport", "ถ้วยบอลโลกที่หายไป หมาเป็นคนหาเจอ", "ปี 1966 เจ้าพิกเกิลส์ดมเจอถ้วยห่อหนังสือพิมพ์ใต้พุ่มไม้", "ถ้วยบอลโลกหาย หมาดมเจอ ฮีโร่ตัวจริง"],
    ["sport", "มีการแข่งเซิร์ฟสำหรับหมาจริง ๆ", "จัดทุกปีที่แคลิฟอร์เนีย กรรมการดูทั้งทรงตัวและความมั่นใจ", "แข่งเซิร์ฟหมามีจริงนะ น้องเราสมัครได้เลย"],
    ["sport", "ผู้รักษาประตูหลับ เสียไป 8 ลูก", "ตื่นมานาทีสุดท้าย เข้าใจว่าทีมชนะ", "ผู้รักษาประตูหลับ แล้วก็ตื่นมาดีใจ เก่งมาก"],
    ["sport", "แชมป์คาบจานร่อน ไม่ยอมคืนจาน", "ผู้จัดยอมแพ้ ประกาศมอบจานให้เป็นรางวัล", "คาบแล้วไม่คืน มาตรฐานเดียวกันทั้งเมือง"],
    ["sport", "แข่งกินแตงโม แชมป์ใช้เวลา 11 วินาที", "กรรมการหาเปลือกไม่เจอ กำลังสอบสวน", "11 วินาทีไม่เหลือเปลือก กรรมการเชิญค้นท้องได้"],
    ["sport", "โยคะแกะรุ่นแรกจบคอร์ส ไม่มีใครตื่นมารับใบประกาศ", "ครูสอนเองก็หลับตั้งแต่ท่าแรก", "นับแกะในคลาสโยคะ หลับตั้งแต่ตัวที่สาม"],
    ["sport", "สเกตบอร์ดหมาทำลายสถิติ ไถลไกล 12 เมตร", "เจ้าตัวไม่ได้ตั้งใจขึ้น แค่จะงีบ", "งีบอยู่ดี ๆ ได้แชมป์ ใครจะทำได้"],
    ["sport", "ชักเย่อเคยเป็นกีฬาโอลิมปิก", "แข่งกันจริงจังตั้งแต่ปี 1900 ถึง 1920", "ชักเย่อเคยอยู่ในโอลิมปิก ฉันเกิดช้าไป"],
    ["pol", "มีเมืองในอเมริกาที่เลือกหมาเป็นนายกเมือง", "เมืองแรบบิตแฮช รัฐเคนทักกี ทำแบบนี้มาหลายสมัย", "นายกเป็นหมา นโยบายหลักคือขนม เลือกเลย"],
    ["pol", "พรรคขนมนำโพล คะแนนทิ้งห่างพรรคอาบน้ำ", "หัวหน้าพรรคอาบน้ำยอมรับ แม้แต่ลูกพรรคยังไม่มาประชุม", "พรรคอาบน้ำไม่มีวันชนะหรอก"],
    ["pol", "ฝ่ายค้านลุกเดินออก เพราะได้กลิ่นไก่", "ประธานสภาสั่งพักประชุม แล้วเดินตามไปด้วย", "ได้กลิ่นไก่ใครจะนั่งประชุมไหว"],
    ["pol", "นักการเมืองสี่ขาสัญญาจะเลิกขุดสวน", "ทีมข่าวพบหลุมใหม่ 4 หลุมหลังแถลงข่าวจบ", "สัญญาแล้วก็ขุด นักการเมืองทุกที่เหมือนกันเลย"],
    ["pol", "สภาแมวตอบทุกกระทู้ว่า \"เมิน\"", "ทำสถิติประชุมสั้นที่สุด 40 วินาที", "สภาแมวประชุม 40 วินาที ที่ทำงานฉันควรเอาอย่าง"],
    ["pol", "เปิดตัวโฆษกรัฐบาลใหม่ พูดได้คำเดียวว่าโฮ่ง", "นักข่าวชมว่าชัดเจนกว่าคนก่อนมาก", "พูดโฮ่งคำเดียวยังเข้าใจง่ายกว่าคนอื่น"],
    ["pol", "แก๊งห่านปิดถนนเรียกร้องขนมปังเพิ่ม", "เจรจา 3 ชั่วโมง จบที่ครัวซองต์", "ห่านปิดถนนอีกแล้ว ใครมีขนมปังบ้าง"],
    ["ent", "คอนเสิร์ตหมาหอน บัตรขายหมดใน 3 วินาที", "ข้างบ้านก็ได้ฟังฟรีแบบไม่เต็มใจ", "บ้านฉันอยู่ข้างเวที ได้ฟังทั้งคืนเลยจ้า"],
    ["ent", "นางแบบแมวเดินแคตวอล์ก แล้วนั่งกลางเวที 4 ชั่วโมง", "แฟชั่นวีกต้องเลื่อนออกไปอย่างไม่มีกำหนด", "แมวเดินแคตวอล์ก ก็ชื่อมันบอกอยู่แล้ว"],
    ["ent", "มายากลเสกไส้กรอกหาย หมาแถวหน้าเรอ", "นักมายากลยืนยันว่าเป็นส่วนหนึ่งของการแสดง", "ไส้กรอกหายไปไหน ดูหน้าหมาก็รู้"],
    ["ent", "ซีรีส์เปียโนแมว ถ่ายซ่อม 312 เทก", "แมวกดโน้ตเดียวแล้วเดินหนีทุกครั้ง", "312 เทก สงสารทีมงาน"],
    ["ent", "ยูเอฟโอลงจอดกลางกองถ่าย ขอลายเซ็นหมา", "มนุษย์ต่างดาวบอกว่าติดตามมาตั้งแต่ซีซันแรก", "ต่างดาวยังติดซีรีส์เรา ดีใจแทนทีมงาน"],
    ["ent", "ภาพวาดอุ้งเท้าขายได้ในราคากระดูกทองคำ", "ศิลปินบอก แค่เดินผ่านกระป๋องสีพอดี", "เดินเหยียบสีแล้วรวย พรุ่งนี้ฉันเหยียบบ้าง"],
    ["var", "ชายหาถุงเท้าข้างซ้ายไม่เจอมา 6 ปี", "หมาที่บ้านทำหน้าปกติเกินไป", "ถุงเท้าฉันก็หายข้างซ้าย แปลกจัง"],
    ["var", "เปิดคอร์ส \"ทำหน้าละห้อย\" สำหรับผู้เริ่มต้น", "ครูจบจากใต้โต๊ะกินข้าว ประสบการณ์ 8 ปี", "สมัครคอร์สนี้ จะเอาไปใช้กับเจ้านาย"],
    ["var", "ลิฟต์ค้าง 2 ชั่วโมง คนข้างในขออยู่ต่อ", "เพราะติดอยู่กับลูกหมาเก้าตัว", "ติดลิฟต์กับลูกหมาเก้าตัว ไม่ต้องรีบช่วยนะ"],
    ["var", "ชายลดน้ำหนักสำเร็จ เพราะแบ่งข้าวให้หมาทุกมื้อ", "หมาลดไม่สำเร็จ", "ลดความอ้วนแบบนี้ หมาฉันกลมเป็นลูกบอล"],
    ["town", "ลุงปั้ม Bakery เปิดเตาตีห้า หมาต่อคิวตีสี่", "กลิ่นขนมปังปลุกได้ทั้งซอยไม่ต้องใช้นาฬิกา", "กลิ่นขนมปังลุงปั้มเช้านี้หอมมาก"],
    ["town", "รถจอดเกินเวลา หมาเฝ้าที่ล็อกล้อไม่ยอมลุก", "คิดว่าแผ่นเหลืองเป็นเบาะอาบแดดส่วนตัว", "ใครจอดลานหยอดเหรียญ ระวังหมานอนทับที่ล็อกล้อ"],
    ["town", "ไฟถนนดวงใหม่สว่างมาก จนเงาหมาดูเหมือนหมี", "ชาวบ้านแจ้งเหตุหมีบุก 12 สายในคืนเดียว", "เมื่อคืนฉันก็นึกว่าหมี ที่แท้หมาเชาเชา"],
    ["town", "น้ำลงคืนนี้ ปูจัดงานเต้นรำบนหาด", "ทรายแห้งไปถึงปลายสะพาน พกไฟฉายไปด้วย", "คืนนี้น้ำลง ไปเดินดูปูที่หาดกันไหม", "ebb"],
    ["wx", "พรุ่งนี้ฟ้าใส เหมาะกับการนอนกลางแดด", "แนะนำให้พลิกตัวทุก 20 นาที จะได้สุกทั่วกัน", "พรุ่งนี้แดดดี ฉันจะไปนอนหาดทั้งวัน", "sun"],
  ];
  const NEWS9 = { i: -1, t: 0, ph: "", bag: [], g: null, near: 0, url: "/farm/news/", V: null, want: 0 };
  const nwWrap = (c, s, w) => { const S = (nwWrap.g ??= typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : { segment: (q) => q.split(/( )/).map((segment) => ({ segment })) }), L = [""]; for (const { segment: q } of S.segment(s)) { const a = L[L.length - 1]; if (a && c.measureText(a + q).width > w) L.push(q.trimStart()); else L[L.length - 1] = a + q; } return L; };
  const nwFont = (c, px, w = 700) => { c.font = `${w} ${px}px Mitr, sans-serif`; };
  const nwText = (c, s, x, y, w, px, lines, col, wt = 700, lh = 1.22) => { let L; do { nwFont(c, px, wt); L = nwWrap(c, s, w); px *= .94; } while (L.length > lines); px /= .94; c.fillStyle = col; c.textAlign = "left"; c.textBaseline = "alphabetic"; L.forEach((l, i) => c.fillText(l, x, y + px * (.95 + i * lh))); return y + px * lh * L.length; };
  function nwLogo(c, x, y, h, al = "left") { nwFont(c, h * .50, 800); const a = "ChowChow Story", wa = c.measureText(a).width; nwFont(c, h * .66, 800); const wb = c.measureText("NEWS").width + h * .42, W = h * .86 + wa + h * .22 + wb; if (al === "center") x -= W / 2; c.fillStyle = "#ffcf3f"; c.beginPath(); c.arc(x + h * .36, y + h * .5, h * .36, 0, 7); c.fill(); skPaw(c, x + h * .36, y + h * .54, h * .24, "#7a3c12"); c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#fff"; nwFont(c, h * .50, 800); c.fillText(a, x + h * .86, y + h * .53); c.fillStyle = "#e5322d"; c.beginPath(); c.roundRect(x + h * .86 + wa + h * .22, y + h * .08, wb, h * .84, h * .16); c.fill(); c.fillStyle = "#fff"; nwFont(c, h * .66, 800); c.fillText("NEWS", x + h * .86 + wa + h * .43, y + h * .54); return W; }
  // ---------- เลือกข่าว: สุ่มไม่ซ้ำจนครบ พยากรณ์อากาศออกตามฟ้าจริงในเมือง ----------
  const nwOk = (n, h = j.time % 1 * 24, r = co?.cur?.r ?? 0) => !n[4] || (n[4] === "rain" ? r > .2 : n[4] === "sun" ? r < .1 && h > 5 && h < 17 : n[4] === "night" ? r < .1 && (h > 17.5 || h < 4) : ebbSoon());
  function newsPick() { let k = -1; for (let q = 0; q < 2 && k < 0; q++) { if (!NEWS9.bag.length) { NEWS9.bag = NEWS9_L.map((_, i) => i); for (let i = NEWS9.bag.length - 1; i > 0; i--) { const e = Math.random() * (i + 1) | 0; [NEWS9.bag[i], NEWS9.bag[e]] = [NEWS9.bag[e], NEWS9.bag[i]]; } } const e = NEWS9.bag.findIndex((i) => i !== NEWS9.i && nwOk(NEWS9_L[i])); k = e < 0 ? (NEWS9.bag = [], -1) : NEWS9.bag.splice(e, 1)[0]; } return Math.max(0, k); }
  const nwAny = () => { let k; do k = Math.random() * NEWS9_L.length | 0; while (!nwOk(NEWS9_L[k])); return k; };
  const nwClip = (i) => `${NEWS9.url}n${String(i + 1).padStart(2, "0")}.mp4`;
  // ---------- วิดีโอ: ผู้ประกาศเล่นวน + คลิปข่าว (โหลดเฉพาะข่าวที่กำลังฉาย และเฉพาะตอนน้องอยู่ใกล้จอ) ----------
  function nwVideo(src, poster) {
    const v = document.createElement("video"); v.muted = v.defaultMuted = !0; v.loop = !0; v.playsInline = !0; v.setAttribute("playsinline", ""); v.setAttribute("muted", ""); v.preload = "auto"; v.crossOrigin = "anonymous"; const t = new Hn(); t.colorSpace = ""; t.minFilter = t.magFilter = Bn; t.generateMipmaps = !1; t.flipY = !0; t.isVideoTexture = !0; t.update = () => {}; /* วิดีโอไม่มีค่า width ในตัว ต้องให้ตัววาดอัปโหลดแบบวิดีโอ ไม่งั้นได้ภาพดำ */ const a = document.createElement("canvas"); a.width = 4; a.height = 3; const c = a.getContext("2d"); c.fillStyle = "#1b2240"; c.fillRect(0, 0, 4, 3); t.image = a; t.needsUpdate = !0; const o = { v, t, ok: 0, last: -1, src: "" };
    o.set = (s) => { if (o.src === s) return; o.src = s; o.ok = 0; o.last = -1; v.src = s; v.load(); }; o.play = () => { const p = v.play(); p?.catch?.(() => {}); }; o.up = () => { if (v.readyState >= 2 && v.videoWidth && v.currentTime !== o.last) { o.last = v.currentTime; if (t.image !== v) { t.dispose(); t.image = v; } t.needsUpdate = !0; o.ok = 1; } }; src && o.set(src); void poster; return o;
  }
  // ---------- จอ: ภาพ + ข้อความ + แถบวิ่ง รวมในวัสดุเดียว ทั้ง 4 ด้านวาดครั้งเดียว ----------
  const NWV = [.018, .487, .964, .440];   // กรอบวิดีโอในจอ (u0, v0, กว้าง, สูง)
  function nwScreen(S, H1, y0) {
    const P = [], U = [], I = [], w = S / 2 - .12; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a), d = S / 2 + .014, b = P.length / 3; for (const [x, v] of [[-w, 0], [w, 0], [w, 1], [-w, 1]]) { P.push(x * c + d * s, y0 + H1 * v, -x * s + d * c); U.push(x > 0 ? 1 : 0, v); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const g = new qe(); g.setAttribute("position", new Fe(new Float32Array(P), 3)); g.setAttribute("uv", new Fe(new Float32Array(U), 2)); g.setIndex(I); const tx = (W, H) => { const a = document.createElement("canvas"); a.width = W; a.height = H; const t = new ut(a); t.colorSpace = ""; t.anisotropy = 8; return { a, c: a.getContext("2d"), t }; }; const X1 = NEWS9.tx = tx(768, 1280), K1 = NEWS9.tk = tx(4096, 72); K1.t.wrapS = gn;
    const u = NEWS9.U = { tA: { value: NEWS9.V.a.t }, tC: { value: NEWS9.V.c.t }, tX: { value: X1.t }, tK: { value: K1.t }, uM: { value: 0 }, uR: { value: 1 }, uT: { value: 0 }, uB: { value: 1 }, uK: { value: 1 }, uC: { value: new ae(0xa9dbff) } };
    const m = new Qt({ uniforms: u, vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `varying vec2 vU;uniform sampler2D tA,tC,tX,tK;uniform float uM,uR,uT,uB,uK;uniform vec3 uC;
vec3 an(vec2 q){return texture2D(tA,q).rgb;}
void main(){vec2 q=(vU-vec2(${NWV[0].toFixed(3)},${NWV[1].toFixed(3)}))/vec2(${NWV[2].toFixed(3)},${NWV[3].toFixed(3)});vec4 x=texture2D(tX,vU);vec3 c=x.rgb;
if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float e=(q.x*.82+q.y*.18),k=smoothstep(e-.004,e+.004,uM*1.02);vec3 a=an(q),b=texture2D(tC,q).rgb;vec3 f=mix(a,b,k);float ed=smoothstep(.05,0.,abs(uM*1.02-e))*step(.001,uM)*step(uM,.999);f=mix(f,uC,ed*.85);
vec2 pc=vec2(.845,.225),d=(q-pc)*vec2(1.3333,1.);float r=length(d),on=smoothstep(.55,1.,uM),R=.185*on;if(r<R+.014*on&&on>.01){vec2 z=vec2(.5,.56)+(q-pc)*(1.28/max(on,.2));vec3 p=an(z);f=mix(uC,p,1.-smoothstep(R-.004,R+.002,r));}
float lv=.5+.5*sin(uT*4.);f=mix(f,mix(x.rgb,x.rgb*(.72+.28*lv),step(.80,q.x)*step(.86,q.y)),x.a);c=f;}
else if(vU.y<.058){float l=texture2D(tK,vec2(vU.x*${(604 / 4096).toFixed(5)}+uT*.0135,vU.y/.058)).a;c=mix(vec3(.80,.10,.10),vec3(1.),l);}
else if(vU.y<.452){float g=step(vU.x,uR*1.05)+.0;c=mix(texture2D(tX,vec2(.5,vU.y*.0+.070)).rgb,c,g);}
c=pow(max(c,0.),vec3(2.2))*uB;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }); m.toneMapped = !1; m.name = "news408"; const o = new R(g, m); o.userData.noMerge = o.userData.noOcc = !0; o.castShadow = !1; return o;
  }
  function nwPaint(n) {
    const { a, c, t } = NEWS9.tx, W = a.width, H = a.height, [cn, c1, c3] = NWCAT[n[0]]; c.clearRect(0, 0, W, H); const G = c.createLinearGradient(0, H * .5, 0, H); G.addColorStop(0, "#16264a"); G.addColorStop(1, "#070d1f"); c.fillStyle = G; c.fillRect(0, 0, W, H); const vx = NWV[0] * W, vy = (1 - NWV[1] - NWV[3]) * H, vw = NWV[2] * W, vh = NWV[3] * H;
    { const q = c.createLinearGradient(0, 0, W, 0); q.addColorStop(0, c1); q.addColorStop(1, "#0b1430"); c.fillStyle = q; c.fillRect(0, 0, W, vy - 6); } nwLogo(c, W * .5, vy * .14, vy * .72, "center"); c.clearRect(vx, vy, vw, vh); c.fillStyle = "#e5322d"; c.beginPath(); c.roundRect(vx + vw - 124, vy + 16, 108, 46, 12); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(vx + vw - 98, vy + 39, 9, 0, 7); c.fill(); nwFont(c, 30, 700); c.textAlign = "left"; c.textBaseline = "middle"; c.fillText("สด", vx + vw - 78, vy + 41);
    const y0 = vy + vh + 14; nwFont(c, 40, 700); const cw = c.measureText(cn).width + 44; c.fillStyle = c3; c.beginPath(); c.roundRect(W * .05, y0 + 12, cw, 60, 14); c.fill(); c.fillStyle = "#101828"; c.textBaseline = "middle"; c.fillText(cn, W * .05 + 22, y0 + 44); const y1 = nwText(c, n[1], W * .05, y0 + 92, W * .90, 74, 3, "#ffffff", 800, 1.20); nwText(c, n[2], W * .05, y1 + 16, W * .90, 46, 3, c3, 500, 1.34); t.needsUpdate = !0; NEWS9.U.uC.value.set(c3);
  }
  function nwTicker() { const { a, c, t } = NEWS9.tk; c.clearRect(0, 0, a.width, a.height); nwFont(c, 40, 600); c.fillStyle = "#fff"; c.textAlign = "left"; c.textBaseline = "middle"; let x = 30, q = 0; for (const i of NEWS9_L.map((_, i) => i).sort(() => Math.random() - .5)) { const s = NEWS9_L[i][1], w = c.measureText(s).width; if (x + w + 90 > a.width) { if (++q > 4) break; continue; } c.fillText(s, x, 38); skPaw(c, x + w + 46, 38, 15, "#fff"); x += w + 92; } t.needsUpdate = !0; }
  // ---------- หอจอ ----------
  const nwMat = { get fr() { return SK.m.nwFr ??= new X({ color: 0x15181e, roughness: .35, metalness: .7, envMap: arCupEnv(), envMapIntensity: .8 }); }, get mt() { return SK.m.nwMt ??= new X({ color: 0xb9c0c8, roughness: .30, metalness: .8, envMap: arCupEnv(), envMapIntensity: .9 }); } };
  const nwEdge = (c = 0xffb52e, k = 1.6) => skGlow(c, k);
  const NWP0 = { x: .9, z: 16.2, S: 4.5, H: 7.35, y: 3.05 };
  function nwTower() {
    const { x, z: z1, S, H: H1, y: y0 } = NWP0, g = NEWS9.g = new J(); g.userData.noMerge = !0; K.add(g); g.position.set(x, 0, z1); const k = skKit(g), { fr, mt } = nwMat; NEWS9.V = { a: nwVideo(""), c: nwVideo("") };
    k.cyl(3.30, .16, "concrete", 0, .08, 0, { n: 8 }); k.cyl(2.95, .14, mt, 0, .22, 0, { n: 8 }); for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; k.box(1.9, .05, .05, nwEdge(0xffb52e, 1.2), Math.sin(a) * 2.86, .31, Math.cos(a) * 2.86, { b: .01, ry: a }); } k.box(2.3, 2.9, 2.3, fr, 0, 1.6, 0, { b: .10 }); for (const s of [-1, 1]) for (const e of [-1, 1]) k.box(.20, 2.75, .20, mt, s * 1.75, 1.6, e * 1.75, { b: .03 }); k.box(S, H1 + .5, S, fr, 0, y0 + H1 / 2, 0, { b: .12 }); g.add(NEWS9.o = nwScreen(S, H1, y0));
    for (let i = 0; i < 4; i++) k.on(k.grp(0, 0, 0, i * Math.PI / 2), () => { k.sign(S + .12, .92, (c, w9, h) => { const q = c.createLinearGradient(0, 0, w9, 0); q.addColorStop(0, "#1a2a5a"); q.addColorStop(.5, "#101828"); q.addColorStop(1, "#1a2a5a"); c.fillStyle = q; c.fillRect(0, 0, w9, h); nwLogo(c, w9 / 2, h * .18, h * .64, "center"); }, 0, y0 + H1 + .84, S / 2 + .15, { px: 1024, glow: 1 }); k.sign(2.2, 1.15, (c, w9, h) => { c.fillStyle = "#c9232d"; c.fillRect(0, 0, w9, h); c.strokeStyle = "#ffe38a"; c.lineWidth = h * .03; c.strokeRect(h * .05, h * .05, w9 - h * .1, h * .9); skPaw(c, w9 / 2, h * .25, h * .13, "#ffe38a"); skTxt(c, "เชาเชาทาวน์", w9 / 2, h * .54, h * .24, "#fff", { w: 700 }); skTxt(c, "ข่าวจริง ข่าวฮา ทุกนาที", w9 / 2, h * .80, h * .15, "#ffe38a", { w: 600, max: w9 * .86 }); }, 0, 1.85, 1.165, { px: 640, glow: .9 }); });
    k.box(S + .28, 1.08, S + .28, fr, 0, y0 + H1 + .84, 0, { b: .08 }); for (const y of [y0 - .27, y0 + H1 + .27, y0 + H1 + 1.42]) k.box(S + .38, .06, S + .38, nwEdge(), 0, y, 0, { b: .02 }); k.lathe([[1.4, 0], [1.4, .14], [.9, .30], [.66, 1.0], [1.05, 1.2], [1.05, 1.32], [0, 1.32]], mt, 0, y0 + H1 + 1.42, 0, { n: 40 }); NEWS9.paw = new J(); NEWS9.paw.position.set(0, y0 + H1 + 3.40, 0); g.add(NEWS9.paw); { const p = skKit(NEWS9.paw); p.ball(.70, nwEdge(0xffc23e, 1.1), 0, 0, 0, { n: 36, s: [1, .92, .55] }); for (const [a, b] of [[-.66, .58], [-.23, .95], [.23, .95], [.66, .58]]) p.ball(.27, nwEdge(0xffc23e, 1.1), a, b, 0, { n: 24, s: [1, 1, .6] }); p.done(); } k.done(); g.traverse((o) => { o.isMesh && (o.userData.noMerge = !0); });
    pt.push({ x, z: z1, hw: 2.95, hd: 2.95 }); nwTicker();
  }
  function nwNext() { NEWS9.i = newsPick(); NEWS9.t = 0; NEWS9.U.uM.value = 0; NEWS9.n = (NEWS9.n ?? 0) + 1; nwPaint(NEWS9_L[NEWS9.i]); NEWS9.near && NEWS9.V.c.set(nwClip(NEWS9.i)); NEWS9.n % 12 === 0 && nwTicker(); }
  const NW_OPEN = 4.6, NW_LEN = 18.5;
  function newsTick(t, dt) {
    if (!NEWS9.g) return; const d = Le[0], U = NEWS9.U; if (!d) return; const q = Math.hypot(d.pos.x - NWP0.x, d.pos.z - NWP0.z); NEWS9.g.visible = !Se && q < 190; const h = j.time % 1 * 24; folSp.center.set(NWP0.x, 6, NWP0.z); folSp.radius = 6.5; const on = !Se && q < 62 && !document.hidden && folFr.intersectsSphere(folSp); const V = NEWS9.V;
    if (on !== NEWS9.near) { NEWS9.near = on; if (on) { V.a.set(NEWS9.url + "anchor.mp4"); V.a.play(); NEWS9.i >= 0 && V.c.set(nwClip(NEWS9.i)); V.c.play(); } else { V.a.v.pause(); V.c.v.pause(); } }
    if (NEWS9.i < 0) nwNext(); if (!on) return; NEWS9.t += Math.min(.1, dt); U.uT.value = t % 3600; U.uR.value = Math.min(1, NEWS9.t / .9); const cut = NEWS9.t > NW_OPEN && V.c.ok; U.uM.value = Math.max(0, Math.min(1, U.uM.value + (cut && NEWS9.t < NW_LEN - .5 ? dt : -dt) * 1.9)); U.uB.value = h > 6.5 && h < 17.8 ? 1.0 : .82; NEWS9.paw.rotation.y = t * .5;
    if ((NEWS9.fr = (NEWS9.fr ?? 0) + dt) > .062) { NEWS9.fr = 0; if (V.a.v.paused) V.a.play(); if (V.c.v.paused && V.c.src) V.c.play(); V.a.up(); (NEWS9.t > NW_OPEN - 1.2 || !V.c.ok) && V.c.up(); } if (NEWS9.t > NW_LEN) nwNext();
  }
  // ---------- ดูข่าวเต็มจอ ----------
  function nwWatch(i = NEWS9.i, src = "📺 ChowChow Story NEWS") {
    NEWS9.w = i; const n = NEWS9_L[i], [cn, c1, c3] = NWCAT[n[0]]; Gi(src, `<div style="border-radius:16px;overflow:hidden;background:#0b1430;color:#fff;max-width:560px;margin:0 auto"><video src="${nwClip(i)}" muted autoplay loop playsinline style="width:100%;display:block;aspect-ratio:4/3;background:#1b2240"></video><div style="padding:12px 16px 16px;border-top:5px solid ${c3}"><span style="display:inline-block;background:${c3};color:#101828;border-radius:8px;padding:2px 10px;font-weight:700;font-size:13px">${cn}</span><div style="font-size:20px;font-weight:800;line-height:1.3;margin:8px 0 4px">${n[1]}</div><div style="color:${c3};font-size:15px;line-height:1.45">${n[2]}</div></div></div><button class="bigbtn" id="nwnx" style="margin-top:10px">ข่าวต่อไป ▶</button>`); const b = it("nwnx"); b && (b.onclick = () => { ke("pop"); let k; do k = nwAny(); while (k === NEWS9.w); nwWatch(k, src); }); NEWS9.rd = i;
  }
  const newsAction = (d) => NEWS9.g && !Se && !ccsArc && NEWS9.i >= 0 && Math.hypot(d.pos.x - NWP0.x, d.pos.z - NWP0.z) < 5.6 ? ["📺 ดูข่าวเต็มจอ", () => { ke("pop"); nwWatch(); }] : null;
