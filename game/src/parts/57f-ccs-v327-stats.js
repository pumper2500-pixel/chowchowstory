  // ===== v327: ค่าพลังเฉพาะตัวของของสวมใส่ทุกชิ้น =====
  //   ทุกชิ้นมีชุดค่าพลังของตัวเอง ไม่ซ้ำกับชิ้นอื่นในช่องเดียวกัน · ตั้งตามหน้าที่จริงของของชิ้นนั้น
  //   (บูตขุดดิน → ขุดเก่ง · หมวกกันแดด → ทนร้อน · ชุดนักสืบ → นักสืบ · ของหรู → เสน่ห์/โชค)
  //   แต้มรวมตามระดับของ: ของพื้นฐาน 2 · ของทั่วไป 3 · ของพิเศษ/ราคาสูง 4–5 · ของรางวัลหายาก 6–8
  //   nose จมูกไว · dig ขุดเก่ง · det นักสืบ · luck โชคดี · speed ขาไว · stam อึดทน · charm เสน่ห์ · heat ทนร้อน
  var CCS_STAT327 = {
    // ---------- หมวกพื้นฐาน ----------
    straw: { heat: 2, stam: 1 },              // หมวกฟางกันแดด
    beanie: { stam: 1, charm: 1 },            // ไหมพรมอุ่น
    party: { charm: 1, luck: 1 },             // งานปาร์ตี้
    crown: { charm: 3, luck: 1 },             // มงกุฎทอง
    ribbon: { charm: 2 },                     // โบว์ชมพู
    // ---------- หมวก cc ----------
    "cc:Hat_01": { heat: 2, luck: 1 },                 // บักเก็ตฟ้า กันแดด
    "cc:Hat_02": { charm: 2, speed: 1 },               // ลายธงชาติ
    "cc:Hat_03": { speed: 1, charm: 1, stam: 1 },      // กบตาโต กระโดดเก่ง
    "cc:Hat_04": { heat: 3, charm: 1 },                // ร่มสีรุ้ง บังแดดเต็ม
    "cc:Hat_05": { stam: 2, heat: 1 },                 // ไหมพรมน้ำตาล
    "cc:Hat_06": { luck: 2, dig: 1 },                  // ที่ปั๊มชักโครก ตลกโชคดี
    "cc:Hat_07": { charm: 2, speed: 1 },      // หูฟังชมพู ฟังเพลงเดินเพลิน
    "cc:Hat_08": { heat: 1, speed: 2 },                // แก๊ปขาว นักกีฬา
    "cc:Hat_09": { stam: 3 },                          // ผ้าคาดหัวญี่ปุ่น สู้ไม่ถอย
    "cc:Hat_10": { speed: 2, nose: 1 },                // หูกระต่ายเทา
    "cc:Hat_11": { stam: 2, charm: 1 },                // บีนนี่แดง
    "cc:Hat_12": { dig: 2, stam: 1 },                  // เขาวัว ดันดินเก่ง
    "cc:Hat_13": { stam: 2, heat: 2 },                 // หมวกดื่มน้ำ ไม่หิวน้ำ
    "cc:Hat_14": { heat: 2, charm: 1 },                // ปีกส้ม
    "cc:Hat_15": { charm: 4, luck: 3 },                // มงกุฎราชา
    "cc:Hat_16": { det: 3, nose: 1 },                  // ตำรวจ
    "cc:Hat_17": { stam: 3, dig: 1, heat: 1 },         // ไวกิ้ง นักรบ
    "cc:Hat_18": { charm: 2, det: 1 },                 // ทรงสูง สุภาพบุรุษ
    "cc:Hat_19": { luck: 1, stam: 1, nose: 1 },        // กะลาสี
    "cc:Hat_20": { speed: 2, luck: 1 },                // ใบพัด
    "cc:Hat_21": { charm: 2, nose: 1 },                // เบเร่ต์ ศิลปิน
    "cc:Hat_22": { luck: 2, speed: 1 },                // หูแมว แมวเก้าชีวิต
    "cc:Hat_23": { charm: 3 },                         // แฟนซี
    "cc:Hat_24": { speed: 2, charm: 1 },               // หูกระต่ายชมพู
    "cc:Hat_25": { dig: 3, nose: 1, det: 1 },          // นักขุดเหมือง มีไฟฉาย
    "cc:Hat_26": { luck: 2, speed: 1, nose: 1 },       // โรบินฮู้ด
    "cc:Hat_27": { det: 3, nose: 2 },                  // นักสืบ
    "cc:Hat_28": { charm: 1, det: 2 },                 // โบว์เลอร์
    "cc:Hat_29": { heat: 4 },                          // ซอมเบรโร บังแดดสุด
    "cc:Hat_30": { charm: 2, luck: 1 },                // หน้ายิ้ม
    "cc:Hat_31": { luck: 3, charm: 1 },                // กล่องของเล่น
    "cc:Hat_32": { luck: 2, nose: 2 },                 // เห็ดแดง ป่าลึก
    "cc:Hat_33": { speed: 1, stam: 2 },                // ห่วงยางเป็ด ว่ายน้ำ
    "cc:Hat_34": { charm: 3, stam: 1 },                // มือกอดหัว
    "cc:Hat_35": { det: 1, luck: 1, speed: 1 },        // กรวยจราจร
    "cc:Hat_36": { charm: 2, stam: 1 },                // ตัวตลกสีรุ้ง
    "cc:Hat_37": { speed: 2, stam: 1, nose: 1 },                // เขากวาง
    "cc:Hat_38": { det: 2, luck: 1 },                  // รับปริญญา ฉลาด
    "cc:Hat_39": { heat: 3, stam: 1 },                 // สานกันแดด
    "cc:Hat_40": { heat: 2, speed: 1 },                 // ปีกลายส้ม
    "cc:Hat_41": { charm: 2, luck: 2 },                // ซานต้า แจกของ
    "cc:Hat_42": { stam: 2, det: 1 },                  // ไหมพรมเทา
    "cc:Hat_43": { stam: 3, heat: 1 },                 // กระดองเต่า แข็งแรงทนทาน
    "cc:Hat_44": { speed: 1, stam: 1, luck: 1 },       // กบบักเก็ต
    "cc:Hat_45": { charm: 2, speed: 1, luck: 1 },      // ขนนกน้ำเงิน
    "cc:Hat_46": { luck: 2, nose: 1, dig: 1 },         // ใบไม้ต้นอ่อน ธรรมชาติ
    "cc:Hat_47": { speed: 3, nose: 1 },                // จิ้งจอก ว่องไว
    "cc:Hat_48": { charm: 2, luck: 1, dig: 1 },        // ลูกไก่ คุ้ยดิน
    "cc:Hat_49": { stam: 3, charm: 1 },                // โคอาล่า นอนเก่ง
    "cc:Hat_50": { luck: 3, det: 1 },                  // แมวดำ
    "cc:Hat_51": { stam: 2, speed: 1, det: 1 },        // กันน็อกวินเทจ
    "cc:Hat_52": { speed: 2, heat: 1, det: 1 },        // นักบินโบราณ
    "cc:Hat_53": { charm: 2, luck: 2, nose: 1 },       // ฟักทอง
    "cc:Hat_54": { det: 2, luck: 1, nose: 1 },         // กล่องกระดาษ แอบส่อง
    "cc:Hat_55": { speed: 2, stam: 2 },                // ฉลาม ว่ายน้ำ
    "cc:Hat_56": { dig: 2, det: 2, luck: 1 },          // สตีมพังก์ นักประดิษฐ์
    "cc:Hat_57": { speed: 3, stam: 1 },                // กันน็อกจักรยาน
    "cc:Hat_58": { speed: 2, stam: 2, det: 1 },        // กันน็อกดำ
    "cc:Hat_59": { charm: 3, luck: 2 },                // เจสเตอร์
    "cc:Headphones_02": { stam: 2, luck: 1 },         // หูฟังขาว
    // ---------- คอ ----------
    bandana: { heat: 1, stam: 1 },
    bowtie: { charm: 2, det: 1 },
    scarf: { stam: 2, heat: 1 },
    "dw:col_red": { charm: 1, speed: 1 },
    "dw:col_blue": { charm: 1, luck: 1 },
    "dw:col_pink": { charm: 2, luck: 1 },
    "dw:col_black": { det: 1, stam: 1 },
    "dw:col_green": { nose: 1, dig: 1 },
    "dw:col_sniff": { nose: 3 },
    "dw:col_gold": { luck: 2, charm: 2 },
    "dw:col_crown": { nose: 1, dig: 1, det: 1, luck: 1, speed: 1, stam: 1, charm: 1, heat: 1 },
    // ---------- ตา ----------
    sunglasses: { heat: 2, charm: 1 },
    heartglasses: { charm: 2, luck: 1 },
    "cc:Glasses_01": { heat: 2, speed: 1 },
    "cc:Glasses_03": { det: 2, charm: 1 },
    "cc:Glasses_04": { det: 2, nose: 1 },
    "cc:Glasses_08": { heat: 1, det: 1, charm: 1 },
    "cc:Glasses_11": { charm: 2, speed: 1 },
    "cc:Glasses_18": { heat: 3 },
    "cc:Glasses_19": { det: 3 },
    "cc:Glasses_20": { luck: 2, heat: 1 },
    "cc:Glasses_21": { charm: 1, luck: 1, speed: 1 },
    "cc:Bandage_01": { stam: 2, det: 1 },
    // ---------- หน้า (หนวด เครา จมูก หน้ากาก) ----------
    "cc:Mustache_01": { charm: 1, det: 1 },
    "cc:Mustache_02": { charm: 2 },
    "cc:Mustache_03": { det: 2 },
    "cc:Mustache_04": { charm: 1, luck: 1 },
    "cc:Mustache_05": { nose: 1, charm: 1 },
    "cc:Mustache_06": { stam: 1, charm: 1 },
    "cc:Mustache_07": { det: 1, luck: 1 },
    "cc:Mustache_08": { speed: 1, charm: 1 },
    "cc:Mustache_09": { heat: 1, charm: 1 },
    "cc:Mustache_10": { nose: 2 },
    "cc:Mustache_11": { dig: 1, charm: 1 },
    "cc:Mustache_12": { luck: 2 },
    "cc:Mustache_13": { det: 1, nose: 1 },
    "cc:Mustache_14": { stam: 1, luck: 1 },
    "cc:Mustache_15": { charm: 2, det: 1 },
    "cc:Beard_01": { stam: 2, heat: 1 },
    "cc:Beard_02": { det: 2, stam: 1 },
    "cc:Beard_03": { dig: 2, stam: 1 },
    "cc:Clown_nose_01": { charm: 2, luck: 1 },
    "cc:Pacifier_001": { luck: 1, charm: 1, stam: 1 },
    "cc:Mask_01": { det: 2, speed: 1 },
    "cc:Mask_02": { det: 1, nose: 2 },
    // ---------- ชุด ----------
    "dw:tee_red": { speed: 2 },
    "dw:stripe_navy": { stam: 1, luck: 1 },
    "dw:dots_pink": { charm: 2 },
    "dw:check_brown": { det: 1, nose: 1 },
    "dw:bee": { luck: 1, nose: 1 },
    "dw:raincoat": { stam: 2, heat: 1 },
    "dw:hoodie": { stam: 1, charm: 1, heat: 1 },
    "dw:pirate": { luck: 2, dig: 1 },
    "dw:dots_blue": { heat: 1, charm: 1 },
    "dw:folk_santa": { charm: 2, luck: 2 },
    "dw:folk_bee": { speed: 2, nose: 1, luck: 1 },
    "dw:folk_jester": { charm: 3, luck: 1 },
    "dw:folk_viking": { stam: 3, dig: 1, heat: 1 },
    "dw:folk_pirate": { det: 2, luck: 2, nose: 1 },
    "dw:folk_dino": { dig: 3, stam: 1 },
    "dw:folk_overall": { dig: 2, stam: 1 },
    "dw:folk_flannel": { stam: 2, dig: 1 },
    "dw:folk_puffer": { stam: 3, heat: 1 },
    "dw:folk_rocker": { speed: 2, charm: 1, det: 1 },
    "dw:chef": { nose: 3, charm: 1 },
    "dw:lifeguard": { stam: 2, speed: 2 },
    "dw:astro": { heat: 3, stam: 1, luck: 1 },
    "dw:aloha": { heat: 2, charm: 2 },
    "dw:muaythai": { speed: 3, stam: 2 },
    // ---------- เท้า ----------
    "dw:shoe_red": { speed: 2 },
    "dw:shoe_blue": { speed: 1, stam: 1 },
    "dw:shoe_yellow": { dig: 1, heat: 1, stam: 1 },
    "dw:shoe_pink": { charm: 1, speed: 1 },
    "dw:shoe_black": { det: 1, charm: 1 },
    "dw:kick_pompom": { charm: 1, stam: 1, luck: 1 },
    "dw:kick_frog": { charm: 2, speed: 1 },
    "dw:kick_sandal": { speed: 1, heat: 2 },
    "dw:kick_skate": { speed: 3 },
    "dw:kick_work": { dig: 3 },
    "dw:kick_red": { speed: 2, charm: 1 },
    "dw:kick_pink": { speed: 2, stam: 1 },
    "dw:kick_santa": { heat: 3, charm: 1 },
    "dw:kick_viking": { speed: 2, stam: 2 },
  };
  for (let k in CCS_STAT327) k.startsWith("cc:Hat_") && typeof ccsHatStat != "undefined" && (ccsHatStat[k.slice(3)] = CCS_STAT327[k]);

  // v328: ไอคอนเมนูใหม่ (ตัดจากแผ่นไอคอนที่ส่งมา) — ใช้ทั้งในตู้เสื้อผ้า (_n[k].img) และแคตตาล็อก (ชื่อสินค้า → รูป)
  var CCS_ICON327 = {
    "straw": ["v7_straw", "หมวกฟาง"],
    "beanie": ["v7_beanie", "หมวกไหมพรม"],
    "party": ["v7_party", "หมวกปาร์ตี้"],
    "crown": ["v7_crown", "มงกุฎทอง"],
    "ribbon": ["v7_ribbon", "โบว์ชมพู"],
    "cc:Headphones_02": ["v7_headphones_02", "หูฟังสีขาว"],
    "dw:folk_bee": ["v7_folk_bee", "ชุดผึ้งน้อย"],
    "cc:Hat_44": ["v7_hat_44", "หมวกกบบักเก็ต"],
    "cc:Hat_45": ["v7_hat_45", "หมวกขนนกน้ำเงิน"],
    "cc:Hat_46": ["v7_hat_46", "หมวกแก๊ปต้นอ่อน"],
    "cc:Hat_47": ["v7_hat_47", "หมวกหมาจิ้งจอก"],
    "cc:Hat_49": ["v7_hat_49", "หมวกโคอาล่า"],
    "cc:Hat_50": ["v7_hat_50", "หมวกแมวดำ"],
    "cc:Hat_51": ["v7_hat_51", "หมวกกันน็อกวินเทจ"],
    "cc:Hat_52": ["v7_hat_52", "หมวกนักบินโบราณ"],
    "cc:Hat_53": ["v7_hat_53", "หมวกฟักทอง"],
    "cc:Hat_54": ["v7_hat_54", "หมวกกล่องกระดาษ"],
    "cc:Hat_55": ["v7_hat_55", "หมวกฉลาม"],
    "cc:Hat_56": ["v7_hat_56", "หมวกสตีมพังก์"],
    "cc:Hat_57": ["v7_hat_57", "หมวกกันน็อกจักรยาน"],
    "cc:Hat_58": ["v7_hat_58", "หมวกกันน็อกดำ"],
    "cc:Hat_59": ["v7_hat_59", "หมวกเจสเตอร์"],
    "dw:folk_jester": ["v7_folk_jester", "ชุดตัวตลกราชสำนัก"],
    "dw:folk_viking": ["v7_folk_viking", "ชุดนักรบไวกิ้ง"],
    "dw:folk_pirate": ["v7_folk_pirate", "ชุดกัปตันโจรสลัด"],
    "dw:folk_dino": ["v7_folk_dino", "ชุดไดโนเสาร์"],
  };
  // ชุดผึ้งน้อย (dw:folk_bee) ชื่อซ้ำกับเสื้อลายผึ้ง (dw:bee) ในแคตตาล็อก → ไม่ผูกตามชื่อ ใช้เฉพาะในตู้เสื้อผ้า
  for (let k in CCS_ICON327) k !== "dw:folk_bee" && typeof CCS_NAME_PIC != "undefined" && (CCS_NAME_PIC[CCS_ICON327[k][1]] = CCS_ICON327[k][0]);
