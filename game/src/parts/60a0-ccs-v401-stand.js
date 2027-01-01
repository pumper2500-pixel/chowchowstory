  // ===== v401: แท่นยืนคนขาย =====
  // ต้นเหตุเท้าลอย: คนขายถูกยกตัวขึ้นให้พ้นเคาน์เตอร์ (lift / at.y) แต่ไม่เคยมีแท่นจริงรองใต้เท้า
  // ผิวบนของแท่น = ระดับเท้าที่ยกไว้พอดี มีขั้นเตี้ยให้ก้าวขึ้นลง พื้นไม้ซี่แบบครัวจริง
  function ckStand(k, x0, x1, z0, z1, yb, yt, o = {}) {
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, h = yt - yb, fr = o.fr ?? "walnut", sl = o.sl ?? "oak", n = Math.max(2, Math.round(w / .096)), p = w / n, th = .024;
    k.box(w - .03, h - th, d - .03, "black", cx, yb + (h - th) / 2, cz, { b: 0 });
    const m = h > .26 ? 2 : 1, bh = (h - th) / m; for (let i = 0; i < m; i++) { const y = yb + bh * (i + .5); for (const s of [-1, 1]) { k.box(w - .004, bh - .007, .016, fr, cx, y, cz + s * (d / 2 - .010), { b: .003 }); k.box(.016, bh - .007, d - .036, fr, cx + s * (w / 2 - .010), y, cz, { b: .003, rot: 1 }); } }
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.034, h - th, .034, sl, cx + a * (w / 2 - .017), yb + (h - th) / 2, cz + b * (d / 2 - .017), { b: .004 });
    for (let i = 0; i < n; i++) { const x = x0 + p * (i + .5); k.box(p - .006, th, d + .006, sl, x, yt - th / 2, cz, { b: .004, rot: 1 }); for (const b of [-1, 1]) k.cyl(.0042, .003, "steel", x, yt - .0008, cz + b * (d / 2 - .030), { n: 7 }); }
  }
  // ขั้นเตี้ยข้างแท่น ครึ่งทางระหว่างพื้นกับแท่น
  const ckStep = (k, x0, x1, z0, z1, yb, yt, o) => ckStand(k, x0, x1, z0, z1, yb, yb + (yt - yb) * .5, o);
