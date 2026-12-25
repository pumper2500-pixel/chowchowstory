  // ===== v364: กันภาพกระพริบ =====
  // สองแผ่นที่ผิวอยู่ระนาบเดียวกันเป๊ะ การ์ดจอจะเลือกสลับกันทุกเฟรม = กระพริบ · ก่อนรวมชิ้น ไล่ดูกล่อง/แผ่นที่หันทางเดียวกัน ถ้าผิวชนกันพอดีให้ชิ้นหลังโผล่พ้นออกมา ~2 มม.
  function ccsNudge(root, gap = .0009, out = .0021) {
    const by = new Map(), v = new H(), q = new At(); let n = 0;
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.noNudge) return; const g = o.geometry; if (!(g instanceof ee) && !(g instanceof yi)) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m.transparent) return;
      const r = o.quaternion, k = (o.parent?.uuid ?? "") + [r.x, r.y, r.z, r.w].map((x) => Math.round(x * 2e3)).join(); let L = by.get(k); L || by.set(k, (L = { q: r.clone(), a: [] })); g.boundingBox || g.computeBoundingBox(); L.a.push(o);
    });
    for (const { q: Q, a } of by.values()) {
      if (a.length < 2) continue; q.copy(Q).invert(); const B = [];
      for (const o of a) {
        const b = o.geometry.boundingBox, lo = [0, 0, 0], hi = [0, 0, 0], sz = [o.scale.x, o.scale.y, o.scale.z]; v.copy(o.position).applyQuaternion(q); const p = [v.x, v.y, v.z], mn1 = [b.min.x, b.min.y, b.min.z], mx1 = [b.max.x, b.max.y, b.max.z];
        const set = () => { for (let k = 0; k < 3; k++) { lo[k] = p[k] + mn1[k] * sz[k]; hi[k] = p[k] + mx1[k] * sz[k]; } }; set();
        let moved = !1; for (let t = 0; t < 7; t++) {
          let hit = !1; for (const r of B) { let near = !0; for (let k = 0; k < 3 && near; k++) if (lo[k] > r.hi[k] + .001 || hi[k] < r.lo[k] - .001) near = !1; if (!near) continue;
            for (let k = 0; k < 3 && !hit; k++) { const u = (k + 1) % 3, w = (k + 2) % 3; if (Math.min(hi[u], r.hi[u]) - Math.max(lo[u], r.lo[u]) < .006 || Math.min(hi[w], r.hi[w]) - Math.max(lo[w], r.lo[w]) < .006) continue; if (Math.abs(hi[k] - r.hi[k]) < gap || Math.abs(lo[k] - r.lo[k]) < gap) { const d = mx1[k] - mn1[k], c = (mx1[k] + mn1[k]) / 2 * sz[k]; if (d * sz[k] < .004) continue; const s0 = sz[k]; sz[k] = s0 * (1 + 2 * out / (d * Math.abs(s0))); p[k] += c - (mx1[k] + mn1[k]) / 2 * sz[k]; hit = moved = !0; } }
            if (hit) break; }
          if (!hit) break; set();
        }
        if (moved) { n++; o.scale.set(...sz); o.position.set(...p).applyQuaternion(Q); }
        B.push({ lo: lo.slice(), hi: hi.slice() });
      }
    }
    return n;
  }
  // วัสดุที่มักแปะทับกัน: จัดลำดับความลึกให้ตายตัว (ป้าย > ทองเหลือง > แดง > ไม้ > ผนัง)
  // v368: ห้ามใช้ polygonOffsetFactor — ค่านี้คูณกับความเอียงของผิว มองเฉียง ๆ แผ่นหลังจะพุ่งออกมาหลายมม. ทับจอ/ป้ายที่แปะไว้หน้าแค่ 2 มม. (จอดำ ป้ายหายทั้งเมืองใน v364–367)
  function ccsRank(m, r) { m.polygonOffset = !0; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -.3 * r; return m; }
