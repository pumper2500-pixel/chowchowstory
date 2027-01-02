  // ===== v375: ชีวิตในหมู่บ้าน — คนรดน้ำผัก กวาดหน้าบ้าน ย่างบาร์บีคิว นั่งเล่นระเบียง ปิกนิก เด็กเล่นชิงช้า/สไลเดอร์/แทรมโพลีน และชาวเมืองเดินกลับบ้านตอนค่ำ =====
  const RSD_SAY = { garden: ["ผักรอบนี้งามมากเลย", "แครอทใกล้โตแล้วนะ", "ระวังเหยียบต้นอ่อนน้า", "เดี๋ยวแบ่งฟักทองให้ลูกนึง"], rail: ["ชั้นบนลมเย็นจัง", "อรุณสวัสดิ์เจ้าขนฟู!", "วิวน้ำพุจากตรงนี้สวยสุดเลย"], sit: ["วันหยุดต้องอยู่บ้านแบบนี้", "น้องหมาบ้านไหนเนี่ย น่ารักจัง", "แวะมาเล่นบ่อย ๆ นะ"], pic: ["แซนด์วิชอร่อยมาก", "ใต้ต้นไม้นี่เย็นสบายดี", "มานั่งด้วยกันไหมเจ้าขนฟู"], broom: ["กวาดเท่าไหร่ใบไม้ก็ร่วงอีก", "หน้าบ้านสะอาดแล้วสบายใจ"], bbq: ["ใกล้สุกแล้ว หอมไหม", "เย็นนี้บ้านนี้มีบาร์บีคิวนะ"] };
  function rsdTool(kind) {
    const g = new J(), k = skKit(g); if (kind === "can") { k.lathe([[0, 0], [.085, 0], [.095, .02], [.095, .17], [.075, .19], [.07, .19], [.07, .03], [0, .03]], "grnP", 0, -.19, 0, { n: 24 }); k.tube([[0, -.10, .08], [0, -.05, .16], [0, .02, .25]], .013, "grnP", { n: 12, k: 8 }); k.lathe([[0, 0], [.034, .0], [.036, .012], [.013, .035]], "brass", 0, .02, .25, { n: 16, r: [-2.2, 0, 0] }); k.tube([[0, -.02, -.085], [0, .05, -.10], [0, .075, 0], [0, .03, .07]], .010, "grnP", { n: 16, k: 7 }); }
    else if (kind === "broom") { k.cyl(.013, 1.25, "oak", 0, -.10, 0, { n: 10 }); k.lathe([[.018, 0], [.03, -.05], [.075, -.22], [.085, -.30], [0, -.30]], "straw", 0, -.70, 0, { n: 18 }); k.tor(.032, .008, "redP", 0, -.76, 0, { r: [Math.PI / 2, 0, 0], n: 16 }); } else if (kind === "tongs") { for (const s of [-1, 1]) k.box(.012, .30, .016, "steel", s * .012, -.14, 0, { b: .004, r: [0, 0, s * .05] }); }
    k.done(); g.traverse((o) => { o.userData.noMerge = !0; }); g.visible = !1; K.add(g); return g;
  }
  // ---------- ผู้อยู่อาศัยประจำบ้าน: [บ้าน, ชื่อ, หน้าตา, สูง, ตาราง, {เด็ก, รถ}] · ตาราง = [ชั่วโมง, ทำอะไร, ที่ไหน] ----------
  const RSD = { A: [], t: 0, g: null, hold: [], occ: null, ready: 0, busy: null }, RSD_H = [
    [1, "ลุงเปี๊ยก", 911, 1.50, [[6.2, "broom"], [7.1, "drun", 1], [8.9, "water", 0], [10.4, "in"], [13.2, "koi"], [15.4, "bench", 0], [17.3, "drun", 1], [19.0, "in"]]],
    [2, "พี่ต้น", 953, 1.34, [[7.4, "work"], [17.2, "in"], [18.6, "watch", 0], [20.0, "in"]], { car: 11, col: [0xd9dee2, 0x0e1013] }],
    [3, "ป้าแมว", 1021, 1.32, [[8.2, "town"], [10.2, "cafe", 5, 1], [11.9, "shop", 0, 1], [12.9, "in"], [16.4, "water", 1], [18.0, "in"]], { car: 10, col: [0xf2a0b8, 0x101215] }],
    [3, "ลุงชัย", 1047, 1.50, [[6.6, "stroll"], [8.6, "bee"], [11.2, "in"], [16.2, "table", 1], [18.8, "in"]]],
    [4, "ครูส้ม", 1069, 1.48, [[7.0, "drun", 0], [9.0, "table", 0], [11.4, "in"], [15.8, "picnic", 1], [17.2, "drun", 0], [18.9, "in"]]],
    [5, "คุณแม่พลอย", 1103, 1.47, [[6.4, "broom"], [7.8, "in"], [9.0, "flower"], [11.2, "in"], [15.2, "bench", 1], [17.9, "in"]]],
    [5, "น้องพิม", 1129, 1.08, [[8.9, "swing"], [11.1, "in"], [15.1, "slide"], [17.8, "in"]], { kid: 1 }],
    [6, "พี่ม่อน", 1163, 1.50, [[7.2, "drun", 2], [9.1, "in"], [9.8, "watch", 1], [11.6, "bee"], [14.4, "picnic", 2], [16.4, "broom"], [17.1, "drun", 2], [19.1, "in"]]],
    [7, "ช่างโอ๋", 1201, 1.34, [[7.4, "town"], [8.4, "beach", 1, 1], [13.4, "in"], [17.9, "stroll"], [19.6, "in"]], { car: 13, col: [0x3f7fa8, 0x15171a] }],
    [8, "คุณตาบุญ", 1229, 1.46, [[8.2, "rock", 0], [11.4, "in"], [15.0, "rock", 0], [19.4, "in"]]],
    [8, "คุณยายดา", 1259, 1.42, [[8.5, "rock", 1], [10.0, "koi"], [11.6, "in"], [14.0, "water", 2], [15.6, "rock", 1], [19.6, "in"]]],
    [9, "เคนจิ", 1291, 1.34, [[6.0, "broom"], [7.4, "in"], [8.8, "town"], [10.6, "shop", 1, 1], [13.6, "in"], [17.0, "water", 3], [18.4, "in"]], { car: 14, col: [0xf4c22c, 0x0d0f12] }],
    [10, "เชฟหมี", 1327, 1.50, [[6.8, "water", 1], [8.4, "herb"], [10.2, "in"], [10.8, "bbq"], [13.0, "in"], [16.4, "bbq"], [19.6, "in"]]],
    [10, "พี่ฟ้า", 1361, 1.47, [[7.3, "drun", 3], [8.9, "in"], [9.4, "seed"], [11.8, "in"], [14.2, "seed"], [16.3, "table", 2], [17.4, "drun", 3], [19.2, "in"]]],
    [11, "คุณมะลิ", 1399, 1.48, [[7.2, "broom"], [8.6, "in"], [10.4, "picnic", 0], [12.4, "in"], [13.6, "flower"], [15.6, "watch", 2], [18.0, "in"]]],
    [11, "น้องต้นหอม", 1427, 1.04, [[9.2, "spring"], [11.4, "in"], [15.3, "swing"], [17.6, "in"]], { kid: 1 }],
    [12, "พี่ดนตรี", 1453, 1.34, [[10.2, "stroll"], [12.0, "in"], [12.8, "work"], [20.4, "in"]], { car: 12, col: [0x5f7f6c, 0x121417] }],
    [12, "น้องโมจิ", 1487, 1.10, [[8.6, "tramp"], [11.0, "in"], [14.4, "tramp"], [17.6, "in"]], { kid: 1 }],
    [21, "พี่แนน", 1511, 1.48, [[6.6, "balc", 0], [8.2, "in"], [8.6, "bike", 0], [12.0, "in"], [14.0, "bee"], [16.0, "balc", 0], [18.4, "ball", 1], [20.8, "in"]]], [21, "ลุงหนวด", 1543, 1.50, [[7.4, "stroll"], [9.6, "in"], [13.0, "bike", 1], [15.8, "in"], [17.4, "ball", 2], [19.4, "in"]]],
    [22, "ต้นกล้า", 1559, 1.56, [[7.6, "keep"], [18.0, "in"]], { keep: 1 }],   // v401: เจ้าหน้าที่ประจำคอกฮิปโปกับคาปิ เดินไปกลับจากอพาร์ตเมนต์
    [22, "คุณจูน", 1571, 1.47, [[6.4, "balc", 2], [8.0, "in"], [9.4, "picnic", 3], [12.2, "in"], [13.0, "herb"], [15.4, "koi"], [16.6, "balc", 2], [20.6, "in"]]], [22, "พี่กันต์", 1601, 1.50, [[8.0, "watch", 3], [9.6, "in"], [10.6, "bike", 1], [13.9, "in"], [15.8, "ball", 0], [17.4, "in"], [19.0, "balc", 3], [21.4, "in"]]],
    [23, "ป้าอร", 1637, 1.45, [[6.4, "bike", 0], [9.4, "in"], [15.4, "bench", 2], [17.2, "in"], [17.8, "balc", 4], [20.2, "in"]]],
    // v406: เด็ก ๆ มาเล่นของที่เดิมไม่มีคนใช้ (กระดานหก ชิงช้าตัวที่สอง วาฬโยก) + ครูนำเต้นแอโรบิค
    // v376: สมาชิกยิม CHOW FIT (พักในอพาร์ตเมนต์ วิ่งเหยาะ ๆ มายิม แล้วเวียนเล่นทีละเครื่อง)
    [21, "โค้ชบิ๊ก", 1709, 1.50, [[5.0, "gym", 16], [9.0, "gym", 18], [12.0, "gym", 17], [15.0, "gym", 16], [18.0, "gym", 18], [20.8,"gym",17],[23.95, "in"]], { gym: 1 , look: "Body_10 Ears_10 Male_Emotion_Happy_01 Hairstyle_Male_14 Outwear_05 Shorts_02 Socks_01 Shoe_Sneakers_15 Mustache_15" }],
    [21, "พี่เจมส์", 1741, 1.50, [[6.2, "gym", 0], [7.8, "gym", 8], [9.4, "gym", 12], [11.0, "in"], [15.6, "gym", 6], [17.2, "gym", 1], [18.8, "gym", 8], [20.4,"gym",0],[22.4,"gym",4],[23.85,"in"]], { gym: 1 , look: "Body_12 Ears_12 Male_Emotion_Happy_02 Hairstyle_Male_13 Outwear_25 Shorts_03 Socks_01 Shoe_Sneakers_03 Gloves_09" }],
    [22, "พี่นุ่น", 1777, 1.47, [[6.8, "gym", 1], [8.4, "gym", 4], [10.0, "gym", 14], [11.6, "in"], [16.2, "gym", 2], [17.8, "gym", 10], [19.4,"gym",1],[22.1,"gym",9],[23.6,"in"]], { gym: 1 , look: "Body_10 Ears_10 Female_Emotion_Happy_01 Hairstyle_Female_12 Outwear_25 Shorts_01 Socks_02 Shoe_Sneakers_06" }],
    [22, "เฮียตง", 1811, 1.50, [[8.0, "gym", 6], [9.6, "gym", 13], [11.2, "gym", 2], [12.8, "in"], [16.8, "gym", 9], [18.4, "gym", 13], [20.0, "in"]], { gym: 1 , look: "Body_11 Ears_11 Male_Emotion_Neutral_01 Hairstyle_Male_16 Outwear_46 Shorts_02 Socks_03 Shoe_Sneakers_01 Mustache_10" }],
    [23, "มิว", 1847, 1.48, [[8.8, "gym", 2], [10.4, "gym", 11], [12.0, "gym", 5], [13.6, "in"], [15.2, "gym", 3], [16.8, "gym", 15], [18.4, "gym", 4], [20.0, "in"]], { gym: 1 , look: "Body_10 Ears_10 Female_Emotion_Happy_02 Hairstyle_Female_03 Outwear_46 Shorts_02 Socks_01 Shoe_Sneakers_08 Headphones_02" }],
    [23, "พี่โอม", 1871, 1.50, [[10.6, "gym", 3], [12.2, "gym", 7], [13.8, "gym", 12], [15.4, "gym", 10], [17.0, "in"], [18.6, "gym", 0], [20.2, "in"]], { gym: 1 , look: "Body_13 Ears_13 Male_Emotion_Happy_01 Hairstyle_Male_13 Outwear_27 Shorts_01 Socks_02 Shoe_Sneakers_09 Headphones_02" }],
    [22, "พี่แพรว", 1907, 1.47, [[11.8, "gym", 1], [13.4, "gym", 9], [15.0, "gym", 5], [16.6, "gym", 11], [18.2, "gym", 14], [19.8, "in"]], { gym: 1 , look: "Body_12 Ears_12 Female_Emotion_Happy_02 Hairstyle_Female_08 Outwear_27 Shorts_02 Socks_01 Shoe_Sneakers_02" }],
    // v389: คนนอกเมืองขับรถมาจอดลานหน้ายิม แล้วเดินไปยิม คาเฟ่ ร้านค้า ชายหาด เครื่องเล่น ก่อนขับกลับ (เดิมลานจอดมีแค่รถชาวบ้านตอนเช้า บ่ายถึงค่ำเลยว่าง)
    [0, "พี่ก้อง", 2003, 1.42, [[5.5, "gym", 4], [8.0, "gym", 9], [9.7, "togo", 1], [10.6, "work"], [16.0, "gym", 3], [18.8, "gym", 7], [21.0, "work"]], { gym: 1, out: 1, car: 4, col: [0xf9c41f, 0x202226] }],
    [0, "พี่เมย์", 2011, 1.40, [[7.0, "gym", 0], [9.6, "cafe", 4], [11.4, "shop", 0], [12.8, "work"], [15.6, "shop", 1], [17.2, "cafe", 8], [18.9, "gym", 5], [20.6, "work"]], { gym: 1, out: 1, car: 3, col: [0x3d6e58, 0xfff1d6] }],
    [0, "พี่เมฆ", 2007, 1.43, [[9.0, "cafe", 1], [11.5, "work"]], { out: 1, car: 11, col: [0x2b57a8, 0x0e1013] }], [0, "น้องพลอย", 2031, 1.38, [[13.0, "shop", 1], [16.0, "work"]], { out: 1, car: 10, col: [0xc4de5c, 0x101215] }],
    [0, "ครูพล", 2021, 1.42, [[10.2, "beach", 0], [15.0, "ride", 1], [17.0, "shop", 0], [18.6, "work"]], { out: 1, car: 2, col: [0xe07a5a, 0xfffaf0] }],
    [2, "น้องปลื้ม", 2051, 1.08, [[9.2, "see", 0], [11.2, "in"], [15.4, "see", 0], [17.5, "in"]], { kid: 1 }], [4, "น้องข้าวหอม", 2087, 1.06, [[9.3, "see", 1], [11.2, "in"], [15.5, "see", 1], [17.5, "in"]], { kid: 1 }], [9, "น้องยูกิ", 2113, 1.10, [[8.8, "spring", 1], [10.9, "in"], [14.8, "swing", 1], [17.4, "in"]], { kid: 1 }],
    [22, "น้องข่าว", 2203, 1.46, [[5.0, "news"], [23.95, "in"]], { nwp: 1, look: "Body_11 Ears_11 Male_Emotion_Happy_02 Hairstyle_Male_10 Outwear_36 Pants_05 Shoe_Sneakers_09 Hat_12" }],   // v408: คนแจกหนังสือพิมพ์ 05.00–24.00
    [21, "ครูแอน", 2141, 1.48, [[16.55, "aero", 0], [20.0, "in"]], { gym: 1, look: "Body_12 Ears_12 Female_Emotion_Happy_02 Hairstyle_Female_12 Outwear_27 Shorts_02 Socks_01 Shoe_Sneakers_08 Headphones_02" }],
    [0, "น้ำหวาน", 2026, 1.38, [[11.2, "ride", 0], [14.4, "ride", 0], [16.2, "cafe", 2], [18.0, "ride", 1], [20.4, "work"]], { out: 1, car: 5, col: [0x8fb8d8, 0xf1e8d2] }],
  ];
  const rsW = (x, z1, ry, a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z1 - a * Math.sin(ry) + b * Math.cos(ry)];
  // Use the walkway beyond the landing, keeping the whole broom arc inside the gate.
  function yard405(A){
    const D=A.dr,g=A.g;
    if(!g?.gate)return [D.x,D.z];
    const [x,z1]=g.gate,dx=x-D.x,dz=z1-D.z,d=Math.hypot(dx,dz);
    const u=Math.max(0,Math.min(.72,1.06/Math.max(.01,d)));
    return [D.x+dx*u,D.z+dz*u];
  }
  function broom405(T,C,V,y,wave){
    // The model's bristle rim is 1 unit below its origin with a radius of .085.
    const grip=C.pL.clone(),axis=wave?V(0,1,-.10):grip.clone().sub(C.pR);
    if(axis.y<=.001)axis.copy(V(0,1,-.1));
    axis.normalize();
    const slope=Math.hypot(axis.x,axis.z);
    if(slope>.49){axis.x*=.49/slope;axis.z*=.49/slope;axis.y=Math.sqrt(1-.49*.49)}
    const ground=y+.085*Math.hypot(axis.x,axis.z);
    T.quaternion.setFromUnitVectors(CLK.y,axis);
    T.position.copy(grip).addScaledVector(axis,1-(grip.y-ground)/axis.y);
  }
  function rsdSpot(A, k, i) { if (k === "np") return nwpSpot(A, i); if (k === "news") return null;   // จุดหมายของกิจกรรม: ตำแหน่ง ทิศ ทางเข้า และท่า
    const D = A.dr, sit = (x, z1, y, yaw, kind, pr, says, o = {}) => ({ x, z: z1, y, yaw, sit: [kind, 0, y, 0, yaw], pr, says, front: rsW(x, z1, yaw, 0, o.f ?? .75), ...o });
    if (k === "keep") return { m: "keep", keep: 1, x: 20.9, z: 16.2, y: .036, yaw: -2.2, front: [20.7, 16.9] };
    if (k === "broom") {
      const [x,z1]=yard405(A);
      return {m:"broom",x,z:z1,y:.035,yaw:D.ry,loc:1,path:[],says:RSD_SAY.broom};
    }
    if (k === "drun") return dgrSpot(i); if (/^(bee|flower|seed|herb|koi)$/.test(k)) return gdnSpot(k);   // v407: สวนชุมชนและลานวิ่งน้องหมา
    if (k === "water") { const [x, z1] = VLG.beds[[0, 1, 5, 3][i]], up = z1 < -31; return { m: "water", x: x + .2, z: z1 + (up ? 1.04 : -1.04), y: .045, yaw: up ? Math.PI : 0, says: RSD_SAY.garden }; }
    if (k === "table") { const [x, z1] = VLG.table, [a, s] = [[-.5, -1], [.45, 1], [.6, -1]][i]; return sit(x + a, z1 + s * .72, .47, s > 0 ? Math.PI : 0, "sit", i === 1 ? "coco" : "book", RSD_SAY.sit, { f: -.65 }); }
    if (k === "rock") { const ry = Math.PI, hx = -67.6 + 1.35, hz = -43.6 + 1.35, a = [1.75, 2.75][i], [x, z1] = rsW(hx, hz, ry, a, 2.84); return sit(x, z1, .75, ry + .15 * (a - 2.2), "sit", i ? "coco" : "book", RSD_SAY.sit, { loc: 1, f: .62, fy: .30, path: [[D.x, D.z, .30], [...rsW(hx, hz, ry, 1.05, 3.05), .30]] }); }
    if (k === "picnic") { const [x, z1, ry] = PKP.cl[[0, 1, 2, 0][i]], [a, b, q] = i === 3 ? [.12, .52, Math.PI - .2] : [-.60, .30, 1.9], [X1, Z1] = rsW(x, z1, ry, a, b); return sit(X1, Z1, .06, ry + q, "ground", i & 1 ? "coco" : "book", RSD_SAY.pic, { f: -.8 }); }
    if (k === "bench") { const P = ua.filter((u) => twPark(u.p.x, u.p.z)), u = P[(i * 5 + 2) % P.length]; return { seat: ua.indexOf(u), ...sit(u.p.x, u.p.z, .37, u.yaw, "sit", i & 1 ? "coco" : "book", RSD_SAY.pic, { f: 1.0 }) }; }
    if (k === "watch") { const a = [2.62, 1.2, 5.6, 4.35][i], R1 = 8.55; return { m: "stand", x: kn.x + Math.cos(a) * R1, z: kn.z + Math.sin(a) * R1, y: .036, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), says: ["น้ำพุสวยทุกวันเลย", "เดี๋ยวค่ำ ๆ ไฟน้ำพุจะติดแล้ว", "มายืนตรงนี้เย็นดีนะ"] }; }
    if (k === "bbq") { const [bx, bz] = [-81 + 3.7, -18.6 - .8], [x, z1] = rsW(bx, bz, .3, -.05, -.66), L = (a, b) => [-81 + a, -18.6 + b, .03]; return { m: "bbq", x, z: z1, y: .02, yaw: .3, loc: 1, path: [L(-1.35, 3.6), L(2.58, 3.3), L(2.58, -2.3), L(3.9, -2.3)], says: RSD_SAY.bbq }; }
    if (k === "ball") { const S = stdSpot(i); return S && { ...sit(S.x, S.z, S.y, S.yaw, "sit", i & 1 ? "book" : "coco", ["มาดูบอลด้วยกันสิเจ้าขนฟู", "เก้าอี้ใหม่นั่งสบายดีนะ", "วันนี้ใครจะยิงได้ก่อน"]), front: S.front, fy: S.fy, path: S.path }; }   // v376: นั่งดูบอลบนอัฒจันทร์
    if (k === "cafe" || k === "togo") return cafSpot(A, k, i); if (k === "camp") return bbqSpot(i); if (k === "mkbuy") return mkSpot(i);   // v386: มาปิ้งย่างที่ลานแคมป์
    if (k === "shop" || k === "ride" || k === "beach") return visSpot(A, k, i); if (k === "gym") return gymSpot(A, i); if (k === "aero") return aerSpot(i);   // v376: ยิมกลางแจ้ง
    if (k === "tramp") { const X1 = -54.4 + 4.2, Z1 = -18.6 - 3.7, L = (a, b) => [-54.4 + a, -18.6 + b, .03]; return { kid: "tramp", x: X1, z: Z1, y: .53, yaw: 0, loc: 1, path: [L(.6, 2.9), L(2.55, 2.4), L(2.6, -4.6), L(3.3, -4.8)] }; }
    if (k === "swing") { const p = PKP.sw[i ?? 0].g.position; return { kid: k, ki: i ?? 0, x: p.x, z: p.z, y: .06, yaw: 0, front: [p.x, p.z + 1.3] }; } if (k === "see") return seeSpot(i ?? 0); if (k === "slide") { const [x, z1] = PKP.tower; return { kid: k, x: x - 1.45, z: z1, y: .06, yaw: Math.PI / 2, front: [x - 1.9, z1 - .9] }; } if (k === "spring") { const p = PKP.sp[i ?? 0].position; return { kid: k, ki: i ?? 0, x: p.x, z: p.z, y: .06, yaw: i ? 1.1 : .5, front: [p.x + .7, p.z + .3] }; }
    if (k === "balc") { const B = APT.balc.filter((b) => b.y > 1)[[0, 2, 5, 7, 8][i]] ?? APT.balc.find((b) => b.y > 1), [x, z1] = rsW(B.x, B.z, B.ry, .25, B.d / 2 - .36), I1 = rsW(B.x, B.z, B.ry, -.35, -B.d / 2 - .75), I2 = rsW(B.x, B.z, B.ry, -.35, -B.d / 2 + .30); return { m: i === 4 ? "bwater" : "rail", x, z: z1, y: B.y, yaw: B.ry, balc: [...I1, B.y], path: [[...I2, B.y]], says: RSD_SAY.rail, ly: B.y + 1.75, cov: 1 }; }
    return null;
  }
  function rsdBuild() {
    RSD.g = new J(); RSD.occ = {}; const go = (o) => Array.isArray(o) ? o : [o.x, o.z]; void go;
    for (const [no, name, seed, h, plan, o = {}] of RSD_H) { const dr = o.out ? { no: 0, id: "out", lob: 1, n: [], x: 9999, z: 9999, y: 0, ry: 0, in: { x: 9999, z: 9999 } } : VLG.door.find((d) => d.no === no); if (!dr) continue; const A = { no, name, seed, h, plan, dr, kid: o.kid, keep: o.keep, gym: o.gym, nwp: o.nwp, look: o.look, cf: o.car, col: o.col, out: o.out, g: o.out ? { car: [9999, 9999], ry: 0, step: [9999, 9999] } : VLG.gate?.[no], n: RSD.A.length, st: "in", pos: new H(dr.in.x, dr.y, dr.in.z), yaw: dr.ry, wp: [], v: o.keep ? 1.5 : o.kid ? 1.75 : 1.35 + (seed % 7) * .03, ph: seed % 9, say: 4, wv: 0, vel: new H(), loc: { in: 1 }, R: null, L: null }; RSD.A.push(A); if (o.car !== undefined && !o.out) ccsSafe(rsdCar, A, o.car); }
    rsdLot(); ccsSafe(bkInit); RSD.ready = 1;
  }
  // ---------- ลานจอดรถใกล้ร้านค้า ----------
  // v407: ลานจอดหยอดเหรียญอยู่ใน 68j1-ccs-v407-coinpark.js
  // ---------- รถประจำบ้าน: ประตูคนขับตัดออกมาจากตัวถังจริง เปิดปิดได้ ----------
  function rsdCut(car) {
    const U = car.userData.car, d = U.doors?.[0]; if (!d) return null; const z1 = Math.max(d[0], d[1]) - .015, z0 = Math.min(d[0], d[1]) + .015, y0 = d[2] + .015, y1 = U.D.open ? 9 : (U.D.gh ? U.D.gh.y[1] - .10 : 9), hw = U.D.W / 2, lim = -hw * .42, L = [], PL = [[2, 1, z0], [2, -1, -z1], [1, 1, y0], [1, -1, -y1]], v3a = new H(); car.updateMatrixWorld(!0); const inv = car.matrixWorld.clone().invert(); car.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return; for (let p = o; p && p !== car; p = p.parent) if (/Wheel/.test(p.name)) return; const inG = (() => { for (let p = o; p; p = p.parent) if (p === U.gi) return !0; return !1; })(); if (inG && o.material !== CAR.m["dp" + U.i]) return; L.push(o); });
    const out = new J(); for (const o of L) {
      const g = o.geometry, M = inv.clone().multiply(o.matrixWorld), I = g.index, P = g.attributes.position, keys = Object.keys(g.attributes).filter((k) => g.attributes[k].array && !g.attributes[k].isInterleavedBufferAttribute), n = I ? I.count : P.count, A = { a: {}, b: {} }; for (const k of keys) A.a[k] = [], A.b[k] = []; let hit = 0; const rd = (i) => { const r = {}; for (const k of keys) { const t = g.attributes[k], s = t.itemSize; r[k] = Array.from({ length: s }, (_, q) => t.getComponent(i, q)); } v3a.fromBufferAttribute(P, i).applyMatrix4(M); r._ = [v3a.x, v3a.y, v3a.z]; return r; }, mix = (p, q, t) => { const r = {}; for (const k of [...keys, "_"]) r[k] = p[k].map((e, i) => e + (q[k][i] - e) * t); return r; }, emit = (T, poly) => { for (let i = 1; i < poly.length - 1; i++) for (const p of [poly[0], poly[i], poly[i + 1]]) for (const k of keys) T[k].push(...p[k]); };
      for (let i = 0; i < n; i += 3) { const T = [0, 1, 2].map((q) => rd(I ? I.getX(i + q) : i + q)), xs = T.map((p) => p._[0]), zs = T.map((p) => p._[2]), ys = T.map((p) => p._[1]); if (Math.max(...xs) > lim || Math.max(...zs) <= z0 || Math.min(...zs) >= z1 || Math.max(...ys) <= y0 || Math.min(...ys) >= y1) { emit(A.a, T); continue; } let poly = T; for (const [ax, sg, c] of PL) { if (poly.length < 3) break; const In = [], Ou = []; for (let q = 0; q < poly.length; q++) { const p = poly[q], r = poly[(q + 1) % poly.length], dp = p._[ax] * sg - c, dr = r._[ax] * sg - c; (dp >= 0 ? In : Ou).push(p); if (dp * dr < 0) { const m = mix(p, r, dp / (dp - dr)); In.push(m); Ou.push(m); } } Ou.length > 2 && emit(A.a, Ou); poly = In; } if (poly.length > 2) { emit(A.b, poly); hit = 1; } }
      if (!hit) continue; const mk = (T) => { const q = new qe(); for (const k of keys) q.setAttribute(k, new Fe(T[k], g.attributes[k].itemSize)); return q; }; const lf = new R(mk(A.b), o.material); lf.matrix.copy(M); lf.matrix.decompose(lf.position, lf.quaternion, lf.scale); lf.renderOrder = o.renderOrder; lf.castShadow = o.castShadow; lf.receiveShadow = !0; lf.userData.noMerge = !0; out.add(lf); o.geometry = mk(A.a); o.userData.noMerge = !0;
    }
    const piv = new J(), hx = -hw * .97; piv.userData.noMerge = !0; piv.position.set(hx, 0, z1); out.position.set(-hx, 0, -z1); piv.add(out); car.add(piv); return { g: piv, z: (z0 + z1) / 2, zr: z0, a: 0, to: 0 };
  }
  function rsdCarMk(A, i) { const o = CAR_D[i], D = { ...o, n: o.n + A.no, c: A.col[0], c2: A.col[1] }; CAR_D[i] = D; const dp0 = CAR.m["dp" + i]; delete CAR.m["dp" + i]; try { const car = carMake(i); return { car, dp: CAR.m["dp" + i] }; } finally { CAR_D[i] = o; if (dp0) CAR.m["dp" + i] = dp0; } }
  function rsdCarCut(P, i) { const dp0 = CAR.m["dp" + i]; if (P.dp) CAR.m["dp" + i] = P.dp; try { P.door = rsdCut(P.car); P.cut = 1; } finally { if (dp0) CAR.m["dp" + i] = dp0; } }
  function rsdCar(A, i) {
    const D = CAR_D[i], P = A.pre ?? rsdCarMk(A, i), car = P.car; A.pre = null; P.cut || rsdCarCut(P, i); A.door = P.door; K.add(car); car.userData.noMerge = !0; car.traverse((q) => { q.userData.noMerge = !0; }); const g = A.g, [x, z1] = g.car, ry = g.ry, E = A.car = { o: car, dir: 1, pos: new H(x, 0, z1), yaw: ry, v: 0, honkT: 0, wait: 0, hl: D.L / 2, hw: D.W / 2 + .04, folk: [], res: A, m: "home", wr: D.wh[2] }; const w = []; car.traverse((q) => { /^Wheel/.test(q.name) && w.push(q); }); E.wheels = w; car.position.copy(E.pos); car.rotation.y = ry; const y = new J(), bm = new R(new Te(3.2, 6.4), ccsBeamMat()); bm.rotation.x = -Math.PI / 2; bm.position.set(0, .1, D.L / 2 + 2.95); bm.visible = !1; bm.renderOrder = 2; y.add(bm); E.bm = bm; car.add(y); { const l = new En(16773848, 0, 8, 1.3); l.position.set(0, .75, D.L / 2 + 1.3); car.add(l); E.hl0 = l; g1?.adopt && g1.adopt(l, car); }   // v393: รถที่สร้างหลังเข้าเกมใช้ไฟจากกองกลาง — เพิ่มไฟจริงในฉาก 1 ดวง = การ์ดจอต้องสร้างวัสดุใหม่ทั้งเมือง เกมค้าง
    // เส้นทางออกจากบ้าน (ถอยเข้าบ้านใช้เส้นเดียวกันย้อนกลับ)
    const up = A.no >= 7 && A.no <= 9, low = A.no > 9 || A.out, zl = up ? TWN.zt + 1.35 : low ? -4.65 : TWN.zt - 1.35, R1 = 4.0, H1 = Math.PI / 2; E.k = up ? "b" : low ? "m" : "a"; E.E = up ? twLine([["l", x, z1, x, zl + R1], ["a", x + R1, zl + R1, R1, Math.PI, Math.PI + H1], ["l", x + R1, zl, x + R1 + 2.6, zl]], .4) : twLine([["l", x, z1, x, zl - R1], ["a", x - R1, zl - R1, R1, 0, H1], ["l", x - R1, zl, x - R1 - 2.6, zl]], .4); E.zl = zl; E.ex = up ? x + R1 + 2.6 : x - R1 - 2.6; E.s = 0; A.out && (E.k = "x"); cl.push(E); A.at = "home";
    ccsSafe(() => { const r = carFolk(car, A.seed, 0); if (!r) return; A.rig = r; A.K1 = r.stK; r.bfk = { K1: r.stK }; if (A.out) { A.B0 = []; const B = ccsBandFind(r), K9 = new Map(Object.keys(r.stK).map((n) => [B[n], r.stK[n]])); r.root.traverse((o) => { o.isBone && !/Hand/.test(o.name) && A.B0.push([o, (K9.get(o) ?? o.quaternion).clone(), o.position.clone()]); if (o.isBone && o.name === "Hips") { A.hb = o; A.h0 = o.position.clone(); } }); } A.sq = r.root.position.clone(); r.root.visible = !1; }); A.rs = A.h / ((car.userData.car.ph ?? 1.2) + (A.seed % 3) * .02);
  }
  const rsNear = (R9, x, z1) => { let b = 1e9, s = 0; for (const p of R9) { const d = Math.hypot(p.x - x, p.z - z1); d < b && ((b = d), (s = p.s)); } return s; };
  // วางรถตามเส้น P ที่ระยะ s (หน้ารถชี้ตามเส้นเสมอ ถอยหลัง = s ลดลง)
  function rsPose(n, P, s, dt, v) { const o = TWN.o ??= {}, q = TWN.q ??= {}, b = 1.0; twAt(P, s, o); n.pos.set(o.x, 0, o.z); twAt(P, s + b, o); twAt(P, s - b, q); const y = Math.atan2(o.x - q.x, o.z - q.z), D = ccsWrapA(y - n.yaw); n.yaw += D * Math.min(1, dt * 9); n.o.position.x = n.pos.x; n.o.position.z = n.pos.z; n.o.rotation.y = n.yaw; if (n.wheels) for (const h of n.wheels) h.rotation.x += v * dt / (n.wr ?? .33); }
  const rsClear = (n, x, z1, r) => !cl.some((h) => h !== n && h.o.visible && !(h.res && (h.m === "home" || h.m === "lot")) && Math.hypot(h.pos.x - x, h.pos.z - z1) < r);
  function rsPed(n, P, s, sg, T) { const o = TWN.o ??= {}; for (let u = n.hl + .5; u < n.hl + 3.4; u += .7) { const e = s + sg * u; if (e < 0 || e > P.L) continue; twAt(P, e, o); for (const p of T) if (p.o !== n && (p.x - o.x) ** 2 + (p.z - o.z) ** 2 < (n.hw + .5) ** 2) return !0; } return !1; }
  // รถของผู้อยู่อาศัยในทุกจังหวะ · คืน true = จัดการเอง ไม่ต้องผ่านระบบรถทั่วไป
  function rsdDrive(n, dt, e, T) {
    const A = n.res, ez = (to, k) => { n.v += (to - n.v) * Math.min(1, dt * k); }; if (n.m === "home" || n.m === "lot") { n.v = 0; return !0; }
    if (n.m === "away") { n.o.visible = !1; n.pos.set(9999, 0, 9999); if (n.want === "home" || n.want === "lot") { const b = n.want === "home" && n.k === "b", x = (b ? -1 : 1) * r1, z1 = b ? 1.55 : -4.65; if (rsClear(n, x, z1, 12)) { n.m = "road"; n.dir = b ? 1 : -1; n.pos.set(x, 0, z1); n.yaw = n.dir * Math.PI / 2; n.v = QE; n.o.visible = !0; n.o.position.x = x; n.o.position.z = z1; n.o.rotation.y = n.yaw; } } return !0; }
    if (n.m === "out") {   // ออกจากบ้าน: รอให้ทางว่างก่อนโผล่ลงถนน
      const L = n.E.L, sw = L - 6.3 - 2.6 - n.hl - .6, stop = n.s < sw + .3 && n.s > sw - .5 && !(rsClear(n, n.ex + (n.k === "b" ? -8 : 8), n.zl, 9) && rsClear(n, n.ex, n.zl, 6)); ez(stop || rsPed(n, n.E, n.s, 1, T) ? 0 : n.s < sw ? 1.7 : 2.6, 3.2); n.s = Math.min(L, n.s + n.v * dt); rsPose(n, n.E, n.s, dt, n.v); if (n.s >= L - .02) { n.want = "edge"; if (n.k === "m") { n.m = "road"; n.dir = -1; n.pos.z = -4.65; n.yaw = -Math.PI / 2; } else { n.m = "road"; n.rt = TWN.R[n.k][0]; n.rk = n.k; n.rs = rsNear(n.rt.P, n.pos.x, n.pos.z); n.hold = 0; } } return !0;
    }
    if (n.m === "back") {   // ถอยเข้าบ้าน
      const L = n.E.L; if (!n.q) { n.b0 = [n.pos.x - n.ex, n.pos.z - n.zl]; } if (n.q < 1.1) { n.q += dt; ez(0, 5); return !0; } if (n.s > L - .1 && !rsClear(n, n.ex + (n.k === "b" ? -4.5 : 4.5), n.zl, 3.4)) { ez(0, 5); if ((n.byT = (n.byT ?? 0) + dt) > 3) { n.byT = 0; n.by = 1; n.hp = null; n.m = "road"; if (n.k === "m") { n.rt = null; n.dir = -1; } else { n.rk = n.k; n.rt = TWN.R[n.k][0]; n.rs = rsNear(n.rt.P, n.pos.x, n.pos.z); n.hold = 0; } } return !0; /* v381: คันหลังจี้มาชิด ถอยเข้าบ้านไม่ได้ → ขับวนใหม่ (เดิมรอกันเองตลอดกาล) */ } n.byT = 0; ez(rsPed(n, n.E, n.s, -1, T) ? 0 : n.s < 1.2 ? .55 : 1.35, 2.5); n.s = Math.max(0, n.s - n.v * dt); rsPose(n, n.E, n.s, dt, -n.v); { const k = Math.max(0, 1 - (L - n.s) / 1.5); n.pos.x += n.b0[0] * k; n.pos.z += n.b0[1] * k; n.o.position.x = n.pos.x; n.o.position.z = n.pos.z; } if (n.s <= .01) { n.m = "home"; n.v = 0; n.want = null; A.at = "home"; A.park = 1; } return !0;
    }
    if (n.m === "lotin") { const P = RSL.P[n.bay].in; ez(rsPed(n, P, n.s, 1, T) ? 0 : n.s > P.L - 2 ? .8 : 2.2, 2.6); n.s = Math.min(P.L, n.s + n.v * dt); rsPose(n, P, n.s, dt, n.v); if (n.s >= P.L - .02) { n.m = "lot"; n.v = 0; A.at = "lot"; A.park = 1; } return !0; }
    if (n.m === "lotout") { const P = RSL.P[n.bay].out; if (n.s > P.L - .05 && cl.some((c) => c !== n && c.res && (/lotin|lotgo/.test(c.m) || c.m === "lotout" && c.s < RSL.P[c.bay].out.L - .05))) { n.v = 0; return !0; } ez(rsPed(n, P, n.s, -1, T) ? 0 : 1.4, 2.4); n.s = Math.max(0, n.s - n.v * dt); rsPose(n, P, n.s, dt, -n.v); if (n.s <= .01) { n.m = "lotgo"; n.s = 0; RSL.use[n.bay] = null; } return !0; }
    if (n.m === "lotgo") { const P = RSL.P[n.bay].go, sw = P.L - 9.6 - n.hl, stop = n.s > sw - .4 && n.s < sw + .3 && !rsClear(n, TWN.xr + 1.35, -17.5, 8); ez(stop || rsPed(n, P, n.s, 1, T) ? 0 : 2.2, 3); n.s = Math.min(P.L, n.s + n.v * dt); rsPose(n, P, n.s, dt, n.v); if (n.s >= P.L - .02) { n.m = "road"; n.want = A.out ? "edge" : "home"; n.rk = "a"; n.rt = TWN.R.a[0]; n.rs = rsNear(n.rt.P, n.pos.x, n.pos.z); n.hold = 0; } return !0; }
    return !1;
  }
  // จุดที่รถบ้านต้องหยุดบนถนนวน/ถนนใหญ่ (เรียกจากระบบขับ)
  function rsdRoad(n, x0) {   // คืนระยะที่ต้องหยุด หรือ null
    if (n.want === "home" && n.k === n.rk && n.rt) { n.sh ??= {}; const s = n.sh[n.rt === TWN.R[n.k][0] ? 0 : 1] ??= rsNear(n.rt.P, n.ex, n.zl), d = s - n.rs; if (n.by && d < -.6) n.by = 0; if (!n.by && d > -.6 && d < 14) { n.hp = { x: n.ex + (n.k === "b" ? -13 : 13), z: n.zl }; if (d < .5) { n.m = "back"; n.s = n.E.L; n.q = 0; n.rt = null; return 0; } return d; } } if (n.want === "lot" && n.rk === "a" && n.rt) { const P = RSL.P[n.bay].in, s = n.sl ??= {}, k = n.rt === TWN.R.a[0] ? 0 : 1, e = (s[k] ??= rsNear(n.rt.P, P[0].x, P[0].z)) - n.rs, bz = cl.some((c) => c !== n && c.res && /lotin|lotout|lotgo/.test(c.m)); if (n.by && e < -1.4) n.by = 0; if (bz && !n.by && e > -.2 && e < 9) { n.byT = n.v < .3 ? (n.byT ?? 0) + 1 / 60 : 0; if (n.byT < 3) return Math.max(.1, e - .4); n.by = 1; n.byT = 0; return null; /* v381: ลานจอดไม่ว่างสักที → ไม่จอดขวางปากทาง วนรถไปอีกรอบ (เดิมคันจะเข้ากับคันจะออกรอกันเอง ติดทั้งเมือง) */ } if (!n.by && e < .15 && e > -1.4 && !bz) { n.m = "lotin"; n.s = 0; n.rt = null; } } return null;
  }
  function rsdMain(n) { if (n.want !== "home" || n.k !== "m" || n.dir > 0 || Math.abs(n.pos.z + 4.65) > .3) return 9; const d = n.pos.x - n.ex; if (d < -.6 || d > 16) { d < -.6 && (n.by = 0); return 9; } if (n.by) return 9; n.hp = { x: n.ex + 13, z: n.zl }; if (d < .3) { n.m = "back"; n.s = n.E.L; n.q = 0; return 0; } return d * .8 + .1; }
  function rsdEdge(n) { n.m = "away"; n.o.visible = !1; n.rt = null; if (n.want === "edge") { n.res.at = "away"; } }
  // ---------- ตัวละครประจำตัว + สลับท่าแบบนุ่ม ----------
  function measure405(r,B){
    if(!["Left","Right"].every(side=>B[side+"UpLeg"]&&B[side+"Leg"]&&B[side+"Foot"]))return;
    const a=new H(),b=new H(),q=r.root.getWorldQuaternion(new At()).invert();
    const fit=r.limb405={thigh:0,sole:0};
    for(const side of ["Left","Right"]){
      B[side+"UpLeg"].getWorldPosition(a);B[side+"Leg"].getWorldPosition(b);
      fit.thigh+=a.distanceTo(b)*.5;
      const f=B[side+"Foot"];
      fit.sole+=.5*r.root.worldToLocal(f.getWorldPosition(a)).y;
      fit[side]=f.getWorldQuaternion(new At()).premultiply(q);
    }
  }
  function rsdRig(A) {
    if (A.keep && !ko) return; const rig = A.keep ? kprRig() : Zr(A.look ? A.look.split(" ") : Hh(A.seed, !0), A.h); rig.person.set("idle", 0); rig.person.mixer.update(.4); const B = ccsBandFind(rig), K1 = {}; for (const n of ["LeftArm", "LeftForeArm", "RightArm", "RightForeArm", "LeftUpLeg", "LeftLeg", "RightUpLeg", "RightLeg", "Head", "Neck", "Spine1"]) B[n] && (K1[n] = B[n].quaternion.clone()); measure405(rig,B); ccsHeadK(rig, K1); rig.bfk = { K1 }; A.K1 = K1; A.rig = rig; A.B0 = []; rig.root.traverse((o) => { o.isBone && !/Hand/.test(o.name) && A.B0.push([o, o.quaternion.clone(), o.position.clone()]); if (o.isBone && o.name === "Hips") { A.hb = o; A.h0 = o.position.clone(); } }); A.rs = 1; rig.root.userData.ccsPeople = 1; rig.root.traverse((m) => { m.userData.noMerge = !0; if (m.isMesh) { m.castShadow = m.receiveShadow = !0; m.frustumCulled = !1; } }); rig.root.visible = !1; K.add(rig.root);
  }
  function rsdSnap(A, T = .5) { const r = A.rig; if (!r?.root.visible) return; const B = ccsBandFind(r), S = { p: r.root.position.clone(), q: r.root.quaternion.clone(), b: {}, t: 0, T, h: A.hb?.position.clone() }; for (const n in A.K1) B[n] && (S.b[n] = B[n].quaternion.clone()); A.bl = S; }
  function rsdBlend(A, dt) { const S = A.bl, r = A.rig; if (!S || !r) return; S.t += dt; const u = S.t / S.T; if (u >= 1) { A.bl = null; return; } const e = u * u * (3 - 2 * u), B = ccsBandFind(r); r.root.rotation.order = "YXZ"; /* v376: ลำดับแกนเดิม (XYZ) อ่านมุมหลังเบลนด์กลับมาเป็นพลิกตัว → เดินถอยหลัง */ r.root.position.lerpVectors(S.p, r.root.position.clone(), e); r.root.quaternion.copy(S.q.clone().slerp(r.root.quaternion, e)); for (const n in S.b) B[n] && B[n].quaternion.copy(S.b[n].clone().slerp(B[n].quaternion, e)); if (S.h) A.hb.position.lerpVectors(S.h, A.hb.position.clone(), e); }
  function rsdRest(A) { const r = A.rig; if (!r) return; r.ccsHK && gfkRest({ rig: r }); gyFeet(A); for (const [b, q, p] of A.B0 ?? []) { b.quaternion.copy(q); b.position.copy(p); } /* v385: คืนกระดูกทุกชิ้น สะโพก/หลัง/ไหล่ที่บิดค้างจากท่าเดินไม่ติดไปท่านั่ง */ A.hb && A.hb.position.copy(A.h0); /* v376: คืนความสูงสะโพกจากท่าเดิน/วิ่ง */ const B = ccsBandFind(r); for (const n in A.K1) B[n] && B[n].quaternion.copy(A.K1[n]); r.root.rotation.set(0, A.yaw, 0, "YXZ"); r.yaw = A.yaw; }
  // ---------- เส้นทางเดิน ----------
  function rsdOut(A) { const D = A.dr, g = A.g, L = [[D.in.x, D.in.z, D.y, 1], [D.x, D.z, D.y, 1]]; if (D.lob) L.push([D.x, -57.5, .046], [D.x, -56.5]); else L.push([...yard405(A), .035], [...g.gate, .03], [...g.pave]); return L; }
  function rsdPath(A, to) {   // to = {in:1} | จุดกิจกรรม | {car:[x,z]}
    const D = A.dr, F = A.loc, out = rsdOut(A), rev = (L) => L.slice().reverse(), tail = to.in ? null : [...(to.path ?? []), ...(to.front ? [[...to.front, to.fy]] : [])], home = F?.in || F?.loc, tl = to.in || to.loc || to.car && A.at === "home"; let a = []; const back = F && !F.in ? [...(F.front ? [[...F.front, F.fy]] : []), ...rev(F.path ?? [])] : [];
    if (F?.balc) { if (to.in) return [...back, [F.balc[0], F.balc[1], F.balc[2], 0, 1]]; a = back; } if (to.balc) return [[to.balc[0], to.balc[1], to.balc[2], 0, 1], ...tail, [to.x, to.z, to.y]];
    if (home && tl) { a = F.in ? [out[0], out[1]] : [...back, out[1]]; if (F.loc && to.loc && F.path?.length === 0) a = back; if (to.in) return [...(F.loc ? [...back] : []), out[1], out[0]]; if (to.car) return [...(F.in ? a : back), [...yard405(A), .035], [...rsFront(A), .035], [...to.car, .035]]; return [...a, ...tail, [to.x, to.z, to.y]]; }
    a = F?.in ? out : F?.loc ? [...back, ...(F.path?.length ? [] : []), out[2], out[3], out[4]].filter(Boolean) : back; const b = to.in ? rev(out) : to.loc ? [...rev(out).slice(0, 3), ...(to.m === "broom" ? [] : [out[1]]), ...tail, [to.x, to.z, to.y]] : to.car ? [[...to.car]] : [...tail, [to.x, to.z, to.y]]; const p0 = a.length ? a[a.length - 1] : [A.pos.x, A.pos.z], p1 = b[0], start = new H(p0[0],0,p0[1]), goal = new H(p1[0],0,p1[1]);
    return [...a,...rsLink405(start,goal,!!to.gym),...b];
  }
  function rsLink405(start,goal,exact){
    if(start.distanceToSquared(goal)<.0001)return [];
    const path=dl(start,goal);
    // Keep the final nav cell. Never replace a missing path with a line through a house.
    if(!path?.length){
      const wait=[start.x,start.z];wait.retry405={goal,exact,time:1};
      return [wait];
    }
    const points=path.map(p=>[p.x,p.z]);
    if(!exact&&path.at(-1).distanceToSquared(goal)<.0001)points.pop();
    return points;
  }
  function rsdWalk(A, dt, d) {   // คืน true เมื่อถึงปลายทาง
    const w = A.wp[0]; if (!w) return !0;
    if(w.retry405){
      A.sp=0;
      const retry=w.retry405;
      if((retry.time-=dt)<=0)A.wp.splice(0,1,...rsLink405(new H(A.pos.x,0,A.pos.z),retry.goal,retry.exact));
      return false;
    }
    const dx = w[0] - A.pos.x, dz = w[1] - A.pos.z, l = Math.hypot(dx, dz), door = w[3] && A.lw?.[3] || w[3] && A.wp.length === 1 || A.lw?.[3] && A.lw === A.first; if (w[3] || A.lw?.[3]) { for (const i of A.dr.n) VLG.dt[i] = 1; if (door && VLG.da[A.dr.n[0]] < .75) { A.sp = 0; return !1; } }
    if(l>.001&&A.pos.x< -40&&A.pos.x> -92&&A.pos.z< -10&&A.pos.z> -73){
      const ux=dx/l,uz=dz/l;
      const ahead=p=>{
        const x=p.x-A.pos.x,z1=p.z-A.pos.z,f=x*ux+z1*uz;
        return f>0&&f<Math.min(1.08,l+.26)&&Math.abs(x*uz-z1*ux)<.49;
      };
      const other=RSD.A.find(b=>b!==A&&/^(walk|roam|do)$/.test(b.st)&&!(b.st==="do"&&b.spot?.sit)&&ahead(b.pos));   // v407: คนที่นั่งอยู่แล้วไม่นับเป็นสิ่งกีดขวาง (เดิมคุณยายดารอตาบุญลุกจากเก้าอี้โยกจนค้าง)
      const player=d&&ahead(d.pos);
      if(other||player){
        const p=player?d.pos:other.pos;
        const opposing=other&&(other.vel.x*ux+other.vel.z*uz<-.1);
        const canPass=player||other.st==="do"||opposing||other.sp===0;
        if(canPass&&!w[3]&&!A.lw?.[3]&&!w.pass405&&l>1.45){
          for(const side of [1,-1]){
            const lateral=(p.x-A.pos.x)*uz-(p.z-A.pos.z)*ux;
            if(side*lateral>.08)continue;
            const a=new H(A.pos.x+uz*.69*side,0,A.pos.z-ux*.69*side);
            const b=a.clone().addScaledVector(new H(ux,0,uz),Math.min(l,1.62));
            if(!uk(A.pos,a)||!uk(a,b)||!uk(b,new H(w[0],0,w[1])))continue;
            A.wp.unshift(...[a,b].map(v=>Object.assign([v.x,v.z],{pass405:true})));
            A.sp=0;return false;
          }
        }
        if(Math.hypot(p.x-A.pos.x,p.z-A.pos.z)<.66){A.sp=0;return false}
      }
    }
    if (d && !w.pass405 && Math.hypot(d.pos.x - A.pos.x - dx / (l || 1) * .5, d.pos.z - A.pos.z - dz / (l || 1) * .5) < .75 && (A.hd = (A.hd ?? 0) + dt) < 2.5) { A.sp = 0; return !1; } if ((A.hd ?? 0) > 0) A.hd = Math.max(0, A.hd - dt * .5);
    if (Math.abs(A.pos.x) < 3 && Math.abs(A.pos.z) > vn + .05 && Math.abs(A.pos.z) < vn + 1 && dz * A.pos.z < 0 && l > 1.5 && !ccsCrossingOpen(A.v) && (A.cw = (A.cw ?? 0) + dt) < 75) { A.sp = 0; return !1; } A.cw = 0;   // v389: รอไฟเขียวคนข้ามเหมือนคนอื่น
    const speed=Math.max(.01,A.v),step=Math.min(l,speed*Math.min(.05,dt));
    const nearDoor=w[3]||A.lw?.[3];
    if(l>.0001){
      A.pos.x+=dx/l*step;A.pos.z+=dz/l*step;
      A.vel.set(dx/l*speed,0,dz/l*speed);
      A.yaw+=ccsWrapA(Math.atan2(dx,dz)-A.yaw)*Math.min(1,dt*7);
    }
    let y=w[2]??ccsSurfY(A.pos.x,A.pos.z);
    if(nearDoor&&A.dr&&!A.dr.lob&&!w[4]&&!A.lw?.[4]){
      const D=A.dr,along=(A.pos.x-D.x)*Math.sin(D.ry)+(A.pos.z-D.z)*Math.cos(D.ry);
      const edge=({1:.50,5:.60,6:.65,7:.45,9:.30})[D.no]??.25;
      const u=Math.max(0,Math.min(1,(along-edge)/.39));
      y=D.y+(.035-D.y)*u;
      if(D.no===4&&along>-.85)y=Math.max(.035,Math.min(D.y,.72-(along+.53)*.6));
      if(D.no===9&&along>-.13)y=.36+(.035-.36)*u;
      if(along>-.70&&[1,5,6,7].includes(D.no))y=.29+(.035-.29)*u;
    }
    const rise=Math.min(.05,dt)*2.1;
    A.pos.y+=Math.max(-rise,Math.min(rise,y-A.pos.y));
    A.sp=l>.001?speed:0;
    if(l<=step+.0001&&Math.abs(y-A.pos.y)<.002){
      A.lw=w;A.wp.shift();return !A.wp.length;
    }
    return false;
  }
  // ---------- ขึ้น/ลงรถ ----------
  const rsSide = (A) => { const n = A.car; return rsW(n.pos.x, n.pos.z, n.o.rotation.y, -(n.hw + .50), (A.door?.zr ?? -.3) - .34); };   // v376: ยืนหลังบานประตู (ฝั่งท้ายรถ) บานเปิดไม่ชนตัว
  // v376: จากข้างรถเดินเลียบไปหน้ารถก่อน แล้วค่อยเลี้ยวเข้าทางเดินหน้าบ้าน (ไม่ตัดผ่านชานบ้าน/ต้นไม้)
  const rsFront = (A) => { const n = A.car, y = n.o.rotation.y, st = A.g.step, f = Math.max(n.hl * .6, (st[0] - n.pos.x) * Math.sin(y) + (st[1] - n.pos.z) * Math.cos(y)); return rsW(n.pos.x, n.pos.z, y, -(n.hw + .50), f + .05); };
  function rsdBoard(A, dt, into) {
    const n = A.car, r = A.rig, D = A.door; A.bt += dt; const b = A.bt, E = (a, c) => { const u = Math.max(0, Math.min(1, (b - a) / (c - a))); return u * u * (3 - 2 * u); }; if (D) D.to = b < (into ? 1.95 : 1.85) ? 1 : 0;   // v376: ขาลงเดิมจบฉากก่อนถึงจังหวะสั่งปิด ประตูเลยค้าง
     if (!r) return b > 2.6; if (r.root.parent !== n.o) { r.root.removeFromParent(); n.o.add(r.root); rsdRest(A); } const u = into ? E(.5, 1.9) : 1 - E(.55, 1.95), S0 = new H(-(n.hw + .50), .035, (D?.zr ?? -.3) - .34), SM = new H(-(n.hw + .34), .035, D?.z ?? 0), P1 = A.sq, B = ccsBandFind(r), k = Math.sin(u * Math.PI), sc = A.rs + (1 - A.rs) * u; { const g = 1 - u; r.root.position.set(0, 0, 0).addScaledVector(S0, g * g).addScaledVector(SM, 2 * g * u).addScaledVector(P1, u * u); } r.root.position.y += .05 * k; r.root.scale.setScalar(sc); r.root.rotation.set(-.10 * k, (into ? Math.PI / 2 : -Math.PI / 2) * (1 - Math.min(1, u * 1.15)), 0); r.ccsHK && gfkRest({ rig: r }); const e = Math.max(0, Math.min(1, (u - .12) / .75)); for (const q in A.K1) B[q] && r.carK[q] && B[q].quaternion.copy(A.K1[q]).slerp(r.carK[q], e); r.root.visible = A.vis; r.face?.update?.(dt); return b > (into ? 2.55 : 2.5);
  }
  function rsdFree(A) { const r = A.rig, [x, z1] = rsSide(A); A.pos.set(x, .035, z1); A.yaw = A.car.o.rotation.y - Math.PI / 2; if (r) { r.root.removeFromParent(); K.add(r.root); r.root.scale.setScalar(A.rs); r.root.position.copy(A.pos); rsdRest(A); } A.car.folk = []; }
  // ---------- สมองของแต่ละคน ----------
  function rsdEnd(A) { const S = A.spot; if (S?.mk && MK.nb === A) { MK.nb = null; MK.coin.visible = !1; if (MK.v?.by === A) mkTake(); } if (S) { S.end && ccsSafe(S.end, A); if (S.kid === "swing") PKP.sw[S.ki ?? 0].hold = null; if (S.kid === "spring") (PKP.spA ??= [])[S.ki ?? 0] = 0; if (S.kid === "see") PKP.seeT = null; if (S.seat !== undefined && ua[S.seat]?.who === A) ua[S.seat].who = null; if (S.bch) S.bch.res = null; if (S.ride !== undefined) for (const o of [ccsCoaster, ccsFW]) o?.resv === A && (o.resv = null); if (S.shop) { A.sh = 0; if (A.rig) { ga(A.rig.root, 1); A.rig.root.visible = !1; A.tg ??= visBag(A); } } const f = S.keep ? null : S.front; if (f) { A.pos.x = f[0]; A.pos.z = f[1]; A.pos.y = S.fy ?? ccsSurfY(f[0], f[1]); } } nwpOff(A); if (A.pr) { K.remove(A.pr); A.pr = null; } A.tool && (A.tool.visible = !1); A.dr2 && (A.dr2.visible = !1); A.C = null; A.spot = null; }
  function rsdDo(A, S) {   // เริ่มกิจกรรม
    A.tg && cafDrop(A); A.wt = 0; A.st = "do"; A.sh = A.rq = 0; A.spot = S; A.loc = S; A.q = 0; A.md = 0; A.x = S.x; A.z = S.z; A.y = S.y; A.m = S.kid ?? S.m; A.says = S.says ?? RSD_SAY.sit; A.ly = S.ly; A.R = A.L = null; A.C = null; if (S.yaw !== undefined && !S.kid) A.yaw = S.yaw; A.pos.set(S.x, S.y, S.z); if (S.sit) { A.s = S.sit; A.kind = nwpKind(A, S); } if (A.nf) { K.remove(A.nf); A.nf = null; } A.set = 0; if (S.mk) { A.kq = null; A.kt = 0; A.kd = A.k1 = A.k2 = 0; A.kk = null; }
  }
  function rsdPlan(A, h, rain) { const np = nwpPlan(A, h, rain); if (np) return np; const ae = aerSlot(A, h, rain); if (ae >= 0) return ["aero", ae]; let w = ["in"]; for (const e of A.plan) if (h >= e[0]) w = e.slice(1); if(w[0]==="gym"&&!day403("gym",h)||["cafe","togo"].includes(w[0])&&!day403("cafe",h))return ["in"]; if (A.out) return vpPlan(A, rain); if (A.car && w[0] !== "work" && w[0] !== "in" && rsLot(A, w) && A.at !== "lot" && A.at !== "road" && vpHome(A)) w = ["in"]; if (w[0] === "in" && !rain) { const c = bbqSlot(A, h); if (c >= 0) w = c < 3 && A.mk9 !== BBQ.wk && bbqEarly(h) ? ["mkbuy", c] : ["camp", c]; } if (rain && !["in", "work", "balc", "town", "news", "cafe", "togo", "keep"].includes(w[0]) && !(w[0] === "bike" && A.bk?.at === "town")) w = ["in"]; return w; }
  const RSD_TOWN = [[-25, -9.3], [-14, -9.2], [10, -8.9], [21.4, -9.0], [14.5, -31.2], [-9.6, -27.6], [-1.7, -9.2], [-6.4, -32.4]], RSD_WALK = [[-44.5, -20], [-67.6, -31.1], [-31.5, -45.8], [-41.9, -30], [-7.4, -32.9], [-13.2, -47.4], [-34.5, -20.9], [-9.6, -27.6], [-55, -31.1], [-44.5, -42], [60, -30.5]];
  function rsdRoam(A, L) { let p = null; for (let i = 0; i < 4 && !p?.length; i++) { const t = L[Math.random() * L.length | 0]; if (Math.hypot(t[0] - A.pos.x, t[1] - A.pos.z) < 5) continue; p = dl(A.pos, new H(t[0] + Math.random() - .5, 0, t[1])); } A.wp = (p ?? []).map((q) => [q.x, q.z]); A.lw = null; A.first = null; }
  function rsdGo(A, w, first) {   // เปลี่ยนไปทำสิ่งใหม่
    const n = A.car, k = w[0], ride = k === "work" || k === "town"; if (A.bk && (k === "bike" && A.bk.at === "home" ? (co?.cur?.r ?? 0) > .28 || BK.n > 1 || !bkBay(A.bk, w[1]) : k !== "bike" && A.bk.at === "town" && BK.n > 1)) return;   /* v389: จักรยานออกได้ทีละคัน รอคิว */ A.key = w.join(); A.roam = null; visFree(A); const walk = (to, nx) => { rsdSnap(A); rsdRest(A); if (A.st === "do" && !first) { const f = A.spot; void f; } A.wp = rsdPath(A, to); if (A.gym || n) { let l = 0; for (let i = 1; i < A.wp.length; i++) l += Math.hypot(A.wp[i][0] - A.wp[i - 1][0], A.wp[i][1] - A.wp[i - 1][1]); A.v0 ??= A.v; A.v = A.gym && (k === "gym" || !n) ? (l > 22 ? 2.9 : 1.45) : A.at === "lot" ? (l > 40 ? 2.2 : 1.6) : A.v0; } if (!n && (k === "cafe" || k === "togo" || k === "camp" || k === "mkbuy")) A.v = 1.75; A.nx = nx; A.st = "walk"; A.lw = null; A.first = A.wp[0]; if (A.loc?.in || to.balc && A.loc?.in) { const s = A.wp.shift(); A.pos.set(s[0], s[2] ?? 0, s[1]); A.lw = s; A.first = s; } A.loc = null; };
    const seat = (S) => { if (S?.seat !== undefined) { const u = ua[S.seat]; if (u.who && u.who !== A) return null; u.who = A; } return S; };
    if (A.st === "do") rsdEndSoft(A);
    if (k !== "in" && (k === "balc" ? !A.loc?.in : A.loc?.balc)) { walk({ in: 1 }, "in"); A.key = "_in"; return; }   /* v394: เดิมตั้ง "_" ทำให้เฟรมถัดไปสั่งเดินใหม่ซ้ำทุก 0.1 วิ ระหว่างทาง คนจะขึ้นระเบียง (รวมคนเพิ่งจอดจักรยาน) เลยยืนค้างท่าเดิมหน้าบันได — ให้เดินเข้าตึกจนถึงก่อน แล้วค่อยคิดต่อ */   // v376: ขึ้น/ลงระเบียงต้องผ่านประตูตึกก่อน ไม่เดินทะลุผนัง
    if (bkPlan(A, w, (co?.cur?.r ?? 0) > .28, walk)) return;
    if (ride) { if (n && A.at === "home") return walk({ car: rsSide(A) }, "board"); if (A.out && A.at === "lot") return A.paid ? walk({ car: rsSide(A) }, "board") : walk({ x: CPK.pm[0], z: CPK.pm[1] + .10, y: .07, path: [] }, "pay"); if (A.at === "lot") { A.roam = RSD_TOWN; A.st = "roam"; A.wp = []; A.loc = null; return; } return; }
    if (n && A.at === "home" && rsLot(A, w)) return walk({ car: rsSide(A) }, "board");
    if (n && A.at === "lot" && !rsLot(A, w)) return A.paid ? walk({ car: rsSide(A) }, "board") : walk({ x: CPK.pm[0], z: CPK.pm[1] + .10, y: .07, path: [] }, "pay");   // v407: จ่ายค่าจอดที่ตู้ก่อน
    if (k === "in") return walk({ in: 1 }, "in"); if (k === "stroll" || k === "news") { const W9 = k === "news" ? NWP_W : RSD_WALK; if (A.loc?.in || A.loc?.loc) { walk({ x: -44.5, z: -40, y: .05, path: [] }, "roam"); A.rl = W9; } else { A.st = "roam"; A.wp = []; A.loc = null; } A.roam = W9; return; }
    const S = seat(rsdSpot(A, k, w[1])); if (!S && A.at === "lot") { A.st = "roam"; A.roam = RSD_TOWN; A.wp = []; A.loc = null; return; } if (!S) { A.roam = RSD_WALK; walk({ x: -44.5, z: -40, y: .05, path: [] }, "roam"); return; } A.to = S; walk(S, "do");
  }
  function rsdEndSoft(A) { const loc = A.spot; rsdSnap(A); rsdEnd(A); A.loc = loc; }
  // วางทุกคนให้ตรงกับเวลาทันที (ตอนเปิดเกม หรือข้ามเวลานอน)
  function rsdJump(h, rain) {
    bkJump(); visJump(); for (const s of RSL.use.keys()) RSL.use[s] = null; for (const A of RSD.A) if (A.out) { rsdEnd(A); A.rv = null; } for (const A of RSD.A) if (A.out) ccsSafe(vpRoll, A, 1); for (const A of RSD.A) { if (A.keep && A.spot?.keep && KPR.st !== "off" && A.st === "do") continue; rsdEnd(A); A.bl = null; const w = rsdPlan(A, h, rain); if (w[0] === "mkbuy") { A.mk9 = BBQ.wk; w[0] = "camp"; } const n = A.car, k = w[0]; A.key = w.join(); A.wp = []; A.roam = null; A.bt = 0; if (A.out && !RSL.use.includes(null)) w[0] = "work"; if (n) { if (A.rig && A.rig.root.parent !== K) { A.rig.root.removeFromParent(); K.add(A.rig.root); A.rig.root.scale.setScalar(A.rs); } A.rig && ga(A.rig.root, 1); /* v389: รถที่จางหายตรงขอบเมืองพาคนขับจางไปด้วย ต้องคืนตัวให้เห็น */ n.folk = []; n.rt = null; n.hp = null; n.want = null; n.v = 0; A.door && (A.door.a = A.door.to = 0); if (w[0] === "work") { n.m = "away"; n.want = "edge"; n.o.visible = !1; n.pos.set(9999, 0, 9999); A.at = "away"; A.st = "car"; rsdSeatIn(A); continue; } n.o.visible = !0; ga(n.o, 1); if (rsLot(A, w)) { const b = rsFree(); RSL.use[b] = A; n.bay = b; n.m = "lot"; A.at = "lot"; const P = RSL.P[b].in, p = P[P.length - 1]; n.pos.set(p.x, 0, p.z); n.yaw = RSL.B[b][1] > 0 ? 0 : Math.PI; A.pk0 = gameT() - (.5 + Math.random() * 3) / 24; A.paid = 0; } else { n.m = "home"; A.at = "home"; n.pos.set(A.g.car[0], 0, A.g.car[1]); n.yaw = A.g.ry; n.s = 0; } n.o.position.copy(n.pos); n.o.rotation.y = n.yaw; }
      if (k === "in" || k === "work" || w[0] === "work") { A.st = "in"; A.loc = { in: 1 }; A.pos.set(A.dr.in.x, A.dr.y, A.dr.in.z); } else if (k === "town" || k === "stroll" || k === "news" || k === "bike") { k === "bike" && bkJumpTo(A, w); A.st = "roam"; A.roam = k === "news" ? NWP_W : k !== "stroll" ? RSD_TOWN : RSD_WALK; const p = A.roam[A.n % A.roam.length]; A.pos.set(p[0], ccsSurfY(p[0], p[1]), p[1]); A.loc = null; } else { const S = rsdSpot(A, k, w[1]); if (S?.seat !== undefined) { const u = ua[S.seat]; if (u.who && u.who !== A) { A.st = "roam"; A.roam = RSD_WALK; A.pos.set(-44.5, .05, -30); A.loc = null; continue; } u.who = A; } S ? rsdDo(A, S) : A.at === "lot" && n ? (A.st = "roam", A.roam = RSD_TOWN, A.pos.set(n.pos.x - 1.35, .05, -11.4), A.loc = null) : (A.st = "in", A.loc = { in: 1 }); } A.rig && (A.rig.root.visible = !1); rsdRest(A); }
  }
  function rsdSeatIn(A) { const r = A.rig, n = A.car; if (!r) return; if (r.root.parent !== n.o) { r.root.removeFromParent(); n.o.add(r.root); } r.root.scale.setScalar(1); r.root.position.copy(A.sq); r.root.rotation.set(0, 0, 0); r.ccsHK && gfkRest({ rig: r }); n.folk = [r]; carPose(r, n.o, 1, 0, 0, null); }
  function rsdTick(t, dt) {
    const d = Le[0]; if (!d || !RSD.ready || !VLG.wi || !mr() || !qt.ready) return; dt = Math.min(dt, .05); const h = j.time % 1 * 24, rain = (co?.cur?.r ?? 0) > .28, jump = RSD.h === undefined; RSD.h = h; RSD.clk = t; if (jump) { rsdJump(h, rain); KPR.sync = 1; } RSD.t += dt; const night = yE > .5; let made = 0; for (const k in RSD.occ) RSD.occ[k] = 0; RSD.hold = []; VLG.dt.fill(0);
    for (const A of RSD.A) {
      const n = A.car; if (!A.dr.lob) RSD.occ[A.dr.id] = (RSD.occ[A.dr.id] ?? 0) + (A.st === "in" ? 1 : 0); const cx = A.st === "car" || /board/.test(A.st) ? n.pos : A.pos, q = A.d = Math.hypot(cx.x - d.pos.x, cx.z - d.pos.z); A.vis = !Se && q < 74 && A.st !== "in"; if (A.vis && !A.rig && !made && RSD.t > .25) { made = 1; RSD.t = 0; ccsSafe(rsdRig, A); }
      if (n) { if (n.hp && n.m !== "home") { n.hp.o = n; RSD.hold.push(n.hp); } if (n.m === "home") n.hp = null; const D = A.door; if (D) { D.a += (D.to - D.a) * Math.min(1, dt * 5.5); D.g.rotation.y = D.a * 1.12; } n.bm.visible = night && n.folk.length > 0; n.hl0.intensity = night && n.folk.length ? 10 : 0; }
      const w = rsdPlan(A, h, rain), key = w.join(), chg = key !== A.key;
      if (A.st === "car") {
        if (n.m === "away" && A.out) ccsSafe(vpTick, A); if (n !== A.car) continue; if (n.m === "away") { if (rsLot(A, w)) { if (n.want !== "lot") { const b = rsFree(); if (b >= 0) { RSL.use[b] = A; n.bay = b; n.want = "lot"; } else if (!A.out) n.want = "home"; } } else if (w[0] !== "work") n.want = "home"; A.key = key; } if (A.park) { A.park = 0; A.out && vpIn(A); A.st = "unboard"; A.bt = 0; n.folk = []; A.key = key; } continue; }
      if (A.st === "unboard") { if (rsdBoard(A, dt, !1)) { rsdFree(A); A.loc = null; if (A.at === "lot") { if (w[0] !== "town" && rsLot(A, w)) { A.st = "roam"; A.roam = RSD_TOWN; A.wp = rsExit(n); A.ps = 0; A.key = "_"; A.lw = null; A.first = null; } else if (w[0] === "town") { A.st = "roam"; A.roam = RSD_TOWN; A.wp = rsExit(n, 1); A.lw = null; A.first = null; } else { A.st = "board"; A.bt = 0; } } else { const S0 = A.g.step; A.st = "walk"; A.wp = [[...rsFront(A), .035], [...S0, .035], [A.dr.x, A.dr.z, A.dr.y, 1], [A.dr.in.x, A.dr.in.z, A.dr.y, 1]]; A.nx = "in"; A.lw = null; A.first = null; A.key = "in"; } } continue; }
      if (A.st === "bike") { bkStep(A, dt, d); continue; }
      if (A.st === "pay") { if (A.at !== "lot") { A.st = "roam"; A.wp = []; } else ccsSafe(() => cpkPay(A, dt, d, t)); continue; }
      if (A.st === "board") { A.tg && cafDrop(A); if (rsdBoard(A, dt, !0)) { A.st = "car"; n.folk = A.rig ? [A.rig] : []; if (A.rig) { A.rig.root.position.copy(A.sq); A.rig.root.rotation.set(0, 0, 0); A.rig.root.scale.setScalar(1); } if (A.at === "home") { n.m = "out"; n.s = 0; } else { n.m = "lotout"; n.s = RSL.P[n.bay].out.L; } A.at = "road"; } continue; }
      if (chg && !(A.st==="walk"&&!A.wp[0]?.retry405&&(A.lw?.[3]||A.wp[0]?.[3]||A.wp[0]?.[4]||A.wp[0]?.[2]!==undefined&&A.dr?.no<=12&&Math.hypot(A.pos.x-A.dr.x,A.pos.z-A.dr.z)<4)) && !A.rg && !(A.keep && kprBusy(A)) && !(A.st === "walk" && (A.nx === "board" || A.nx === "pay" || A.nx === "bkgo" || A.key === "_in")) && (!RSD.busy || t - RSD.busy > .12)) { RSD.busy = t; rsdGo(A, w); }
      if (A.st === "in") { A.nf && (A.nf.visible = !1); A.tg && cafDrop(A); if (A.rig) A.rig.root.visible = !1; continue; } const r = A.rig, see = A.vis && r && (q < 9 || (folSp.center.set(A.pos.x, A.pos.y + .8, A.pos.z), folSp.radius = 1.6, folFr.intersectsSphere(folSp))); if (r) r.root.visible = A.vis && (see || q < 16 || !!A.bl);   // v376: คนที่อยู่นอกจอไม่ต้องวาด
      if (A.st === "walk" || A.st === "roam") {
        let done = !1; if (A.hld > 0) { A.hld -= dt; A.sp = A.hsp ?? 0; } else if (A.st === "roam" && (A.ps = (A.ps ?? 0) - dt) > 0) A.sp = 0; else if (rsdWalk(A, dt, d)) { if (A.st === "roam") { A.ps = 2 + Math.random() * 4; rsdRoam(A, A.roam ?? RSD_WALK); } else done = !0; } if (done) { if (A.nx === "in") { A.st = "in"; A.loc = { in: 1 }; A.pos.set(A.dr.in.x, A.dr.y, A.dr.in.z); if (r) r.root.visible = !1; } else if (A.nx === "do") { rsdSnap(A); rsdDo(A, A.to); } else if (A.nx === "roam") { A.st = "roam"; A.ps = 0; A.loc = null; A.wp = []; } else if (A.nx === "bkgo") bkBegin(A); else if (A.nx === "pay") { if (CPK.who && CPK.who !== A) { A.st = "roam"; A.ps = 3 + Math.random() * 3; A.wp = []; A.key = "_"; } else { A.st = "pay"; A.py = 0; A.pC = null; A.cn = 0; } } else { A.st = "board"; A.bt = 0; } continue; }
        if (!A.sp) A.vel.set(0, 0, 0); if (see) { A.ac = (A.ac ?? 0) + dt; if (q > 32 && (A.sk = (A.sk ?? 0) + 1) % 2) continue; r.root.position.copy(A.pos); r.root.rotation.set(0, r.yaw, 0, "YXZ"); Qi(r, A.ac, A.sp ?? 0, A.yaw); A.ac = 0; rsdBlend(A, dt); A.tg ? cafCarry(A, dt) : nwpCarry(A, dt); A.say -= dt; if (q < 2.6 && A.say < 0 && !js.classList.contains("on")) { A.say = 14 + Math.random() * 10; Ln(A.pos.clone().setY(A.pos.y + A.h + .35), ccsWearTalk(nwpSay(A, [`หวัดดีเจ้าขนฟู ${A.name}เองนะ`, "ออกมาเดินเล่นเหมือนกันเหรอ", "วันนี้อากาศดีเนอะ"][Math.random() * 3 | 0]))); } } continue;
      }
      if (A.st === "do" && A.spot?.keep) { ccsSafe(() => kprDuty(A, t, dt, d)); continue; }
      if (A.st === "do" && A.spot?.shop && r) { if (A.vis) visShop(A, dt); else A.sh = 1; continue; }
      if (A.st === "do" && A.spot?.ride !== undefined && r && visRide(A, A.spot, dt)) { r.root.visible = A.d < 110 && !Se; continue; }
      if (A.st === "do" && r && A.vis) { const S = A.spot; A.vel.set(0, 0, 0); if (!A.set) { A.set = 1; rsdRest(A); if (S.sit) { A.pr && K.remove(A.pr); A.pr = S.caf !== undefined ? cafCup(A.kind, A.seed) : S.camp ? bbqProp(A.seed) : bfkProp(A.kind); if (S.caf !== undefined) { K.add(A.pr); A.Rw = A.Lw = null; A.wv = 0; A.pr.position.set(S.x + Math.sin(S.yaw) * .5, CAF.Y + .69, S.z); } bfkSeat(A); } else if (S.gym) r.root.position.set(A.x, A.y, A.z); else if (!S.kid) { r.root.position.set(A.x, A.y, A.z); A.C = wkInit(r, RSD.g, { bx: A.x, bz: A.z, y: A.y, yaw: A.yaw }); const tk = { water: "can", bwater: "can", broom: "broom", bbq: "tongs" }[A.m]; if (tk) { A.tk !== tk && (A.tool = rsdTool(tk), A.tk = tk); A.tool.visible = !0; } else if (A.tool) A.tool.visible = !1; } } if (!see) { A.pr && (A.pr.visible = !1); continue; } if (A.bl) { A.hb && A.hb.position.copy(A.h0); if (S.sit) { r.root.position.copy(A.base); r.root.rotation.set(-A.lean, S.sit[4], 0, "YXZ"); } }   /* v385: ช่วงค่อย ๆ เปลี่ยนท่า ต้องเริ่มจากท่านั่งจริงทุกเฟรม (เดิมเอาผลเฟรมก่อนมาผสมซ้ำ ตัวเลยค้างที่ความสูงและทิศตอนยืน = นั่งลอย หันหลังให้โต๊ะ) */ S.act ? S.act(A, d, t, dt) : S.caf !== undefined ? (A.np != null ? nwpCaf : cafPose)(A, d, t, dt) : S.mk ? mkAct(A, d, t, dt) : S.togo ? cafToGo(A, d, t, dt) : S.sit ? bfkPose(A, d, t, dt) : S.gym ? gymAct(A, d, t, dt) : S.kid ? rsdKid(A, d, t, dt) : rsdWork(A, d, t, dt); rsdBlend(A, dt); if (S.kid === "slide") A.pos.set(r.root.position.x, r.root.position.y, r.root.position.z); } else if (A.st === "do") { A.pr && (A.pr.visible = !1); A.ppO && (A.ppO.visible = !1); A.tool && (A.tool.visible = !1); A.set = 0; A.pr && (K.remove(A.pr), A.pr = null); }
    }
    ccsSafe(bkAmb, t, dt);
    for (let i = 0; i < VLG.da.length; i++) { const a = VLG.da[i], b = VLG.dt[i] * 1.45; if (a !== b) VLG.da[i] = Math.abs(b - a) < .004 ? b : a + (b - a) * Math.min(1, dt * 5); }
  }
  const rsdPeople = () => RSD.A.filter((A) => A.st === "walk" || A.st === "roam" || /board/.test(A.st) || A.st === "bike" && /take|wait|off|put/.test(A.bk.m));
  // คนยืนทำงาน: มือจับเครื่องมือจริง
  function rsdWork(S, d, t, dt) {
    const q = S.d, C = S.C, r = S.rig; if (q > 30 && (S.sk = (S.sk ?? 0) + 1) % 3) return; if (q > 30) dt *= 3; const y = S.yaw, c = Math.cos(y), s = Math.sin(y), near = Math.hypot(d.pos.x - S.x, d.pos.z - S.z) < 5.2; if (near && !S.near) S.wv = 2.4; S.near = near; S.wv = Math.max(0, S.wv - dt); S.say -= dt; if (near && S.say < 0 && !js.classList.contains("on")) { S.say = 13 + Math.random() * 10; Ln(new H(S.x, S.ly ?? 1.85, S.z), ccsWearTalk(S.says[Math.random() * S.says.length | 0])); }
    const cyc = t * .22 + S.ph, side = S.m === "broom" ? .115 * Math.sin(cyc) : S.m === "water" ? .55 * Math.sin(cyc) : S.m === "bwater" ? .35 * Math.sin(cyc * .8) : 0, X1 = S.x + side * c, Z1 = S.z - side * s, P = (x, h, z1) => new H(C.bx + x * c + z1 * s, S.y + h, C.bz - x * s + z1 * c), V = (x, h, z1) => new H(x * c + z1 * s, h, -x * s + z1 * c); let R1, L1, aR = null, aL = null, nR = null, nL = null, gR = .6, gL = .1, lx = .3 * Math.sin(t * .3 + S.ph), hx = .1, ln = .03; const yd = near ? Math.max(-1, Math.min(1, ccsWrapA(Math.atan2(d.pos.x - S.x, d.pos.z - S.z) - y))) : null;
    if (S.m === "water" || S.m === "bwater") { const lo = S.m === "water" ? -.10 : .06; R1 = P(-.12, .80 + lo, .30); L1 = P(.24, .72, .06); aR = V(0, .25, 1); gR = 1; hx = .42; ln = S.m === "water" ? .24 : .08; lx = .12 * Math.sin(t * .8); }
    else if (S.m === "broom") { const sw = Math.sin(t * 2.4 + S.ph); L1 = P(.05 + sw * .05, 1.02*S.h/1.5, .24); R1 = P(-.025 + sw * .13, .74*S.h/1.5, .32); aR = aL = V(-sw * .20, 1, -.20).normalize(); gR = gL = 1; hx = .36; ln = .14; lx = sw * .15; }
    else if (S.m === "bbq") { const u = t * .5 + S.ph, f = Math.max(0, Math.sin(u)), g2 = f * f; const cp = S.spot?.camp; R1 = P(-.12 + .10 * Math.sin(u * 3) * g2, (cp ? .765 : 1.02) - .02 * g2, (cp ? .36 : .28) + (cp ? .06 : .12) * g2); L1 = cp ? P(.24, .60, .10) : P(.22, .80, .10); aR = cp ? V(0, .26, -.96).normalize() : V(0, .7, -.6).normalize(); gR = 1; hx = .30; ln = .08; }
    else if (S.m === "stand") { const u = Math.sin(t * .6 + S.ph) * .01; R1 = P(-.045, .86 + u, .235); L1 = P(.045, .88 + u, .245); nR = V(.4, 0, -1); nL = V(-.4, 0, -1); gR = gL = .25; lx = .5 * Math.sin(t * .21 + S.ph); hx = -.02; ln = .0; }
    else { const u = Math.sin(t * .5 + S.ph) * .03; R1 = P(-.24 + u, .955, .33); L1 = P(.24 + u, .955, .33); nR = nL = V(0, -1, 0); gR = gL = .5; ln = .10; lx = .6 * Math.sin(t * .17 + S.ph); hx = .16; }
    if (yd != null) { lx = yd; if (S.y > 1) hx = .5; } if (S.wv > 0) { const w1 = .09 * Math.sin(t * 10); if (S.m === "broom") { R1 = P(-.32 + w1, 1.42, .16); aR = null; nR = V(0, 0, 1); gR = 0; } else { L1 = P(.32 + w1, 1.42, .16); nL = V(0, 0, 1); gL = 0; } }
    wkPose(C, r, dt, t, { R: R1, L: L1, aR, aL, nR, nL, gR, gL, look: [lx, hx], ln, bx: X1, bz: Z1, yaw: y, bs: 3, max: 0, st: 1.3, hd: S.m === "broom" ? 20 : 9 }); r.face?.update?.(dt);
    const T = S.tool; if (!T) return; if (S.m === "broom") { broom405(T,C,V,S.y,S.wv>0); } else if (S.m === "bbq") { T.quaternion.setFromUnitVectors(new H(0, -1, 0), V(0, -.55, .85).normalize()); T.position.copy(C.pR); } else { const tip = .42 + .22 * Math.sin(t * 1.1 + S.ph); T.rotation.set(S.wv > 0 ? .1 : tip, y, 0, "YXZ"); T.position.copy(C.pR).add(V(0, -.075, .0)); rsdDrip(S, T, S.wv <= 0 && tip > .34, t); }
  }
  // สายน้ำจากฝักบัว
  function rsdDrip(S, T, on, t) {
    if (!S.dr2) { const N = 26, g = new qe(); g.setAttribute("position", new Fe(new Float32Array(N * 3), 3)); S.dr2 = new bs(g, new ls({ color: 0xcfeeff, size: .030, transparent: !0, opacity: .8, depthWrite: !1 })); S.dr2.frustumCulled = !1; S.dr2.userData.noMerge = S.dr2.userData.noOcc = !0; K.add(S.dr2); } S.dr2.visible = on && S.d < 26; if (!S.dr2.visible) return; T.updateMatrixWorld(!0); const a = T.localToWorld(new H(0, .02, .27)), f = new H(0, 0, 1).transformDirection(T.matrixWorld).setY(0).normalize(), p = S.dr2.geometry.attributes.position, n = p.count, sx = f.z, sz = -f.x, fl = S.y + (S.m === "water" ? .32 : .25), H1 = Math.max(.2, a.y - fl), tm = Math.sqrt(2 * H1 / 9.8); for (let i = 0; i < n; i++) { const u = (t * 2.6 + i / n * 7.31) % 1, q = u * tm, w = (i * 37 % 13 / 13 - .5) * .10; p.setXYZ(i, a.x + f.x * (.55 * q + .02) + sx * w * (.4 + u), a.y - 4.9 * q * q, a.z + f.z * (.55 * q + .02) + sz * w * (.4 + u)); } p.needsUpdate = !0;
  }
  // ---------- เด็ก ๆ ----------
  function rsdSeat(r, hip, pitch, yaw, th, kn, R1, L1, dt, hy = 0, hx = 0, g = 1) {   // จัดท่านั่ง: สะโพกอยู่ตรงจุด มือจับตามจุด
    const B = ccsBandFind(r), X1 = CLK.x; for (const n in r.bfk.K1) B[n] && B[n].quaternion.copy(r.bfk.K1[n]); r.root.rotation.set(pitch, yaw, 0, "YXZ"); r.yaw = yaw; r.root.position.copy(hip); ccsBandMs(r, "LeftUpLeg", X1, th); ccsBandMs(r, "RightUpLeg", X1, th); ccsBandMs(r, "LeftLeg", X1, kn); ccsBandMs(r, "RightLeg", X1, kn); ccsBandMs(r, "Head", CLK.y, hy); ccsBandMs(r, "Head", X1, hx); r.root.updateMatrixWorld(!0); const a = B.LeftUpLeg.getWorldPosition(new H()).add(B.RightUpLeg.getWorldPosition(new H())).multiplyScalar(.5); r.root.position.add(hip).sub(a); r.root.updateMatrixWorld(!0); r.face?.update?.(dt); if (!R1) return; const M = r.root.matrixWorld, wd = (x, y, z1) => new H(x, y, z1).transformDirection(M); ccsHands(r, dt, [{ s: "Right", t: R1, p: wd(-.8, -.5, -.3), n: wd(.6, 0, .6), g }, { s: "Left", t: L1, p: wd(.8, -.5, -.3), n: wd(-.6, 0, .6), g }], { max: 0, base: r.root.position.clone(), st: 1.25 });
  }
  function rsdKid(k, d, t, dt) {
    const r = k.rig, q = Math.hypot(d.pos.x - k.x, d.pos.z - k.z); if (q > 34 && (k.sk = (k.sk ?? 0) + 1) % 2) { k.dt = dt; return; } if (q > 34) dt += k.dt ?? 0; k.q += dt; const near = q < 6; k.say = (k.say ?? 4) - dt; if (near && k.say < 0 && !js.classList.contains("on")) { k.say = 11 + Math.random() * 9; Ln(new H(k.x, 2.1, k.z), ccsWearTalk({ swing: ["สูงอีก ๆ!", "ฮี่ ๆ สนุกจัง"], slide: ["วี้ดดด!", "เอาอีกรอบ!"], spring: ["ปิ๊บ ๆ ลูกเจี๊ยบไปแล้ว!", "โยก ๆ ๆ"], tramp: ["ดูเรากระโดดสูงสิ!", "เด้ง ๆ!"], see: ["ขึ้น… ลง… ขึ้น!", "ถึงตาเราลอยแล้ว!"] }[k.m][Math.random() * 2 | 0], .4)); }
    if (k.m === "see") return seeRide(k, t, dt);
    if (k.m === "swing") { const S = PKP.sw[k.spot?.ki ?? 0], A = .60 * Math.min(1, k.q / 6), a = A * Math.sin(t * 2.42), v = Math.cos(t * 2.42); S.hold = a; const p = S.g.position, L = 1.60, at = (x, l) => new H(p.x + x, p.y - l * Math.cos(a), p.z - l * Math.sin(a)); const pump = v < 0 ? 1 : 0; k.pu = (k.pu ?? 0) + (pump - (k.pu ?? 0)) * Math.min(1, dt * 6); rsdSeat(r, at(0, L - .075), a - .10 + .20 * (.5 - k.pu), 0, -1.35 - .15 * k.pu, .25 + 1.05 * (1 - k.pu), at(-.21, L - .50), at(.21, L - .50), dt, 0, .05); }
    else if (k.m === "spring") { const ki = k.spot?.ki ?? 0, s = PKP.sp[ki], a = .26 * Math.sin(t * 4.1) * (.6 + .4 * Math.sin(t * .4)); (PKP.spA ??= [])[ki] = a; s.rotation.x = a; s.updateMatrixWorld(!0); const at = (x, y, z1) => s.localToWorld(new H(x, y, z1)); rsdSeat(r, at(0, .515, -.06), a, s.rotation.y, -1.15, .85, at(-.17, ki ? .55 : .53, .10), at(.17, ki ? .55 : .53, .10), dt, .2 * Math.sin(t * .7), 0); }
    else if (k.m === "tramp") { const T = 1.02, u = k.q / T % 1, y = u < .16 ? -.10 * Math.sin(u / .16 * Math.PI) : 1.15 * 4 * ((u - .16) / .84) * (1 - (u - .16) / .84), up = Math.max(0, y) / 1.15, B = ccsBandFind(r); for (const n in r.bfk.K1) B[n] && B[n].quaternion.copy(r.bfk.K1[n]); const yw = k.q * .7; r.root.rotation.set(0, yw, 0); r.yaw = yw; r.root.position.set(k.x, .53 + y, k.z); const cr = u < .16 ? Math.sin(u / .16 * Math.PI) : 0, tk = Math.floor(k.q / T) % 3 === 1 ? up : up * .25; for (const s of ["Left", "Right"]) { ccsBandMs(r, s + "UpLeg", CLK.x, -.7 * cr - 1.1 * tk); ccsBandMs(r, s + "Leg", CLK.x, 1.2 * cr + 1.4 * tk); } r.root.updateMatrixWorld(!0); const M = r.root.matrixWorld, H1 = r.root.scale.x, w = (x, h, z1) => new H(x, h, z1).applyMatrix4(M), wd = (x, h, z1) => new H(x, h, z1).transformDirection(M), e = .75 + .75 * up; void H1; ccsHands(r, dt, [{ s: "Right", t: w(-.34 - .04 * up, e, .06), p: wd(-1, -.3, 0), n: wd(0, 0, 1), g: 0 }, { s: "Left", t: w(.34 + .04 * up, e, .06), p: wd(1, -.3, 0), n: wd(0, 0, 1), g: 0 }], { max: 0, base: r.root.position.clone(), st: 1.25 }); r.face?.update?.(dt); }
    else { const [tx, tz] = PKP.tower, u = k.q % 12.4, W = (x, y, z1, yw, v) => { if (k.md !== 1) { k.md = 1; r.root.rotation.set(0, yw, 0); gfkRest({ rig: r }); const B = ccsBandFind(r); for (const n in r.bfk.K1) B[n] && B[n].quaternion.copy(r.bfk.K1[n]); } r.root.position.set(tx + x, .06 + y, tz + z1); Qi(r, dt, v, yw); }, E = (a, b) => Math.max(0, Math.min(1, (u - a) / (b - a))); if (u < 3.0) { const e = E(0, 3.0); W(-1.38 + .62 * e, 1.22 * e, 0, Math.PI / 2, 1.2); } else if (u < 4.0) { W(-.76 + 1.16 * E(3, 4), 1.27, 0, Math.PI / 2, 1.3); } else if (u < 6.8) { k.md = 2; const e = E(4.7, 6.3), v = .05 + .93 * e * e, p = pkSlide(v), p2 = pkSlide(Math.min(1, v + .04)), an = Math.atan2(p[1] - p2[1], p2[0] - p[0]); rsdSeat(r, new H(tx + p[0], .06 + p[1] + .085, tz), -.10 + Math.min(.7, an) * -.35, Math.PI / 2, -1.42, .10, new H(tx + p[0] + .05, .06 + p[1] + (e > .05 && e < .98 ? .62 : .26), tz + .30), new H(tx + p[0] + .05, .06 + p[1] + (e > .05 && e < .98 ? .62 : .26), tz - .30), dt, 0, 0, .2); } else { const P = [[2.8, 0], [3.0, -.75], [1.6, -1.12], [-.6, -1.15], [-1.5, -.55], [-1.38, 0]], e = E(6.8, 12.4) * (P.length - 1), i = Math.min(P.length - 2, e | 0), f = e - i, a = P[i], b = P[i + 1], yw = Math.atan2(b[0] - a[0], b[1] - a[1]); k.yw = (k.yw ?? yw) + ccsWrapA(yw - (k.yw ?? yw)) * Math.min(1, dt * 8); W(a[0] + (b[0] - a[0]) * f, 0, a[1] + (b[1] - a[1]) * f, k.yw, 1.7); } }
  }
