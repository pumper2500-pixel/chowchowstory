  function ccsTownShoppingTrip(npc){
    const shop=zn.find(entry=>entry.def.id==="grocery");
    if(!shop?.inside||!mr()||(npc.shopCD??0)>performance.now()/1e3)return false;
    if([...wi,...Nn].filter(customer=>customer.shop).length>=6)return false;
    const entrance=shop.door.clone().add(new H(0,0,.6));
    const route=ccsTownRoute(npc.pos,entrance);
    if(!route?.length)return false;
    npc.shop={ins:shop.inside,door:shop.door.clone(),stage:"go",spots:[],path:[],t:0,fade:1,fromRide:true};
    npc.wait=.2;npc.life=200;
    npc.path=route;npc.target.copy(npc.path.shift());
    return true;
  }
  function mT(i, e) {
    let t = zn.find((o) => o.def.id === "grocery");
    if (!t || !mr()) return;
    let n = t.inside;
    const residents=[...wi,...Nn];
    X3 -= i;
    let s = performance.now() / 1e3;
    if ((K6 -= i) < 0) {
      K6 = 10 + Math.random() * 12;
      let o = residents.filter((r) => r.shop).length;
      if (o < 6) {
        let r = Nn.filter(
            (c) =>
              ccsEligibleVisitor(c) &&
              !c.sus &&
              (c.shopCD ?? 0) < s &&
              !c.leave &&
              c.fadeOut === void 0 &&
              !((c.sitT ?? 0) > 0) &&
              c.pos.distanceTo(t.door) < 45,
          ).sort((c, l) => c.pos.distanceTo(t.door) - l.pos.distanceTo(t.door)),
          a = Math.min(r.length, 6 - o, 2 + (Math.random() < 0.5 ? 1 : 0));
        r.slice(0, a).forEach((c, l) => {
          let h = t.door.clone().add(new H((l - 1) * 0.5, 0, 0.6));
          ((c.shop = { ins: n, door: t.door.clone(), stage: "go", spots: [], path: [], t: 0, fade: 1 }),
            (c.wait = l * 0.8));
          let f = qt.ready ? dl(c.pos, h) : null;
          ((c.path = f && f.length ? f : [h]), c.target.copy(c.path.shift() ?? h), (c.life = 200));
        });
      }
    }
    for (let o of residents) {
      let r = o.shop;
      if (!r) continue;
      if (((r.t += i), r.stage === "go")) {
        if(o.pos.distanceTo(r.door)<1.3||r.t>70&&!r.fromRide){
          r.stage="enter";r.fade=.7;o.vel?.set(0,0,0);
        }else if(r.t>100){
          o.shop=void 0;o.path=g0(o.pos);o.target.copy(o.path.shift()??o.pos);
        }
        continue;
      }
      if (r.stage === "enter" || r.stage === "out") {
        if (((r.fade -= i), ga(o.rig.root, Math.max(0, r.fade / 0.7)), Qi(o.rig, i, 0.8, null), r.fade > 0)) continue;
        if (r.stage === "enter") {
          ((r.stage = "in"),
            o.pos.copy(n.exit).add(new H((Math.random() - 0.5) * 1.2, 0, -0.3)),
            (o.fadeIn = 0),
            (r.fade = 0),
            j6(n) && ((r.basket = ok()), r.basket.position.set(-0.3, 0.62, 0.05), o.rig.root.add(r.basket), ccsHoldAdd(o.rig, r.basket, "LeftHand")));
          let f = n.wares.slice().sort(() => Math.random() - 0.5);
          ((r.spots = f
            .slice(0, 3 + Math.floor(Math.random() * 3))
            .map((d) => d.pos.clone().add(new H((Math.random() - 0.5) * 0.6, 0, (Math.random() - 0.5) * 0.3)))),
            (r.path = jh(n, o.pos, r.spots[0])),
            (r.t = 0));
          continue;
        }
        if ((r.basket && (r.basket.parent?.remove(r.basket), (r.basket = void 0)), r.bag)) {
          let f = r.bag;
          ((r.bag = void 0), setTimeout(() => f.parent?.remove(f), 25e3));
        }
        ((o.shopCD = performance.now() / 1e3 + 90),
          (o.shop = void 0),
          o.pos.copy(r.door).add(new H(Math.random() - 0.5, 0, 0.8)),
          (o.fadeIn = 0),
          (o.wait = 0.4),
          (o.life = 40 + Math.random() * 80),
          o.vel?.set(0, 0, 0),
          (o.path = g0(o.pos)),
          o.target.copy(o.path.shift() ?? o.pos));
        continue;
      }
      let a = 1;
      if (
        (o.fadeIn !== void 0 && o.fadeIn < 1 && ((o.fadeIn = Math.min(1, o.fadeIn + i / 0.7)), (a = o.fadeIn)),
        r.fade > 0)
      ) {
        ((r.fade -= i),
          Qi(o.rig, i, 0, r.look ? Math.atan2(r.look.x - o.pos.x, r.look.z - o.pos.z) : null),
          r.fade <= 0 && r.stage === "in" && r.basket && r.look && rk(r.basket),
          r.fade <= 0 &&
            (r.stage === "in" && r.spots.length
              ? (r.path = jh(n, o.pos, r.spots[0]))
              : r.stage === "in" && j6(n) && Math.random() < 0.85
                ? ((r.stage = "toq"), (r.path = jh(n, o.pos, $6(n, 3))))
                : ((r.stage = "exit"), (r.path = jh(n, o.pos, n.exit)))),
          ga(o.rig.root, a),
          o.rig.root.position.copy(o.pos));
        continue;
      }
      if (r.stage === "q") {
        let f = residents.filter((u) => u.shop?.ins === n && u.shop.stage === "q").sort(
            (u, p) => (u.shop.qT ?? 0) - (p.shop.qT ?? 0),
          ),
          d = $6(n, f.indexOf(o));
        ((r.path = o.pos.distanceTo(d) > 0.12 ? [d] : []), (r.rank = f.indexOf(o)));
      }
      let c = r.path[0],
        l = 0,
        h = null;
      if (c) {
        let f = c.x - o.pos.x,
          d = c.z - o.pos.z,
          u = Math.hypot(f, d),
          p = o.speed * 0.75,
          m = 1;
        for (let g of residents)
          g !== o &&
            g.shop?.ins === n &&
            g.shop.stage !== "go" &&
            g.pos.distanceTo(o.pos) < 0.7 &&
            (g.pos.x - o.pos.x) * f + (g.pos.z - o.pos.z) * d > 0 &&
            (m = 0.35);
        Se === n && e.pos.distanceTo(o.pos) < 0.9 && (m = Math.min(m, 0.3));
        let E = (r.sm = (r.sm ?? 1) + (m - (r.sm ?? 1)) * Math.min(1, i * 3));
        u < 0.15 && r.path.shift();
        {
          let g = Math.min(u, p * E * i);
          (u > 0.001 && ((o.pos.x += (f / u) * g), (o.pos.z += (d / u) * g)),
            (l = p * Math.max(0.55, E)),
            u > 0.05 && (h = Math.atan2(f, d)));
        }
      } else if (r.stage === "in") {
        let f = r.spots.shift(),
          d = n.wares.reduce((u, p) => (p.pos.distanceTo(f) < u.pos.distanceTo(f) ? p : u), n.wares[0]);
        ((r.look = d.mesh.getWorldPosition(new H())),
          (r.fade = 3 + Math.random() * 4),
          Se === n &&
            X3 <= 0 &&
            e.pos.distanceTo(o.pos) < 9 &&
            Math.random() < 0.75 &&
            ((X3 = 2.2 + Math.random() * 2), tP(o, Z6[Math.floor(Math.random() * Z6.length)], 3.2 + Math.random())));
      } else
        r.stage === "toq"
          ? ((r.stage = "q"), (r.qT = performance.now()), (r.payT = 0))
          : r.stage === "q"
            ? ((h = 0),
              r.rank === 0 &&
                (r.payT = (r.payT ?? 0) + i) > 2.6 &&
                (ke && Se === n && e.pos.distanceTo(o.pos) < 7 && ke("coin"),
                Se === n &&
                  Math.random() < 0.6 &&
                  Ln(
                    n.keeperSpot.clone().setY(2.1),
                    [
                      "ขอบคุณค่ะ 🙏",
                      "รับถุงไหมคะ? 🛍",
                      "แต้มสะสมครบแล้วนะคะ!",
                      "มาอีกนะคะ 😊",
                    ][Math.floor(Math.random() * 4)],
                  ),
                r.basket && (r.basket.parent?.remove(r.basket), (r.basket = void 0)),
                (r.bag = ak()),
                r.bag.position.set(0.3, 0.62, 0.05),
                o.rig.root.add(r.bag),
                ccsHoldAdd(o.rig, r.bag, "RightHand"),
                (r.stage = "exit"),
                (r.path = jh(n, o.pos, n.exit))))
            : r.stage === "exit" && ((r.stage = "out"), (r.fade = 0.7));
      (ga(o.rig.root, a), o.rig.root.position.copy(o.pos), Qi(o.rig, i, l, h));
    }
  }
  function lk(i, e) {
    if (!mr()) return;
    let t = sk();
    for (let n of Nn)
      if (!(n.shop || n.sus || n.boardwalk || n.beachVisit || n.foodTrip)) {
        if (((n.life = (n.life ?? 60) - i), !n.leave && n.life < 0 && n.wait <= 0 && !((n.sitT ?? 0) > 0))) {
          n.seat !== void 0 && ((ua[n.seat].who = null), (n.seat = void 0));
          let s = t[0],
            o = 1e9;
          for (let a of t) {
            let c = a.distanceTo(n.pos);
            c < o && ((o = c), (s = a));
          }
          n.leave = s;
          let r = qt.ready ? dl(n.pos, s) : null;
          ((n.path = r && r.length ? r : [s.clone()]), n.target.copy(n.path.shift()));
        }
        if (n.leave) {
          let s = n.pos.distanceTo(n.leave) < 0.9 || n.life < -90,
            o = zn.some((r) => r.door.distanceTo(n.leave) < 0.5);
          if (s && !o && W6(n.pos)) {
            (n.life < -90 && (n.life = -60),
              (n.leave = null),
              (n.life = 8 + Math.random() * 10),
              (n.path = g0(n.pos)),
              n.target.copy(n.path.shift() ?? n.pos));
            continue;
          }
          if (s && n.fadeOut === void 0) {
            ((n.fadeOut = 0.8), n.vel?.set(0, 0, 0));
            continue;
          }
          if (s && (n.fadeOut = (n.fadeOut ?? 0) - i) > 0) continue;
          if (s) {
            ((n.fadeOut = void 0), K.remove(n.rig.root));
            let r = t.filter((c) => c.distanceTo(e.pos) > 14 && !W6(c)),
              a = (r.length ? r : t)[Math.floor(Math.random() * (r.length || t.length))];
            ((n.rig = Zr(Hh(ik++ * 7 + Math.floor(Math.random() * 1e3)))),
              K.add(n.rig.root),
              (n.fadeIn = 0),
              ga(n.rig.root, 0),
              n.name && gE.delete(n.name),
              (n.name = EE()),
              n.pos.copy(a),
              n.vel?.set(0, 0, 0),
              (n.leave = null),
              (n.life = 45 + Math.random() * 110),
              (n.speed = 1.1 + Math.random() * 0.9),
              (n.wait = 0.5),
              (n.path = g0(n.pos)),
              n.target.copy(n.path.shift() ?? n.pos));
          } else !n.path.length && n.target.distanceTo(n.pos) < 0.5 && (n.path = [n.leave.clone()]);
        }
      }
  }
  var Do = null,
    ca = null;
  function hk(i, e) {
    let t = j.started ? _i() : null;
    if (!t) return;
    let n = e && !Se ? Math.hypot(e.pos.x - kn.x, e.pos.z - kn.z) : 999,
      s = n < 28;
    if (s && !Do) {
      let o = t.sampleRate,
        r = Math.floor(o * 6),
        a = t.createBuffer(2, r, o);
      for (let h = 0; h < 2; h++) {
        let f = a.getChannelData(h),
          d = 0,
          u = 0,
          p = 0;
        for (let E = 0; E < r; E++) {
          let g = Math.random() * 2 - 1;
          ((d = 0.997 * d + g * 0.029), (u = 0.985 * u + g * 0.032), (p = 0.95 * p + g * 0.048));
          let y = 0.8 + 0.2 * Math.sin((E / o) * 1.7 + h) * Math.sin((E / o) * 0.63);
          f[E] = (d + u + p + g * 0.05) * 0.5 * y;
        }
        for (let E = 0; E < 220; E++) {
          let g = Math.floor(Math.random() * (r - o * 0.08)),
            y = 500 + Math.random() * 900,
            x = 0.05 + Math.random() * 0.12,
            b = Math.floor(o * (0.02 + Math.random() * 0.05)),
            w = 0;
          for (let v = 0; v < b; v++) {
            let _ = v / o;
            ((w += (2 * Math.PI * (y * (1 + _ * 18))) / o), (f[g + v] += Math.sin(w) * x * Math.exp(-_ * 70)));
          }
        }
        let m = Math.floor(o * 0.2);
        for (let E = 0; E < m; E++) {
          let g = E / m;
          f[E] = f[E] * g + f[r - m + E] * (1 - g);
        }
      }
      ((ca = t.createGain()), (ca.gain.value = 0));
      let c = t.createBiquadFilter();
      ((c.type = "lowpass"), (c.frequency.value = 5200));
      let l = t.createBiquadFilter();
      ((l.type = "highpass"),
        (l.frequency.value = 160),
        ca.connect(t.destination),
        (Do = t.createBufferSource()),
        (Do.buffer = a),
        (Do.loop = !0),
        (Do.loopEnd = 6 - 0.2),
        Do.connect(l).connect(c).connect(ca),
        Do.start());
    }
    if (Do && ca) {
      let o = s ? 0.42 * Math.pow(Math.max(0, 1 - Math.max(0, n - 6) / 22), 1.6) : 0;
      ((ca.gain.value += (o - ca.gain.value) * Math.min(1, i * 2)),
        !s && ca.gain.value < 0.004 && (Do.stop(), (Do = null)));
    }
  }
  var dk = (i) =>
      Math.abs(i.z) > Mt + 0.2 &&
      ((Math.abs(i.x + 46) < 3.6 && i.z > -12 && i.z < 33) || (Math.abs(i.x - 30) < 3.6 && i.z < -2 && i.z > -42)),
    Mr = (i) => Math.abs(i.z) < vn + 0.1 || dk(i),
    qt = { x0: -80, z0: -46, s: 0.5, w: 320, h: 234, walk: new Uint8Array(0), reach: [], side: [], ready: !1 },
    b1 = (i, e) => {
      let t = Math.floor((i - qt.x0) / qt.s),
        n = Math.floor((e - qt.z0) / qt.s);
      return t < 0 || n < 0 || t >= qt.w || n >= qt.h ? -1 : n * qt.w + t;
    },
    Md = (i) => new H(qt.x0 + ((i % qt.w) + 0.5) * qt.s, 0, qt.z0 + (Math.floor(i / qt.w) + 0.5) * qt.s),
    IE = (i, e) => {
      let t = b1(i, e);
      return t >= 0 && qt.walk[t] === 1;
    };
  function fk() {
    let { w: i, h: e, s: t, x0: n, z0: s } = qt,
      o = new Uint8Array(i * e).fill(1),
      r = 0.42,
      a = (u, p, m, E) => {
        let g = Math.max(0, Math.floor((u - m - n) / t)),
          y = Math.min(i - 1, Math.floor((u + m - n) / t)),
          x = Math.max(0, Math.floor((p - E - s) / t)),
          b = Math.min(e - 1, Math.floor((p + E - s) / t));
        for (let w = x; w <= b; w++) for (let v = g; v <= y; v++) o[w * i + v] = 0;
      };
    for (let u of pt) a(u.x, u.z, u.hw + r, u.hd + r);
    for (let u of lo) a(u.x, u.z, 1.05, 1.05);
    let c = new H();
    for (let u = 0; u < e; u++)
      for (let p = 0; p < i; p++) {
        let m = u * i + p;
        if (!o[m]) continue;
        if ((c.set(n + (p + 0.5) * t, 0, s + (u + 0.5) * t), Math.hypot(c.x - kn.x, c.z - kn.z) < 7.31 + 0.8)) {
          o[m] = 0;
          continue;
        }
        if (c.z > Rt - 1.5) {
          o[m] = 0;
          continue;
        }
        if (Mr(c) && !(Math.abs(c.z) < vn + 0.2 && kE.some((y) => Math.abs(c.x - y) < el / 2 - 0.35))) {
          o[m] = 0;
          continue;
        }
      }
    qt.walk = o;
    let l = -1;
    for (let u = -30; u <= 30 && l < 0; u += 0.5)
      for (let p of [-ns, ns]) {
        let m = b1(u, p);
        if (m >= 0 && o[m]) {
          l = m;
          break;
        }
      }
    let h = new Uint8Array(i * e),
      f = [l],
      d = [];
    if (f[0] >= 0 && o[f[0]])
      for (h[f[0]] = 1; f.length;) {
        let u = f.pop();
        d.push(u);
        let p = u % i,
          m = (u / i) | 0;
        for (let [E, g] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          let y = p + E,
            x = m + g;
          if (y < 0 || x < 0 || y >= i || x >= e) continue;
          let b = x * i + y;
          !h[b] && o[b] && ((h[b] = 1), f.push(b));
        }
      }
    for (let u = 0; u < o.length; u++) h[u] || (o[u] = 0);
    ((qt.reach = d.filter((u) => {
      let p = Md(u);
      return Math.abs(p.x) < 66 && p.z > -34 && p.z < 56;
    })),
      (qt.side = d.filter((u) => {
        let p = Md(u);
        return Math.abs(p.z) > vn + 0.6 && Math.abs(p.z) < Mt - 0.4 && Math.abs(p.x) < 64;
      })),
      (qt.ready = !0),
      (window.__nav = { reach: qt.reach.length, side: qt.side.length, seed: l }));
  }
  function FE(i) {
    if (IE(i.x, i.z)) return b1(i.x, i.z);
    for (let e = 1; e < 14; e++)
      for (let t = 0; t < 16; t++) {
        let n = i.x + Math.cos((t / 16) * Math.PI * 2) * e * 0.5,
          s = i.z + Math.sin((t / 16) * Math.PI * 2) * e * 0.5;
        if (IE(n, s)) return b1(n, s);
      }
    return -1;
  }
  var uk = (i, e) => {
      let t = i.distanceTo(e),
        n = Math.ceil(t / 0.2);
      for (let s = 1; s < n; s++) {
        let o = s / n;
        if (!IE(i.x + (e.x - i.x) * o, i.z + (e.z - i.z) * o)) return !1;
      }
      return !0;
    },
    Wc = new Float32Array(0),
    Wp = new Int32Array(0),
    l0 = new Uint32Array(0),
    pk = 0;
  function dl(i, e) {
    let t = performance.now();
    try {
      return mk(i, e);
    } finally {
      let n = window;
      ((n.__navT = (n.__navT ?? 0) + performance.now() - t), (n.__navN = (n.__navN ?? 0) + 1));
    }
  }
  function mk(i, e) {
    let { w: t } = qt,
      n = FE(i),
      s = FE(e);
    if (n < 0 || s < 0) return null;
    Wc.length !== qt.walk.length &&
      ((Wc = new Float32Array(qt.walk.length)),
      (Wp = new Int32Array(qt.walk.length)),
      (l0 = new Uint32Array(qt.walk.length)));
    let o = ++pk,
      r = s % t,
      a = (s / t) | 0,
      c = (x) => {
        let b = Math.abs((x % t) - r),
          w = Math.abs(((x / t) | 0) - a);
        return Math.max(b, w) + 0.414 * Math.min(b, w);
      },
      l = [],
      h = [],
      f = (x, b) => {
        (l.push(x), h.push(b));
        let w = l.length - 1;
        for (; w > 0;) {
          let v = (w - 1) >> 1;
          if (h[v] <= h[w]) break;
          (([l[v], l[w]] = [l[w], l[v]]), ([h[v], h[w]] = [h[w], h[v]]), (w = v));
        }
      },
      d = () => {
        let x = l[0],
          b = l.pop(),
          w = h.pop();
        if (l.length) {
          ((l[0] = b), (h[0] = w));
          let v = 0;
          for (;;) {
            let _ = 2 * v + 1,
              S = _ + 1,
              M = v;
            if ((_ < l.length && h[_] < h[M] && (M = _), S < l.length && h[S] < h[M] && (M = S), M === v)) break;
            (([l[M], l[v]] = [l[v], l[M]]), ([h[M], h[v]] = [h[v], h[M]]), (v = M));
          }
        }
        return x;
      };
    ((l0[n] = o * 2), (Wc[n] = 0), (Wp[n] = -1), f(n, c(n)));
    let u = !1,
      p = 0;
    for (; l.length && p++ < 6e4;) {
      let x = d();
      if (l0[x] === o * 2 + 1) continue;
      if (((l0[x] = o * 2 + 1), x === s)) {
        u = !0;
        break;
      }
      let b = x % t,
        w = (x / t) | 0;
      for (let v = -1; v <= 1; v++)
        for (let _ = -1; _ <= 1; _++) {
          if (!_ && !v) continue;
          let S = b + _,
            M = w + v;
          if (S < 0 || M < 0 || S >= t || M >= qt.h) continue;
          let T = M * t + S;
          if (!qt.walk[T] || l0[T] === o * 2 + 1 || (_ && v && (!qt.walk[w * t + S] || !qt.walk[M * t + b]))) continue;
          let A = Wc[x] + (_ && v ? 1.414 : 1);
          (l0[T] === o * 2 && Wc[T] <= A) || ((l0[T] = o * 2), (Wc[T] = A), (Wp[T] = x), f(T, A + c(T)));
        }
    }
    if (!u) return null;
    let m = [];
    for (let x = s; x >= 0; x = Wp[x]) m.push(Md(x));
    m.reverse();
    let E = [],
      g = i.clone(),
      y = 0;
    for (; y < m.length - 1;) {
      let x = m.length - 1;
      for (; x > y + 1 && !uk(g, m[x]);) x--;
      (E.push(m[x]), (g = m[x]), (y = x));
    }
    return (E.length || E.push(m[m.length - 1]), E);
  }
  function g0(i) {
    if (!qt.ready) return gk(i);
    for (let t = 0; t < 10; t++) {
      let n = Math.random() < 0.6 && qt.side.length ? qt.side : qt.reach;
      if (!n.length) break;
      let s = Md(n[Math.floor(Math.random() * n.length)]);
      if (((s.x += (Math.random() - 0.5) * 0.3), (s.z += (Math.random() - 0.5) * 0.3), s.distanceTo(i) < 5)) continue;
      let o = dl(i, s);
      if (o && o.length) return o;
    }
    let e = FE(i);
    return e >= 0 ? [Md(e)] : [];
  }
  function Y3(i, e) {
    let t = Math.ceil(i.distanceTo(e)),
      n = new H();
    for (let s = 1; s < t; s++) if ((n.lerpVectors(i, e, s / t), Mr(n))) return !1;
    return !0;
  }
  function gk(i) {
    for (let e = 0; e < 30; e++) {
      let t = Math.random(),
        n =
          t < 0.65
            ? new H(-56 + Math.random() * 112, 0, (Math.random() < 0.5 ? -1 : 1) * (ns + (Math.random() - 0.5) * 0.5))
            : t < 0.82
              ? new H(40 + Math.random() * 16, 0, 8 + Math.random() * 12)
              : P0();
      if (ri(n, 0.6) || Mr(n) || n.distanceTo(i) < 3) continue;
      let s = i.z >= 0 ? 1 : -1,
        o = n.z >= 0 ? 1 : -1,
        r = [],
        a = i.clone();
      if (s !== o) {
        let c = (i.x + n.x) / 2,
          l = kE.reduce((u, p) => (Math.abs(p - c) < Math.abs(u - c) ? p : u), kE[0]),
          h = new H(a.x, 0, s * ns),
          f = new H(l, 0, s * ns),
          d = new H(l, 0, o * ns);
        if (Math.abs(a.z - h.z) > 0.4) {
          if (!Y3(a, h)) continue;
          (r.push(h), (a = h));
        }
        (r.push(f, d), (a = d));
      }
      if (!Y3(a, n)) {
        let c = new H(n.x, 0, o * ns);
        if (Math.abs(a.z) < Mt + 0.2 && Y3(c, n)) r.push(c);
        else continue;
      }
      return (r.push(n), r);
    }
    return [new H(i.x + (Math.random() - 0.5) * 6, 0, i.z >= 0 ? ns : -ns)];
  }
  var Z3 = document.getElementById("needs"),
    pI = new H(),
    Q6 = "";
  function Ek(i) {
    if (!Z3) return;
    let e = document.getElementById("needsCard") ?? Z3;
    if (!j.started) {
      e.style.display = "none";
      return;
    }
    e.style.display = "";
    let t = Math.round(z.hunger ?? 100),
      n = Math.round(z.thirst ?? 100),
      s = Math.round(z.energy ?? 100),
      o = Math.round(z.potty ?? 0),
      r = Math.round(z.clean ?? 100),
      a = Ma(),
      wetK = (typeof ccsWet != "undefined" && ccsWet.v > 0.3) | 0,
      c = `${t}|${n}|${s}|${o}|${r}|${a.lvl}|${a.xp}|${j.sleeping}|${wetK}`;
    if (c === Q6) return;
    Q6 = c;
    // v186: รูปหน้าน้องบนแถบสถานะ บอกอารมณ์/สิ่งที่น้องต้องการตอนนี้
    {
      let nav = null;   // v275: เอาอีโมจิอารมณ์ออก (ใช้ 🐻 คงที่ข้างชื่อ)
      nav &&
        (nav.innerHTML = emoHTML(
          j.sleeping
            ? "💤"
            : o >= 70
              ? "💩"
              : t < 20 || n < 20
                ? "🥺"
                : s < 15
                  ? "🥴"
                  : wetK
                    ? "💦"
                    : r < 25
                      ? "😬"
                      : t >= 85 && n >= 85 && s >= 70 && r >= 70
                        ? "🥰"
                        : "🐶",
        ));
    }
    let l = document.getElementById("poopBtn");
    l && l.classList.toggle("on", o >= 30 && !Se && !j.sleeping);
    // v280: ไอคอนภาพวาด + แถบแคปซูล (สีตามค่าสถานะ · ใกล้หมด = แดงกะพริบ)
    let NIC = { "🍖": ["meat", "อิ่ม"], "💧": ["water", "น้ำ"], "💪": ["energy", "พลัง"], "💩": ["poop", "ปวดอึ"], "🫧": ["clean", "สะอาด"] },
      h = (p, m, E, g) =>
        `<span class="nb nb-${NIC[p][0]}${g ? " bad" : ""}" title="${NIC[p][1]} ${m}"><img class="nic" src="ui/st_${NIC[p][0]}.webp" alt="${p}"><b><i style="width:${Math.max(4, m)}%"></i></b></span>`,
      f = (p) => (p < 20 ? "#e2463f" : p < 50 ? "#f2a33a" : "#5cc24a"),
      d = document.getElementById("nName"),
      u = document.getElementById("nLv");
    (d && (d.textContent = pl[0].name + (j.sleeping ? " 💤" : "")),
      u &&
        ((u.title = `EXP ${Math.floor(a.xp)}/${rd(a.lvl)}`),
        (u.innerHTML = `Lv.${a.lvl}`), (document.getElementById("nRing") ?? {}).style && (document.getElementById("nRing").style.strokeDasharray = `${(166.5 * Math.min(1, a.xp / rd(a.lvl))).toFixed(1)} 167`), document.querySelector("#needsCard .nava")?.setAttribute("title", `Lv.${a.lvl} · EXP ${Math.floor(a.xp)}/${rd(a.lvl)}`)),
      ccsNeedsSet(Z3, NIC, [["🍖", t, t < 20], ["💧", n, n < 20], ["💪", s, s < 15], ["💩", o, o > 75], ["🫧", r, r < 30]]));
  }
  function ccsNeedsSet(root, NIC, rows) {
    if (!root) return;
    if (root.dataset.v281 !== "1" || root.children.length !== rows.length) {
      root.innerHTML = rows.map(([p]) => `<span class="nb nb-${NIC[p][0]}"><img class="nic" src="ui/st_${NIC[p][0]}.webp" alt="${p}" draggable="false"><b><i></i></b></span>`).join("");
      root.dataset.v281 = "1";
    }
    rows.forEach(([p, m, bad], k) => {
      const el = root.children[k], bar = el.firstElementChild.nextElementSibling.firstElementChild,
        w = Math.max(4, Math.round(m)) + "%", tt = `${NIC[p][1]} ${Math.round(m)}`;
      bar.style.width !== w && (bar.style.width = w);
      el.title !== tt && (el.title = tt);
      el.classList.contains("bad") !== !!bad && el.classList.toggle("bad", !!bad);
    });
  }
  function mi(i, e) {
    (i > 0 && (z.potty = Math.min(100, (z.potty ?? 0) + i * 0.3)),
      (z.hunger = Math.max(0, Math.min(100, (z.hunger ?? 100) + i))),
      (z.thirst = Math.max(0, Math.min(100, (z.thirst ?? 100) + e))));
  }
  function bk(i) {
    ((i.alive = !1),
      (i.sp.visible = i.shadow.visible = !1),
      (i.respawn = i.kind === "bowl" ? 12 : 20 + Math.random() * 20));
    let e = i.pos.clone();
    switch (i.kind) {
      case "food": {
        let t = pi[i.food];
        if (t.stamina < 0) {
          (rt(
            `${t.icon}🚫 เก็บทิ้งแล้ว ปลอดภัย!`,
            e,
            "bad",
          ),
            (j.score += t.score),
            De(`🐾 ${t.note}`, 3200),
            ke("nope"));
          break;
        }
        ((j.score += t.score),
          (z.energy = Math.min(100, z.energy + t.stamina)),
          mi(
            t.water && t.stamina < 4 ? t.stamina : t.stamina * 3,
            t.water ?? (t.name.includes("แตงโม") ? 15 : 0),
          ),
          rt(`${t.icon} +${t.stamina}💪 อร่อย!`, e),
          Math.random() < 0.6 && De(`🐾 ${t.name}: ${t.note}`, 3e3),
          ke("pop"),
          ccsActPose("eat", 1.5));
        break;
      }
      case "bone":
        ((j.score += 5), (j.bones += 1), rt("+1 🦴", e), ccsCarry(4));   // v191: คาบกระดูกไว้แล้ววางลง
        break;
      case "poop":
        break;
      case "bowl":
        ((z.energy = Math.min(100, z.energy + 10)),
          mi(0, 40),
          rt("ดื่มน้ำ +40💧", e, "cool"),
          ccsActPose("drink", 2.2));
        break;
    }
  }
  var gT,
    ET = !0,
    xk = Math.PI,
    Fn = "",
    $c = it("act"),
    K3 = it("bar"),
    js = it("panel"),
    Ea = it("pbody"),
    yk = it("ptitle"),
    Ad = null,
    C0 = () => js.classList.contains("on");
  $c.addEventListener("click", () => Ad?.());
  // v86: เลือกของในกระเป๋าได้ทุกอุปกรณ์ — คีย์บอร์ด: เลข 1-9 เลือกช่อง, 0/Esc ยกเลิก, Z/X เลื่อนซ้าย-ขวา · จอย: D-pad ◀▶ ▼
  function ccsBagCycle(i) {
    let e = Object.entries(z.inv)
      .filter(([, n]) => n > 0)
      .map(([n]) => n);
    if (!e.length) return (De("กระเป๋าว่าง \xB7 จับแมลง เก็บไข่ไก่ แล้วเอาไปส่งขาย", 1600), void 0);
    if (i === 0) Fn = "";
    else if (typeof i == "string") Fn = i;
    else {
      let n = e.indexOf(Fn);
      Fn = n < 0 ? e[i > 0 ? 0 : e.length - 1] : e[(n + i + e.length) % e.length];
    }
    (Ei(), ke("pop"), De(Fn ? `${zE(Fn)} เลือก${e4(Fn)} ×${z.inv[Fn]} \xB7 เดินไปที่ลังส่งของ/เพื่อน/แปลงผัก แล้วกดปุ่มใช้` : "ยกเลิกการเลือกของ", 1800));
    let n = K3.querySelector(".slot.on");
    n?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
  addEventListener("keydown", (i) => {
    if (!j.started || C0() || i.target?.tagName === "INPUT" || i.target?.tagName === "TEXTAREA") return;
    let e = i.key;
    if (/^[1-9]$/.test(e)) {
      let t = Object.entries(z.inv).filter(([, n]) => n > 0)[+e - 1];
      t && ccsBagCycle(Fn === t[0] ? 0 : t[0]);
    } else (e === "0" || (e === "Escape" && Fn)) ? ccsBagCycle(0) : e === "z" || e === "Z" ? ccsBagCycle(-1) : (e === "x" || e === "X") && ccsBagCycle(1);
  });
  addEventListener("keydown", (i) => {
    (i.key === "f" || i.key === "F" || i.key === "Enter") && j.started && !C0() && (i.preventDefault(), Ad?.());
  });
  it("pclose").addEventListener("click", () => {
    (js.classList.remove("on"), js.classList.remove("dress"), (uo = !1));
  });
  it("friendsBtn").addEventListener("click", eP);
  var e4 = (i) => ti(i).name,
    zE = (i) => ti(i).icon,
    J3 = (i) => !!i && !i.startsWith("seed") && ti(i).sell > 0;
  // v280: เลิกใช้แถบของ 11 ช่องด้านล่าง → ของสะสม/ของขายย้ายไปอยู่ในเป้ 🎒 · ด้านล่างเหลือแค่ป้ายบอกของที่กำลังถือ
  function Ei() {
    (Fn && !z.inv[Fn] && (Fn = ""), (K3.innerHTML = ""));
    if (!Fn) return;
    let n = document.createElement("button");
    ((n.className = "slot on held"),
      (n.innerHTML = `<span>${zE(Fn)}</span>${Fn.startsWith("seed") ? `<em>${so(Fn.split(":")[1]).icon}</em>` : ""}<small>ถือ ${e4(Fn)} ×${z.inv[Fn]}</small><i class="hx">✕</i>`),
      (n.title = "เลิกถือ"),
      n.addEventListener("click", () => ((Fn = ""), Ei(), De("เลิกถือของแล้ว", 1200))),
      K3.appendChild(n));
  }
  function Tr(i) {
    return z.energy < i
      ? (De(
          "เหนื่อยแล้ว 😵 ไปนอนพัก หรือกินขนมก่อนนะ",
          2600,
        ),
        !1)
      : ((z.energy -= i), !0);
  }
  // v282: ไอคอนปุ่มโต้ตอบ — คุย/ลูบ/เก็บ ใช้รูปวาดใหม่แทนอีโมจินำหน้า · ไม่มีอีโมจินำหน้าใช้รูปมือแตะ
  function ccsActIcon(t) {
    if (!t) return t;
    let s = String(t), lead = s.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s*/u), body = lead ? s.slice(lead[0].length) : s,
      k = /^(คุย|ทัก|ถาม)/.test(body) ? "talk" : /^(ลูบ|กอด|เกา)/.test(body) ? "pet" : /^(เก็บ|หยิบ|คาบ|เลือก)/.test(body) ? "pick" : lead ? null : "act";
    return k ? `<img class="aic" src="ui/ux_${k}.webp" alt="">${k === "act" ? s : body}` : s;
  }
  function nt(i, e, t = !1) {
    ($c.dataset.label !== i && (($c.dataset.label = i), ($c.innerHTML = ccsActIcon(i))),
      $c.classList.toggle("off", t || !e),
      $c.classList.toggle("hide", !i),
      (Ad = t ? null : e));
  }
  function Mk(i) {
    if (ET) return -1;
    let e = Math.round((i.x - Gt.x) / Gt.size + (Gt.cols - 1) / 2),
      t = Math.round((i.z - Gt.z) / Gt.size + (Gt.rows - 1) / 2);
    return e < 0 || t < 0 || e >= Gt.cols || t >= Gt.rows ? -1 : t * Gt.cols + e;
  }
  function Tk(i) {
    if(j.restOutside343)return nt("☀️ ตื่นนอน",y4);
    const booth=harborAt(i.pos);
    if(booth>=0&&!harborOpen())return nt("🔒 เปิด 18:00–24:00",null,true);
    if(booth>=0)return nt("🏮 "+harbor.stalls[booth].label,()=>harborMenu(booth));
    if(!Se && !ccsLookout && Math.hypot(i.pos.x-36.28,i.pos.z-(Rt+91.6))<1.6 && ccsLH.toggleHouse)
      return nt("🏡 เปิด/ปิดไฟบ้านผู้ดูแล",ccsLH.toggleHouse);
    if(ccsLookout)return nt(ccsLookout.scope?"วางกล้อง":"🚪 กลับลงเกาะ",ccsLookoutExit);
    if(!Se && !j.sleeping && Math.hypot(i.pos.x-44.85,i.pos.z-(Rt+89.45))<1.4)
      return nt("🔭 ส่องทะเล",()=>ccsLookoutEnter(true));
    {   // v295: ว่ายน้ำอยู่ใกล้ฝูงโลมาที่มาเล่นด้วย → กดเล่นกับโลมาได้เลย
      let dp = typeof ccsDolPod == "function" && ccsDolCanPlay() && j.wade > 0.3 ? ccsDolPod() : null;
      if (dp && dp.m.some((o) => o.pos.distanceTo(i.pos) < 9)) return nt("🐬 เล่นกับโลมา", ccsDolphinPlay);
    }
    if(!Se && !j.sleeping && Math.abs(i.pos.x-41)<1.22 && Math.abs(i.pos.z-(Rt+90.5))<1.12)
      return nt("🔭 เข้าประภาคารชมวิว",ccsLookoutEnter);
    if(!Se&&!j.sleeping&&!ho&&Math.abs(i.pos.x-CCS_ISLE.x)<.97&&Math.abs(i.pos.z-CCS_ISLE.z+7.68)<.45)
      return nt("🎣 ตกปลาที่เกาะ",clubFishing);
    if(keeperAction(i.pos)||bayAction(i.pos))return;
    if(!Se && !j.sleeping && !ho && !ccsRide && !ccsCoaster?.riding &&
      ((i.pos.x < -1.9 && pierFloor(i.pos.x,i.pos.z)!==null) ||
       (Math.abs(i.pos.x-kn.x)<9 && Math.hypot(i.pos.x-kn.x,i.pos.z-kn.z)>=8.4 && clubSpot()==="ริมบ่อ")))
      return nt("🎣 ตกปลา · "+clubTideText(),clubFishing);
    ccsClawDaily();
    let e = i.pos;
    if (typeof ccsLifeActTop == "function" && ccsLifeActTop(i)) return;   // v217: บทเรียน/สตูดิโอ/ฟุตบอล มาก่อนทุกอย่าง
    {   // v195: คาบของเล่นอยู่ → ปุ่มวางตรงนี้ · ในบ้านใกล้ของเล่น → กัดเล่น (ประตู/เตียงยังมาก่อน)
      let hA = typeof ccsHoldAction == "function" ? ccsHoldAction(i) : null,
        nearDoor = (Rn && Se === Rn && (e.distanceTo(Rn.exit) < 1.4 || e.distanceTo(Rn.bed) < 1.6)) || (!Se && typeof mo != "undefined" && e.distanceTo(mo) < 2.2);
      if (hA && !nearDoor) return nt(hA[0], hA[1]);
    }
    if (Rn && Se === Rn) {
      if (j.sleeping) return nt("☀️ ตื่นนอน", () => y4());
      if (e.distanceTo(Rn.exit) < 1.4)
        return nt("🚪 ออกจากบ้าน", () => WH());
      if (e.distanceTo(Rn.bed) < 1.6) {
        return nt("💤 นอนบนเตียง", qH);
      }
      if (ccsBoxNear(e)) return nt(`📦 กล่องเก็บของ (${ccsBoxStacks().length}/${CCS_BOX_MAX})`, () => ccsBoxMenu("bag", 0));   // v293
      if (Rn.cabinets) {
        let h = Rn.cabinets.slice(0, ccsCabN()).find((f) => {
          let d = f.group.getWorldPosition(new H());
          return Math.hypot(e.x - (d.x - 0.7), e.z - d.z) < 1.5;
        });
        if (h) {
          let f = ccsAlbAll(),
            d = new Set(z.plush ?? []);
          return nt(`🧸 สมุดสะสมตุ๊กตา (${f.filter((u) => d.has(u)).length}/${f.length})`, ccsAlbum);
        }
      }
      if (ccsKitchenNear(e)) return ccsKitchenAct();
      return e.distanceTo(Rn.bowls) < 1.4 && ya() > 0 && k0("cook") < ul.cook && (z.hunger ?? 100) < 90
        ? nt(
            `🍳 ทำไข่ต้มให้น้อง (ไข่ 1 \xB7 วันนี้อีก ${ul.cook - k0("cook")})`,
            () => {
              M1(1) &&
                (y1("cook"),
                mi(30, 0),
                (z.energy = Math.min(100, (z.energy ?? 0) + 15)),
                ke("pop"),
                rt(
                  "🥚 ไข่ต้มหอม ๆ +30🍖 +15💪",
                  e.clone().setY(1.2),
                  "big",
                ),
                _t(z));
            },
          )
        : e.distanceTo(Rn.bowls) < 1.4
          ? nt(
              z.homeFed === z.day
                ? "💧 ดื่มน้ำในชาม"
                : "🥣 กินข้าว + ดื่มน้ำ",
              () => {
                let h = z.homeFed !== z.day;
                ((z.homeFed = z.day),
                  mi(h ? 45 : 0, 60),
                  ke("water"),
                  h ? ccsActPose("eat", 2.4, "drink", 2.2) : ccsActPose("drink", 2.4),
                  rt(
                    h ? "🥣 อิ่ม! +45🍖 +60💧" : "💧 +60",
                    e.clone().setY(1.2),
                    "cool",
                  ),
                  _t(z));
              },
            )
          : nt("", null);
    }
    if (!Se && e.distanceTo(mo) < 2.2)
      return nt("🚪 เข้าบ้าน", () => JE());
    if (Se) {
      let h = Se,
        f = zn.find((d) => d.inside === h);
      if (e.distanceTo(h.exit) < 1.4)
        return nt("🚪 ออกจากร้าน", () => TT(f));
      for (let d of h.wares)
        if (!1 && e.distanceTo(d.pos) < 1.15) { // v286: ปิดการซื้อจากชั้นวาง → ซื้อจากเมนูเจ้าของร้านอย่างเดียว
          let u = d.key.startsWith("hat:") && (z.hats ?? []).includes(d.key.slice(4));
          return nt(
            u
              ? pb(d.key.slice(4))
                ? `🙈 ถอด ${d.label}`
                : `👒 ใส่ ${d.label}`
              : `🛒 ${d.label} \xB7 ${d.price}💰`,
            () => P1(d),
          );
        }
      // v288: รับเลี้ยงน้องในคอกย้ายไปรวมที่เจ้าของร้านอย่างเดียว (กันปุ่มกดซ้อนกันหน้าคอก)
      {
        let d = zn.find((u) => u.inside === h);
        if (d && e.distanceTo(h.keeperSpot) < 3.4)
          return nt(
            d.def.id === "petshop" ? "🛍 คุยกับเจ้าของร้าน \xB7 รับเลี้ยงน้อง / ของเล่น" : "🛍 คุยกับเจ้าของร้าน \xB7 ดูเมนู",
            () => {
              (Ln(
                h.keeperSpot,
                [
                  "ยินดีต้อนรับจ้า! เลือกดูได้เลย",
                  "วันนี้มีของใหม่นะ",
                  "อยากได้อะไรบอกได้เลยจ้า",
                ][Math.floor(Math.random() * 3)],
              ),
                v1(d));
            },
          );
      }
      return e.distanceTo(h.keeperSpot) < 3.2
        ? nt(
            "💬 คุยกับเจ้าของร้าน",
            () =>
              Ln(
                h.keeperSpot,
                [
                  "ยินดีต้อนรับจ้า! เดินไปดูของที่ชั้นได้เลย",
                  "วันนี้มีของใหม่นะ",
                  "ขนฟูน่ากอดจริง ๆ",
                  "เลือกตามสบายเลยจ้า",
                ][Math.floor(Math.random() * 4)],
              ),
          )
        : nt("", null);
    }
    if ((!Se && NC(e)) || (!Se && $4(e)) || (!Se && Z4(e))) return;
    if (!Se && !ho && ccsBoxCtx(e)) return;   // v181: กระบะทราย
    if (!Se) {
      let h = cn.digs.findIndex((f, d) => d < wE() && !f.got && f.p.distanceTo(e) < (cn.on ? 1.5 : 0.9));
      if (h >= 0)
        return nt(
          "⛏ ขุดตรงนี้ (กลิ่นแรงมาก!)",
          () => iC(h, i),
        );
    }
    if (!Se && HA(e)) return;
    if (typeof ccsWorldAct == "function" && ccsWorldAct(i)) return;   // v217: ของหายาก สัตว์ในเมือง ของเทศกาล ป้ายฟุตบอล   // v217: งานรับ/ส่งพัสดุหน้าร้าน มาก่อนปุ่มเข้าร้าน (เดิมปุ่มเข้าร้านทับ วางพัสดุไม่ได้)
    for (let h of zn)
      if (e.distanceTo(h.door) < 2) return nt(`🚪 เข้า${h.def.name}`, () => MT(h));
    {
      let h = -1,
        f = 1.3;
      if (
        (ma.forEach((d, u) => {
          let p = d.pos.distanceTo(e);
          p < f && ((f = p), (h = u));
        }),
        h >= 0)
      )
        return nt(
          "🥚 เก็บไข่ที่แม่ไก่เพิ่งออก",
          () => {
            let d = ma[h]?.m.userData.ring;
            (d && K.remove(d), yT(h));
          },
        );
    }
    if (e.distanceTo(Ti) < 4.3) {
      if (z.eggs > 0)
        return nt(`🥚 เก็บไข่ \xD7${z.eggs}`, () => {
          if (!ccsBagRoom("inv", "egg")) return void ccsBagFullMsg(!0);   // v293: เป้เต็ม
          ((z.inv.egg = (z.inv.egg ?? 0) + z.eggs),
            rt(`+${z.eggs} 🥚`, Ti),
            (z.eggs = 0),
            wd(),
            ke("coin"),
            Ei(),
            _t(z));
        });
      if (z.hatch) {
        if (z.chickens === 0 || z.fed >= z.chickens)
          return nt(
            "🐣 แม่ไก่กำลังกกไข่ พรุ่งนี้ฟัก",
            null,
            !0,
          );
      } else if (ya() > 0 && z.chickens < 4 && (z.chickens === 0 || z.fed >= z.chickens))
        return nt(
          "🐣 วางไข่ให้แม่ไก่กก (ฟักเป็นลูกไก่พรุ่งนี้)",
          () => {
            M1(1) &&
              ((z.hatch = 1),
              wd(),
              ke("pop"),
              rt(
                "🥚 → 🐣 พรุ่งนี้!",
                Ti.clone().setY(1.2),
                "cool",
              ),
              De(
                "แม่ไก่นั่งกกไข่แล้ว พรุ่งนี้เช้าจะมีลูกไก่ 🐣 (ฟักได้ทีละฟอง)",
                2600,
              ),
              _t(z));
          },
        );
      return z.chickens === 0
        ? nt(
            "🐔 เล้าไก่ (ซื้อลูกไก่ที่ร้านของชำ หรือเอาไข่มาฟัก)",
            null,
            !0,
          )
        : z.fed < z.chickens
          ? nt("🌾 ให้อาหารไก่", () => {
              Tr(1) &&
                ((z.fed = z.chickens),
                ke("pop"),
                rt("ไก่อิ่มแล้ว 🐔", Ti),
                De(
                  "พรุ่งนี้เช้าไก่จะออกไข่ 🥚",
                  2e3,
                ));
            })
          : nt("🐔 ไก่อิ่มแล้ว", null, !0);
    }
    let t = Math.hypot(e.x - kn.x, e.z - kn.z);
    for (let h of fb)
      if (h.alive && h.sp.position.distanceTo(Xt.set(e.x, h.sp.position.y, e.z)) < 1.8)
        return nt(`🥅 จับ${Gc[h.kind].name}`, () => _k(h));
    if (e.distanceTo(Oc) < 2.2)
      return J3(Fn)
        ? nt(`📦 ส่งขาย ${zE(Fn)}\xD7${z.inv[Fn]}`, () => {
            ((z.ship[Fn] = (z.ship[Fn] ?? 0) + z.inv[Fn]),
              (z.inv[Fn] = 0),
              Ei(),
              ke("coin"),
              De(
                "ใส่ลังแล้ว พรุ่งนี้เช้าได้เงิน 💰",
                2200,
              ),
              _t(z));
          })
        : Object.keys(z.inv).filter((f) => J3(f) && z.inv[f] > 0).length
          ? nt("📦 ส่งขายทั้งหมด", () => {
              for (let f of Object.keys(z.inv))
                J3(f) && z.inv[f] > 0 && ((z.ship[f] = (z.ship[f] ?? 0) + z.inv[f]), (z.inv[f] = 0));
              (Ei(),
                ke("coin"),
                De(
                  "ใส่ลังหมดแล้ว พรุ่งนี้เช้าได้เงิน 💰",
                  2200,
                ),
                _t(z));
            })
          : nt("📦 ลังส่งของ", () =>
              De(
                "เก็บผัก ปลา แมลง หรือไข่ แล้วมาใส่ลังนี้ ได้เงินตอนเช้า",
                2600,
              ),
            );
    if(e.distanceTo(vH)<1.6&&!seaShopOpen())return nt("🔒 ลุงทะเลเปิด 09:00–18:00",null,true);
    if (e.distanceTo(vH) < 1.6)
      return nt(
        "🐟 ซื้อปลา / ขายของเกยตื้น \xB7 ลุงทะเล",
        () =>
          dd(
            "ปลาสดลุงทะเล 🐟",
            Yk,
            od.clone().setY(od.y + 2.4),
            "beach",
          ),
      );
    if(!Se&&ccsDrinkMachines.some(machine=>e.distanceTo(machine.front)<1.05))
      return nt("🥤 หยอดเหรียญตู้กดน้ำญี่ปุ่น",ccsDrinkMachineMenu);
    if (e.distanceTo(grillFront()) < 1.8 || e.distanceTo(fn) < 2)
      return nt(
        !grillHours()?"ป้าอู้ด เปิด 10:00–22:00":"🍗 สั่งไก่ย่างป้าอู้ด \xB7 ดูเมนู",
        () =>
          dd(
            "ไก่ย่างป้าอู้ด 🍗",
            Xk,
            fn.clone().setY(2.2),
            "sell",
          ),
      );
    {
      let h = ni.clone().add(new H(Math.sin(In) * 1.4, 0, Math.cos(In) * 1.4));
      if (e.distanceTo(h) < 1.9)
        return nt(
          !breadHours()?"Bakery เปิด 07:00–18:00":"🥐 ลุงปั้ม Bakery \xB7 ดูเมนู",
          () => dd("ลุงปั้ม Bakery 🥨", DE, ni.clone().setY(2.4), "trade"),
        );
    }
    if (Math.hypot(e.x - kn.x, e.z - kn.z) < 8.4)
      return nt("💧 ดื่มน้ำบ่อ", () => {
        (mi(0, 30), ke("water"), rt("💧 +30", e.clone().setY(1), "cool"), ccsActPose("drink", 2.4));
      });
    if (HA(e)) return;
    if (!Se && e.distanceTo(Hr) < 2.4)
      return nt(
        "📋 ดูบอร์ดงาน (หาเงิน)",
        _A,
      );
    if (Cr && !Se) {
      for (let h of Cr.stations)
        if (e.distanceTo(h.start) < 1.25) {
          let f = Ma();
          let d = z.trainStars?.[h.id] ?? 0;
          return nt(`${h.icon} ${h.name} ${"⭐".repeat(d)}${"☆".repeat(3 - d)} · ลงทะเบียนกับครูฝึกที่ทางเข้า`, ccsTRMenu);
        }
    }
    if ((ccsClawUI(), Oo)) {
      let h = Oo;
      return h.dropped
        ? nt("🕹 กำลังคีบ…", null, !0)
        : nt(`⬇️ ปล่อยคีบ! (${Math.ceil(h.t)} วิ)`, () =>
            fE(),
          );
    }
    if (ccsCoaster?.riding) return nt("🎢 กำลังนั่งรถไฟเหาะ…", null, !0);
    if (ccsCoaster && !Se && e.distanceTo(ccsCoaster.gate)<2.3) return ccsCoaster.auto ? nt("🎢 รอรถกลับสถานี",null,!0) : nt("🎢 ขึ้นรถไฟเหาะ 50💰", ccsCoasterStart);
    if (ccsHowl && !Se && !ccsRide && e.distanceTo(ccsHowl.gate) < 2.2) return nt("🎢 ขึ้น SKY HOWL รถไฟเหาะห้อยขา " + RC_PRICE + "💰", rcBuy);
    if (ccsRide) return nt(ccsRide.k >= 0 ? "🎡 กำลังชมวิว… ลากจอ/จอยขวา หมุนมุมมอง" : "🎡 กำลังขึ้นกระเช้า…", null, !0);
    if (ccsFW && !Se && e.distanceTo(ccsFW.gate) < 2.2)
      return nt("🎡 ขึ้นชิงช้าสวรรค์ชมวิว 50💰", ccsRideStart);
    if(ccsPierEnd(e))return nt("🐳 ให้อาหาร / เล่นกับสัตว์ทะเล",ccsWhaleMenu);
    if (ccsFreeGift && !ccsFreeGift.eating && e.distanceTo(ccsFreeGift.p) < 1.3)
      return nt({ chick: "🍗 กินไก่ย่างฟรี (หมวกลูกไก่)", santa: "🎁 เปิดกล่องของขวัญ (หมวกซานต้า)", pumpkin: "🥧 กินพายฟักทองฟรี (หมวกฟักทอง)" }[ccsFreeGift.k], () => ccsGiftTake(e));
    if ((ccsTRMakeNpc(), ccsTRNpc && !Se && !ho && e.distanceTo(ccsTRNpc.pos) < 2))
      return nt(ccsTROpen() ? "🏅 พี่ต้น · ประกวด / เลือกคอร์สฝึก" : "🔒 สนามฝึกปิดแล้ว (เปิด 08:00-19:00)", ccsTROpen() ? ccsTRMenu : null, !ccsTROpen());
    if (ccsPK) return nt(`⚽ ดวลจุดโทษ ${ccsPK.me.filter(Boolean).length}:${ccsPK.cpu.filter(Boolean).length}`, null, !0);
    if (ccsPKNpc && !Se && !ccsSoc && ccsFBNear(e)) return nt("⚽ คุยกับพี่บอล · ดวลจุดโทษ / แข่ง 2 vs 2", ccsFBMenu); // v282: ซุ้มพี่บอล
    if (ccsBooth && !Se && e.distanceTo(ccsBooth.front) < 1.6)
      return nt("🎟 ซื้อตั๋วชิงช้าสวรรค์ 50💰 แล้วขึ้นเลย", ccsRideStart);
    for (let h of gl)
      if (e.distanceTo(h.front) < 1.3) {
        let f = h.c;
        return f.busy()
          ? nt("🕹 กำลังคีบ…", null, !0)
          : f.prizes.length
            ? nt(`🕹 เล่นตู้คีบ 20💰 · วันนี้: ${ccsClawPair().map((u) => Rp[u] ?? u).join(" + ")} (เหลือ ${f.prizes.length})`, () => {
                if (z.money < 20) {
                  (De(
                    "เงินไม่พอ ต้องมี 20 💰",
                    1800,
                  ),
                    ke("nope"));
                  return;
                }
                ((z.money -= 20),
                  ke("coin"),
                  Ei(),
                  (Oo = { k: h, t: 30, dropped: !1, yaw0: j.yaw }),
                  f.steer(f.pos().x, f.pos().y),
                  De(
                    "🕹 เลื่อนจอย/ลูกศร เล็งกรงเล็บ · ลากจอ/จอยขวา/Q-E หมุนดูด้านข้าง · ⬇️ ปล่อยคีบ · ✖ ยกเลิก (Esc/Ⓑ) คืนเงิน (30 วิ)",
                    3600,
                  ));
              })
            : nt(
                "🧸 ตู้ว่างแล้ว พรุ่งนี้มาใหม่",
                null,
                !0,
              );
      }
    {
      let h = null,
        f = 1.9;
      for (let d of Nn) {
        let u = d.pos.distanceTo(e);
        u < f && ((f = u), (h = d));
      }
      if (h) {
        let d = h;
        return nt(`👋 ทักทาย${d.name ?? ""} (โฮ่ง!)`, () => {
          (Uc(),
            ccsActPose("petted", 2.4),   // v191: ถูกลูบหัว
            (d.wait = Math.max(d.wait, 2.5)),
            d.vel?.multiplyScalar(0),
            rt("💕", d.pos.clone().setY(1.9)),
            ke("heart"),
            Ln(d.pos, XM()),
            (j.score += 1),
            Ai("greet"),
            bi.offerDay !== I0() && !d.sus && Math.random() < 0.35 && setTimeout(() => J4(d, i), 900));
        });
      }
    }
    let n = null,
      s = 2.2;
    for (let h of El) {
      let f = h.pos.distanceTo(e);
      f < s && ((s = f), (n = h));
    }
    if (n) {
      const h = n;
      const greet = () => {
          (Uc(),
            (h.wait = Math.max(h.wait, 2.5)),
            (h.spd = 0),
            rt("💕", h.pos.clone().setY(1.2)),
            ke("heart"),
            De(
              `🐶 ${h.def.name} (${h.def.kind}): ${h.def.lines[Math.floor(Math.random() * h.def.lines.length)]}`,
              2800,
            ),
            h.petT <= 0 && ((j.score += 3), (z.energy = Math.min(100, z.energy + 3)), (h.petT = 30)));
      };
      return h.def.kind.startsWith("แมว")
        ? nt(`🐱 คุยหรือให้อาหาร${h.def.name}`,()=>ccsCatFeedMenu(ccsTownCat(h),greet))
        : nt(`🤚 ทักทาย/ลูบหัว${h.def.name}`,greet);
    }
    let o = null,
      r = 2.3;
    for (let h of wi) {
      let f = h.pos.distanceTo(e);
      f < r && ((r = f), (o = h));
    }
    if (o) {
      let h = wi.indexOf(o),
        f = es[h];
      return Fn && ti(Fn).giftable
        ? nt(`🎁 ให้${f.name} ${zE(Fn)}`, () => bT(h, o))
        : z.request?.npc === h && !z.request.accepted
          ? nt(`📜 รับเควสจาก${f.name}`, () => t4(h, o))
          : nt(`💬 ทักทาย${f.name}`, () => {
              (Uc(), t4(h, o));
            });
    }
    {   // v280: ขุดทราย (พลั่ว) · ขึ้น/ลงเกาะประภาคาร (ห่วงยางวิเศษ)
      let v = ccsV280Act(i);
      if (v) return nt(v[0], v[1]);
    }
    let a = Mk(e);
    if (a < 0) return nt("", null);
    let c = z.tiles[a];
    if (c.state === "grass")
      return nt(
        z.tools.hoe
          ? "⛏✨ ถางดิน \xD73"
          : "⛏ ถางดิน",
        () => {
          if (!Tr(z.tools.hoe ? 5 : 4)) return;
          let h = a % Gt.cols;
          for (let f of z.tools.hoe ? [-1, 0, 1] : [0]) {
            let d = h + f;
            d >= 0 && d < Gt.cols && (z.tiles[a + f].state = "soil");
          }
          (ke("dig"), rt("⛏", Nc(a)), ccsActPose("dig", 1.6));
        },
      );
    if (!c.crop) {
      if (!Fn.startsWith("seed:"))
        return nt(
          "🌱 เลือกเมล็ดก่อน",
          null,
          !0,
        );
      let h = so(Fn.split(":")[1]);
      return nt(`🌱 ปลูก${h.name}`, () => {
        if (h.season !== z.season) {
          De(
            `${h.name} ปลูกได้แค่${Us[h.season].name}นะ`,
            2400,
          );
          return;
        }
        Tr(1) &&
          ((c.crop = h.id),
          (c.growth = 0),
          (c.dead = !1),
          (c.watered = z.rainToday),
          (z.inv[Fn] -= 1),
          Ei(),
          ke("pop"),
          rt("ปลูกแล้ว 🌱", Nc(a)));
      });
    }
    let l = so(c.crop);
    return c.dead
      ? nt(
          "🧹 ถอนต้นที่เหี่ยว",
          () => {
            Tr(1) && ((c.crop = null), (c.dead = !1));
          },
        )
      : c.growth >= l.days
        ? nt(`🧺 เก็บ${l.name}`, () => {
            let h = `crop:${l.id}`;
            if (!ccsBagRoom("inv", h)) return void ccsBagFullMsg(!0);
            if (!Tr(1)) return;
            ((z.inv[h] = (z.inv[h] ?? 0) + 1),
              (c.crop = null),
              (c.growth = 0),
              (j.score += 15),
              Ei(),
              ke("pop"),
              rt(`+1 ${l.icon}`, Nc(a)),
              _t(z));
          })
        : c.watered
          ? nt(`${l.icon} อีก ${l.days - c.growth} วัน`, null, !0)
          : nt(
              z.tools.can
                ? "💧✨ รดน้ำ 3\xD73"
                : "💧 รดน้ำ",
              () => {
                if (!Tr(z.tools.can ? 3 : 2)) return;
                let h = a % Gt.cols,
                  f = Math.floor(a / Gt.cols),
                  d = z.tools.can ? 1 : 0;
                for (let u = -d; u <= d; u++)
                  for (let p = -d; p <= d; p++) {
                    let m = h + p,
                      E = f + u;
                    if (m >= 0 && E >= 0 && m < Gt.cols && E < Gt.rows) {
                      let g = z.tiles[E * Gt.cols + m];
                      g.crop && (g.watered = !0);
                    }
                  }
                (ke("water"), rt("💧", Nc(a), "cool"));
              },
            );
  }
  function t4(i, e) {
    let t = es[i];
    if (z.request?.npc === i && !z.request.accepted) {
      ((z.request.accepted = !0),
        k1(),
        ke("heart"),
        Ln(
          e.pos,
          `ช่วยหา${ti(z.request.good).name}ให้หน่อยนะ ${ti(z.request.good).icon} ให้ค่าขนม ${z.request.reward}💰`,
        ),
        De(
          `📜 รับเควสแล้ว: หา ${ti(z.request.good).icon} ${ti(z.request.good).name} ไปให้${t.name}`,
          3e3,
        ),
        _t(z));
      return;
    }
    if (z.talked[i]) {
      Ln(
        e.pos,
        Math.random() < 0.7
          ? t.lines[Math.floor(Math.random() * t.lines.length)]
          : t1[Math.floor(Math.random() * t1.length)],
      );
      return;
    }
    if (((z.talked[i] = 1), (z.hearts[i] = Math.min(10, z.hearts[i] + 1)), ke("heart"), z.request?.npc === i)) {
      (Ln(
        e.pos,
        `ช่วยหา${ti(z.request.good).name}ให้หน่อยนะ ${ti(z.request.good).icon}`,
      ),
        rt("♥ +1", e.pos, "big"));
      return;
    }
    let n = ti(t.like);
    (Ln(
      e.pos,
      Math.random() < 0.35
        ? `ชอบ${n.name}ที่สุดเลย ${n.icon}`
        : Math.random() < 0.7
          ? t.lines[Math.floor(Math.random() * t.lines.length)]
          : t6[Math.floor(Math.random() * t6.length)],
    ),
      rt("♥ +1", e.pos, "big"));
  }
  function bT(i, e) {
    let t = es[i];
    if (z.gifted[i]) {
      Ln(
        e.pos,
        "วันนี้ให้แล้วจ้า ขอบใจนะ",
      );
      return;
    }
    let n = Fn,
      s = n === t.like;
    if (((z.inv[n] -= 1), z.request && z.request.npc === i && z.request.good === n)) {
      ((z.money += z.request.reward),
        (z.hearts[i] = Math.min(10, z.hearts[i] + 2)),
        Ln(
          e.pos,
          `ขอบคุณมาก! นี่ค่าตอบแทน ${z.request.reward} 💰`,
        ),
        rt(`+${z.request.reward}💰 +20 EXP ♥+2`, e.pos, "big"),
        ke("coin"),
        (z.request = null),
        k1(),
        Rs(20, Le[0]),
        Ei(),
        _t(z));
      return;
    }
    z.gifted[i] = 1;
    let o = s ? 3 : 1;
    ((z.hearts[i] = Math.min(10, z.hearts[i] + o)),
      Ln(
        e.pos,
        s
          ? `ว้าว ${ti(n).name}! ของโปรดเลย 😍`
          : "ขอบใจนะ น่ารักจัง",
      ),
      ke("heart"),
      rt(`♥ +${o}`, e.pos, "big"),
      Ei(),
      _t(z));
  }
  // v350: ปุ่มทุกปุ่มที่ไม่มีแบบของตัวเอง → แคปซูลเหลืองแบบเดียวกัน · ปุ่มกลับ/ออก → ปุ่มรองสีขาว
  function ccsBtnTemplate350(root) {
    for (const b of root.querySelectorAll("button")) {
      const own = [...b.classList].filter((c) => c !== "bzfree");
      if (!own.length && b.classList.contains("bzfree") && !b.id) b.classList.add("buy");
      if (/^[^\p{L}\d]*(กลับ|ออก|ยกเลิก|ปิด|ไว้ก่อน|ไม่เอา)/u.test(b.textContent) && (!own.length || own.join() === "buy") && !b.closest(".row")) b.classList.add("buy", "alt");
    }
  }
  function Gi(i, e) {
    (sb(),
      e.includes("wtabs") || (js.classList.remove("dress"), (uo = !1)),
      (yk.textContent = i), ccsIcoDOM(yk),
      yk.parentElement.querySelector(".bzmoney")?.remove(), js.classList.remove("bazaar"), (Ea.__bzTab = null),   // v335: ร้านเต็มจอ
      (Ea.innerHTML = e), ccsIcoDOM(Ea), ccsNamePics(Ea),
      js.classList.add("on"),
      ((b) => ((ccsBzNext = null), b ? ccsBzWire(Ea, b) : ccsDescWire(Ea)))(ccsBzNext), ccsBtnTemplate350(Ea), ccsPadRefocus());   // v294: กล่องบรรยายสินค้าล่างเมนู · v297: กรอบจอยตามหน้าต่างใหม่
  }
  var $h;
  function xT() {
    const spot=clubSpot();
    if(!spot)return clubFishing();
    if(!Tr(2))return;
    _t(z);Ei();
    (kp(_i(), 0.35),
      Gi(
        "ตกปลา 🎣 · "+spot,
        '<div class="fish"><div class="water"><div class="bob" id="bob"></div><div class="ripple"></div></div><p id="fmsg">รอปลากินเหยื่อ…</p><button class="bigbtn" id="reel">ดึง!</button></div>',
      ));
    let i = it("bob"),
      e = it("fmsg"),
      t = it("reel"),
      n = !1,
      s = !1;
    const live=()=>e.isConnected&&C0()&&spot===clubSpot();
    const book=document.createElement("button");book.className="buy";book.textContent="สมุดปลา / ขาย";
    book.onclick=()=>{clearTimeout($h);clubFishing()};t.after(book);
    clearTimeout($h);
    let o = 1200 + Math.random() * (z.tools.rod ? 1600 : 2800);
    (($h = setTimeout(() => {
      if(!live())return;
      ((n = !0),
        i.classList.add("bite"),
        (e.textContent =
          "ปลากินเหยื่อ! กดเลย!"),
        ke("pop"),
        ($h = setTimeout(
          () => {
            s || !live() ||
              ((n = !1),
              i.classList.remove("bite"),
              (e.textContent = "ปลาหนีไปแล้ว 😢"),
              ke("nope"),
              (s = !0),
              (t.textContent = "ลองอีกครั้ง"));
          },
          z.tools.rod ? 1300 : 850,
        )));
    }, o)),
      t.addEventListener("click", () => {
        if(!live())return clubFishing();
        if (s) {
          xT();
          return;
        }
        if (!n) {
          ((s = !0),
            clearTimeout($h),
            (e.textContent =
              "ดึงเร็วไป ปลาตกใจหนี 💦"),
            (t.textContent = "ลองอีกครั้ง"),
            ke("nope"));
          return;
        }
        ((s = !0), clearTimeout($h));
        let r = clubFishPool(spot),
          a = Math.random() * r.reduce((h, f) => h + f.w, 0),
          c = r[0].f;
        for (let h of r)
          if (((a -= h.w), a <= 0)) {
            c = h.f;
            break;
          }
        let l = `fish:${c.id}`;
        ccsBagRoom("inv", l) || (ccsBagFullMsg(!0), (l = ""));   // v293: เป้เต็ม → ปล่อยปลาคืนน้ำ
        const length=clubCatch(c);
        (l && (z.inv[l] = (z.inv[l] ?? 0) + 1),
          (j.score += 20),
          Ai("fish"),
          (e.innerHTML = `ได้<b>${c.name}</b> ${c.icon} ${length} ซม. ${l?"":"· ปล่อยคืนแล้ว"} ${c.id === "gold" || c.id==="moon" ? "หายากมาก ✨" : ""}`),
          (t.textContent = "ตกต่อ"),
          i.classList.remove("bite"),
          (i.textContent = c.icon),
          ke("catch"),
          Ei(),
          _t(z));
      }));
  }
  var fb = [];
  function wk(i) {
    let e = document.createElement("canvas");
    e.width = e.height = 96;
    let t = e.getContext("2d");
    ((t.font = "72px serif"), (t.textAlign = "center"), (t.textBaseline = "middle"), t.fillText(i, 48, 54));
    let n = new ut(e);
    return ((n.colorSpace = Ye), n);
  }
  function vk() {
    let i = Gc.map((e) => wk(e.icon));
    for (let e = 0; e < 9; e++) {
      let t = e < 5 ? 0 : e < 8 ? 1 : 2,
        n = LA(i[t], 0.7, 0.7);
      fb.push({ sp: n, kind: t, home: P0(), t: Math.random() * 10, alive: !0, respawn: 0 });
    }
  }
  function Rk(i) {
    let e = j.time % 1 < 0.22 || j.time % 1 > 0.84;
    for (let t of fb) {
      (t.alive || ((t.respawn -= i), t.respawn <= 0 && ((t.alive = !0), t.home.copy(P0()))), (t.t += i));
      let n = t.alive && (t.kind === 2 ? e : !e) && !document.body.classList.contains("raining");
      ((t.sp.visible = n),
        t.sp.position.set(
          t.home.x + Math.sin(t.t * 0.7) * 2,
          0.8 + Math.abs(Math.sin(t.t * 5)) * 0.3,
          t.home.z + Math.cos(t.t * 0.5) * 2,
        ),
        (t.sp.material.rotation = Math.sin(t.t * 10) * 0.2));
    }
  }
  function _k(i) {
    if (i.sp.visible && !ccsBagRoom("inv", `bug:${Gc[i.kind].id}`)) return void ccsBagFullMsg(!0);   // v293: เป้เต็ม
    if (i.sp.visible && Tr(1))
      if (Math.random() < (i.kind === 2 ? 0.55 : 0.75)) {
        ((i.alive = !1), (i.respawn = 25 + Math.random() * 30), (i.sp.visible = !1));
        let e = `bug:${Gc[i.kind].id}`;
        ((z.inv[e] = (z.inv[e] ?? 0) + 1),
          (j.score += 10),
          ke("catch"),
          rt(`จับได้ ${Gc[i.kind].icon}`, i.sp.position.clone()),
          Ei());
      } else
        (ke("nope"),
          rt(
            "พลาด! บินหนีไปแล้ว",
            i.sp.position.clone(),
            "bad",
          ),
          i.home.copy(P0()));
  }
  var w0 = 3.4,
    v0 = 2.9,
    qp = 1.5;
  function Sk() {
    let i = Ti,
      e = 1.35,
      t = ze("fence_seg"),
      n = new X({ color: 9067051, roughness: 0.85 }),
      s = (y, x, b, w) => {
        let v = Math.hypot(b - y, w - x);
        if (v < 0.05) return;
        let _ = Math.max(1, Math.round(v / e)),
          S = v / (_ * e),
          M = Math.atan2(b - y, w - x);
        for (let A = 0; A < _; A++) {
          let F = (A + 0.5) / _,
            C = y + (b - y) * F,
            P = x + (w - x) * F,
            I;
          if (t) ((I = je("fence_seg")), I.scale.set(1, 1, S));
          else {
            ((I = new R(new ee(0.06, 0.7, e * S), n)), (I.position.y = 0.35));
            let k = new J();
            (k.add(I), (I = k));
          }
          ((I.position.x = C),
            (I.position.z = P),
            (I.rotation.y = M),
            I.traverse((k) => {
              ((k.castShadow = !0), (k.receiveShadow = !0));
            }),
            K.add(I));
        }
        let T = Math.abs(b - y) < 0.01;
        pt.push({ x: (y + b) / 2, z: (x + w) / 2, hw: T ? 0.08 : v / 2, hd: T ? v / 2 : 0.08, low: !0 });
      },
      o = i.x - w0,
      r = i.x + w0,
      a = i.z - v0,
      c = i.z + v0;
    (s(o, c, r, c), s(o, a, o, c), s(r, a, r, c), s(o, a, i.x - qp / 2, a), s(i.x + qp / 2, a, r, a));
    for (let y of [-1, 1]) {
      let x = new R(new ee(0.12, 1.25, 0.12), n);
      (x.position.set(i.x + (y * qp) / 2, 0.62, a), (x.castShadow = !0), K.add(x));
    }
    let l = new R(new ee(qp + 0.24, 0.1, 0.12), n);
    (l.position.set(i.x, 1.25, a), K.add(l));
    let h = new R(
      new Te(1.1, 0.34),
      new be({ map: ei("เล้าไก่ 🐔", 16774885, 9067051, 256, 80), side: Ke }),
    );
    (h.position.set(i.x, 1.47, a - 0.01), (h.rotation.y = Math.PI), K.add(h));
    let f = new R(new ee(0.06, 0.16, 0.06), n);
    (f.position.set(i.x, 1.33, a), K.add(f));
    let d = new X({ color: 11039807, roughness: 0.8 }),
      u = new X({ color: 15779678, roughness: 0.95 }),
      p = new J(),
      m = 2.2,
      E = new R(new ee(m, 0.05, 0.4), d);
    ((E.position.y = 0.22), p.add(E));
    for (let y of [-1, 1]) {
      let x = new R(new ee(m, 0.18, 0.05), d);
      (x.position.set(0, 0.3, y * 0.18), (x.rotation.x = y * 0.25), p.add(x));
    }
    for (let y of [-1, 1]) {
      let x = new R(new ee(0.05, 0.2, 0.42), d);
      (x.position.set((y * m) / 2, 0.3, 0), p.add(x));
      for (let b of [-1, 1]) {
        let w = new R(new ee(0.06, 0.22, 0.06), d);
        (w.position.set(y * (m / 2 - 0.1), 0.11, b * 0.14), p.add(w));
      }
    }
    let g = new R(new ee(m - 0.1, 0.05, 0.3), u);
    ((g.position.y = 0.3),
      p.add(g),
      p.position.set(i.x + 1.3, 0, c - 0.5),
      p.traverse((y) => {
        y.castShadow = !0;
      }),
      K.add(p),
      pt.push({ x: p.position.x, z: p.position.z, hw: m / 2, hd: 0.25, low: !0 }));
  }
  var wr,
    Td = [],
    ma = [],
    Hk = new we(0.075, 14, 10),
    Ak = new X({ color: 16181974, roughness: 0.55 }),
    LE = null,
    Ck = [2894382, 15784360, 16513780],
    n4 = new Map();
  function kk(i, e) {
    i.traverse((t) => {
      let n = t;
      if (!n.isMesh) return;
      let s = (o) => {
        let r = o.uuid + e,
          a = n4.get(r);
        if (a) return a;
        let c = o.clone(),
          l = new ae(e);
        return (
          (c.onBeforeCompile = (h) => {
            ((h.uniforms.uTint = { value: l }),
              (h.fragmentShader =
                `uniform vec3 uTint;
` +
                h.fragmentShader.replace(
                  "#include <map_fragment>",
                  `#include <map_fragment>
        { vec3 cc = diffuseColor.rgb; float lum = dot(cc, vec3(0.3, 0.59, 0.11));
          float red = step(cc.g * 2.0, cc.r) * step(0.3, cc.r);                                   // หงอน/เหนียงแดง
          float yel = step(0.5, cc.r) * step(0.42, cc.g) * step(cc.b * 2.2, cc.g);                  // ปาก/ขาเหลือง
          float keep = max(red, yel);
          vec3 fur = uTint * (0.55 + 0.9 * lum);                                                    // คงแสงเงา/ลายขนเดิม
          diffuseColor.rgb = mix(min(fur, vec3(1.0)), cc, keep); }`,
                )));
          }),
          (c.customProgramCacheKey = () => "hen" + e),
          n4.set(r, c),
          c
        );
      };
      n.material = Array.isArray(n.material) ? n.material.map(s) : s(n.material);
    });
  }
  var Pk = 0;
  function Ik() {
    const asset = ccsPrepareHen();
    if (!asset) return BM();
    const group = new J();
    const mesh = new R(asset.geometry, asset.material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    group.userData.henMesh = mesh;
    kk(group, Ck[Pk++ % 3]);
    return group;
  }
  var i4 = -1,
    Xh = 0;
  function wd() {
    for (; Td.length < z.chickens + 6;) {
      let i = Ik();
      K.add(i);
      let e = Ti.clone().add(new H((Math.random() - 0.5) * 2 * (w0 - 0.6), 0, (Math.random() - 0.5) * 2 * (v0 - 0.6)));
      Td.push({
        g: i,
        pos: e,
        target: e.clone(),
        t: Math.random() * 5,
        wait: 0,
        layT: 25 + Math.random() * 80,
        laying: 0,
      });
    }
    if ((wr && (wr.userData.nest.children.length = 0), wr && z.hatch)) {
      let i = new R(new we(0.13, 10, 8), new X({ color: 15983300, roughness: 0.5 }));
      ((i.scale.y = 1.25), i.position.set(0, 0, -0.12), wr.userData.nest.add(i));
    }
    if (wr && z.eggs > 0)
      for (let i = 0; i < z.eggs; i++) {
        let e = new R(new we(0.12, 8, 6), new Mc({ color: 16774885 }));
        ((e.scale.y = 1.25),
          e.position.set(Math.cos(i * 1.6) * 0.15, Math.sin(i * 1.6) * 0.15, -0.1),
          wr.userData.nest.add(e));
      }
  }
  function yT(i) {
    if (!ccsBagRoom("inv", "egg")) return void ccsBagFullMsg();   // v293: เป้เต็ม ไข่ยังวางอยู่ที่พื้น
    let e = ma.splice(i, 1)[0];
    (K.remove(e.m),
      (z.inv.egg = (z.inv.egg ?? 0) + 1),
      Ai("egg"),
      rt("+1 🥚 ไข่ไก่", e.pos.clone().setY(1)),
      ke("coin"),
      Ei(),
      _t(z));
  }
  function zk(i) {
    {
      let e = Le[0],
        t = performance.now() * 0.004;
      for (let n = ma.length - 1; n >= 0; n--) {
        let s = ma[n];
        ((s.m.position.y = 0.11 + Math.abs(Math.sin(t + n)) * 0.06), (s.m.rotation.y += i * 1.5));
        let o = s.m.userData.ring;
        (o && (o.position.set(s.pos.x, 0.03, s.pos.z), (o.material.opacity = 0.35 + Math.sin(t * 2 + n) * 0.2)),
          e && !Se && Math.hypot(e.pos.x - s.pos.x, e.pos.z - s.pos.z) < 0.85 && (o && K.remove(o), yT(n)));
      }
    }
    for (let e of Td) {
      if (
        ((e.t += i),
        (e.layT -= i),
        e.laying <= 0 &&
          e.layT <= 0 &&
          e.wait <= 0.2 &&
          ((e.layT = 90 + Math.random() * 120),
          ma.length < 4 && k0("lay") < Zk() && ((e.laying = 2.4), (e.wait = 0), y1("lay"))),
        e.laying > 0)
      ) {
        if (
          ((e.laying -= i), ccsHenAnimate(e, i, "lay"), e.laying <= 0)
        ) {
          e.g.rotation.z = 0;
          let t = new H(-Math.sin(e.g.rotation.y), 0, -Math.cos(e.g.rotation.y)),
            n = e.pos.clone().addScaledVector(t, 0.28);
          ((n.x = Math.min(Ti.x + w0 - 0.3, Math.max(Ti.x - w0 + 0.3, n.x))),
            (n.z = Math.min(Ti.z + v0 - 0.3, Math.max(Ti.z - v0 + 0.3, n.z))));
          let s = new R(Hk, Ak);
          (s.scale.set(1, 1.28, 1),
            s.position.set(n.x, 0.09, n.z),
            (s.rotation.z = 1.2),
            (s.castShadow = !0),
            K.add(s));
          let o = new R(
            new rr(0.13, 0.22, 20),
            new be({ color: 16769357, transparent: !0, opacity: 0.5, depthWrite: !1 }),
          );
          ((o.rotation.x = -Math.PI / 2),
            o.position.set(n.x, 0.03, n.z),
            K.add(o),
            (s.userData.ring = o),
            ma.push({ m: s, pos: n }),
            ke("pop"),
            e.target.copy(e.pos).add(new H(Math.random() * 3 - 1.5, 0, Math.random() * 3 - 1.5)));
        }
        continue;
      }
      if (e.wait > 0) {
        e.wait -= i;
        ccsHenAnimate(e, i, "idle");
        continue;
      }
      Xt.copy(e.target).sub(e.pos);
      const distance = Xt.length();
      if (distance < 0.18) {
        ccsHenChooseAction(e);
        e.target.copy(Ti).add(new H(
          (Math.random() - 0.5) * 2 * (w0 - 0.55), 0,
          (Math.random() - 0.5) * 2 * (v0 - 0.55)));
        ccsHenAnimate(e, i, "idle");
        continue;
      }
      Xt.divideScalar(distance);
      const yaw = Math.atan2(Xt.x, Xt.z);
      const turn = ccsWrapA(yaw - e.g.rotation.y);
      e.g.rotation.y += turn * (1 - Math.exp(-i * 7));
      const speed = (0.9 + 0.24 * Math.sin(e.t * 0.78)) * (0.42 + 0.58 * Math.max(0, Math.cos(turn)));
      e.pos.addScaledVector(Xt, Math.min(distance, speed * i));
      ccsHenAnimate(e, i, "walk", speed);
    }
  }
  var fl = new zi(new vi({ map: io("st_quest", 16777215, 16756768), transparent: !0, depthTest: !1 }));
  fl.scale.set(0.75, 0.75, 1);
  fl.renderOrder = 10;
  fl.visible = !1;
  K.add(fl);
  function Lk(i) {
    let e = z.request,
      t = e && !e.accepted ? wi[e.npc] : null;
    ((fl.visible = !!t && !Se), t && fl.position.set(t.pos.x, 2.55 + Math.sin(i * 3) * 0.08, t.pos.z));
  }
  function k1() {
    let i = z.request,
      e = it("quest");
    (e.classList.toggle("on", !!i?.accepted),
      i?.accepted &&
        ((e.innerHTML = `📜 ${es[i.npc].name} อยากได้ ${ti(i.good).icon} <b>+${i.reward}💰</b>`),
        (e.title = `${es[i.npc].name} อยากได้ ${ti(i.good).name} \xB7 รางวัล ${i.reward}💰 +20 EXP`)));
  }
  function Dk() {
    if (Math.random() < 0.35) {
      z.request = null;
      return;
    }
    let i = ["bug:butterfly", "bug:ladybug", ...(z.chickens ? ["egg"] : [])],
      e = i[Math.floor(Math.random() * i.length)];
    z.request = {
      npc: Math.floor(Math.random() * es.length),
      good: e,
      reward: Math.round((ti(e).sell * 2.5) / 10) * 10,
    };
  }
  function MT(i) {
    i.inside.refreshPetStock?.();
    ((rn.rebuild = 0), (rn.t = 0), Sd(i.inside));
    let e = Le[0];
    (e.pos.copy(i.inside.exit).add(new H(0, 0, -1.2)),
      e.pos.copy(h1(e.pos)),
      (e.dir = Math.PI),
      (j.yaw = 0),
      Lt.position.set(e.pos.x, 3.6, e.pos.z + 1.2),
      ke("pop"),
      De(
        `🛎 ยินดีต้อนรับสู่${i.def.name}`,
        2e3,
      ));
  }
  function TT(i) {
    ((rn.rebuild = 0), (rn.t = 0));
    for (let t of f0) ((t.t = 0), t.el.classList.remove("on"));
    Sd(null);
    let e = Le[0];
    (e.pos.copy(h1(i.door.clone().add(new H(0, 0, 1.6)))),
      (e.dir = 0),
      (j.yaw = 0),
      Lt.position.set(e.pos.x, 5, e.pos.z + 9),
      ke("pop"));
  }
  var _n = {
      straw: { slot: "head", name: "หมวกฟาง", icon: "👒", s: 1 },
      beanie: {
        slot: "head",
        name: "หมวกไหมพรม",
        icon: "🧶",
        s: 1.2,
        pos: [0, -0.03, 0],
      },
      party: {
        slot: "head",
        name: "หมวกปาร์ตี้",
        icon: "🎉",
        s: 1.1,
        rot: [0, 0, 0.25],
      },
      crown: { slot: "head", name: "มงกุฎทอง", icon: "👑", s: 1.15 },
      ribbon: {
        slot: "head",
        name: "โบว์ชมพู",
        icon: "🎀",
        s: 1.1,
        pos: [0.15, -0.04, 0.02],
        rot: [0, 0, -0.3],
      },
      bandana: {
        slot: "neck",
        name: "ผ้าพันคอแดง",
        icon: "🧣",
        s: 1.1,
        pos: [0, -0.34, 0.05],
        rot: [0.69, 0, 0],
      },
      bowtie: {
        slot: "neck",
        name: "หูกระต่าย",
        icon: "🎩",
        s: 0.95,
        pos: [0, -0.28, 0.06],
        rot: [0.69, 0, 0],
      },
      scarf: {
        slot: "neck",
        name: "ผ้าพันคอลายทาง",
        icon: "🧣",
        s: 1.22,
        pos: [0, 0, 0],
        rot: [-(Math.PI / 2 - 0.35), 0, 0],
      },
      heartglasses: {
        slot: "eyes",
        name: "แว่นหัวใจ",
        icon: "💖",
        s: 1.15,
        pos: [0, 0, 0],
      },
    },
    R0 = [
      {
        key: "col_red",
        slot: "neck",
        name: "ปลอกคอแดง ป้ายทอง",
        icon: "🔴",
        price: 80,
        c1: 14829119,
        tag: "tag",
      },
      { key: "bib_khaotom", img: "dw-bib-khaotom", slot: "neck", name: "ผ้ากันเปื้อนหน้าข้าวต้ม", icon: "🍽️", price: 160, c1: 1714780, bib: 1 },   // v350
      {
        key: "col_blue",
        slot: "neck",
        name: "ปลอกคอฟ้า มีกระดิ่ง",
        icon: "🔔",
        price: 90,
        c1: 4163272,
        tag: "bell",
      },
      {
        key: "col_pink",
        slot: "neck",
        name: "ปลอกคอชมพู จี้หัวใจ",
        icon: "💗",
        price: 100,
        c1: 16748472,
        tag: "heart",
      },
      {
        key: "col_black",
        slot: "neck",
        name: "ปลอกคอหนังหมุดเท่",
        icon: "🖤",
        price: 120,
        c1: 2826520,
        tag: "stud",
      },
      {
        key: "col_green",
        slot: "neck",
        name: "ปลอกคอเขียว ป้ายชื่อ",
        icon: "🟢",
        price: 80,
        c1: 5025616,
        tag: "tag",
      },
      {
        key: "tee_red",
        slot: "body",
        name: "เสื้อยืดแดง",
        icon: "👕",
        price: 120,
        pat: 1, deco: 1,
        c1: 14829119,
        c2: 16777215,
      },
      {
        key: "stripe_navy",
        slot: "body",
        name: "เสื้อลายขวางกะลาสี",
        icon: "⚓",
        price: 160,
        pat: 2,
        c1: 2241899,
        c2: 16777215,
      },
      {
        key: "dots_pink",
        slot: "body",
        name: "เสื้อลายจุดชมพู",
        icon: "🩷",
        price: 150,
        pat: 3,
        c1: 16748472,
        c2: 16777215,
      },
      {
        key: "check_brown",
        slot: "body",
        name: "เสื้อลายสก๊อตน้ำตาล",
        icon: "🟫",
        price: 180,
        pat: 4,
        c1: 11565636,
        c2: 15983560,
      },
      // v328: เสื้อลายผึ้ง (dw:bee) ถูกเอาออก ซ้ำกับชุดผึ้งน้อยมีปีก (dw:folk_bee) — เซฟเก่าย้ายไปเป็น dw:folk_bee อัตโนมัติ
      {
        key: "raincoat",
        slot: "body",
        name: "เสื้อกันฝนเหลือง",
        icon: "🧥",
        price: 170,
        pat: 1, deco: 2,
        c1: 16765503,
        c2: 4163272,
      },
      {
        key: "hoodie",
        slot: "body",
        name: "ฮู้ดดี้เขียวมิ้นต์",
        icon: "🟩",
        price: 190,
        pat: 1, deco: 3,
        c1: 8378548,
        c2: 16777215,
      },
      // v331: ชุดเกมเมอร์ RGB (แถบไฟใน 57k)
      { key: "rgb_gamer", slot: "body", name: "ชุดเกมเมอร์ RGB", icon: "🎮", price: 320, pat: 1, deco: 3, c1: 1710624, c2: 2105388 },
      // v328: ชุดโจรสลัดลายขวาง (dw:pirate) ถูกเอาออก ซ้ำกับชุดกัปตันโจรสลัด (dw:folk_pirate)
      {
        key: "dots_blue",
        slot: "body",
        name: "เสื้อลายจุดฟ้า",
        icon: "🔵",
        price: 150,
        pat: 3,
        c1: 6080757,
        c2: 16777215,
      },
      {
        key: "shoe_red",
        slot: "feet",
        name: "รองเท้าผ้าใบแดง",
        icon: "👟",
        price: 110,
        c1: 14829119,
        shoe: "Shoe_Sneakers_14",   // v190: รองเท้า 3D จริง (เดิมทาสีที่อุ้งเท้า)
        tint: 0xd8322c,
      },
      {
        key: "shoe_blue",
        slot: "feet",
        name: "รองเท้าผ้าใบฟ้า",
        icon: "👟",
        price: 110,
        c1: 4163272,
        shoe: "Shoe_Sneakers_04",
        tint: 0x3f8fd8,
      },
      {
        key: "shoe_yellow",
        slot: "feet",
        name: "บูทกันฝนเหลือง",
        icon: "🥾",
        price: 130,
        c1: 16765503,
        shoe: "Costume_10_05",
        tint: 0xffcf2e,
        tm: 1,
      },
      {
        key: "shoe_pink",
        slot: "feet",
        name: "รองเท้าชมพูหวาน",
        icon: "🩰",
        price: 120,
        c1: 16748472,
        shoe: "Shoe_Slippers_01",
      },
      {
        key: "shoe_black",
        slot: "feet",
        name: "รองเท้าหนังดำ",
        icon: "👞",
        price: 140,
        c1: 2826520,
        shoe: "Shoe_Sneakers_11",
        tint: 0x4a4440,
        tm: 2,
      },
      {
        key: "kick_pompom",
        slot: "feet",
        name: "สลิปเปอร์ปอมปอม",
        icon: "🩴",
        price: 120,
        c1: 4034528,
        shoe: "Shoe_Slippers_04",
      },
      {
        key: "kick_frog",
        slot: "feet",
        name: "สลิปเปอร์กบน้อย",
        icon: "🐸",
        price: 140,
        c1: 8046915,
        shoe: "Shoe_Slippers_05",
      },
      {
        key: "kick_sandal",
        slot: "feet",
        name: "รองเท้ารัดส้นส้ม",
        icon: "🩴",
        price: 110,
        c1: 15895592,
        shoe: "Shoe_Slippers_06",
      },
      {
        key: "kick_skate",
        slot: "feet",
        name: "ผ้าใบสเก็ต",
        icon: "👟",
        price: 180,
        c1: 5922662,
        shoe: "Shoe_Sneakers_04",
      },
      {
        key: "kick_work",
        slot: "feet",
        name: "บูตหนังผูกเชือก",
        icon: "🥾",
        price: 200,
        c1: 5912608,
        shoe: "Shoe_Sneakers_06",
      },
      {
        key: "kick_red",
        slot: "feet",
        name: "ผ้าใบแดงสายซิ่ง",
        icon: "👟",
        price: 170,
        c1: 14829119,
        shoe: "Shoe_Sneakers_08",
      },
      {
        key: "kick_pink",
        slot: "feet",
        name: "รองเท้าวิ่งชมพู",
        icon: "👟",
        price: 170,
        c1: 16740277,
        shoe: "Shoe_Sneakers_10",
      },
      {
        key: "kick_santa",
        slot: "feet",
        name: "บูตซานต้า",
        icon: "🎅",
        price: 220,
        c1: 1118481,
        shoe: "Costume_10_05",
        q: !0,
      },
      {
        key: "kick_viking",
        slot: "feet",
        name: "บูตไวกิ้ง",
        icon: "🪓",
        price: 240,
        c1: 9080985,
        shoe: "Costume_9_05",
        q: !0,
      },
      {
        key: "folk_santa",
        slot: "body",
        name: "ชุดซานต้า",
        icon: "🎅",
        price: 320,
        pat: 8,
        c1: 13111322,
        c2: 16777215,
      },
      {
        key: "folk_bee",
        slot: "body",
        name: "ชุดผึ้งน้อย",
        icon: "🐝",
        price: 260,
        pat: 9,
        c1: 16761876,
        c2: 1118481,
        // v328: วางขายในแคตตาล็อกแทนเสื้อลายผึ้ง
      },
      {
        key: "folk_jester",
        slot: "body",
        name: "ชุดตัวตลกราชสำนัก",
        icon: "🃏",
        price: 300,
        pat: 10,
        c1: 14359080,
        c2: 1744456,
        q: !0,
      },
      {
        key: "folk_viking",
        slot: "body",
        name: "ชุดนักรบไวกิ้ง",
        icon: "🪓",
        price: 340,
        pat: 11,
        c1: 10133160,
        c2: 7029280,
        q: !0,
      },
      {
        key: "folk_pirate",
        slot: "body",
        name: "ชุดกัปตันโจรสลัด",
        icon: "🏴‍☠️",
        price: 340,
        pat: 12,
        c1: 11735322,
        c2: 15908928,
        // v328: วางขายในแคตตาล็อกแทนชุดโจรสลัดลายขวาง
      },
      {
        key: "folk_dino",
        slot: "body",
        name: "ชุดไดโนเสาร์",
        icon: "🦖",
        price: 300,
        pat: 13,
        c1: 5421144,
        c2: 2061107,
        q: !0,
      },
      {
        key: "folk_overall",
        slot: "body",
        name: "ชุดเอี๊ยมยีนส์",
        icon: "👖",
        price: 220,
        pat: 14,
        c1: 3366046,
        c2: 15898931,
      },
      {
        key: "folk_flannel",
        slot: "body",
        name: "เชิ้ตสก็อตคนตัดไม้",
        icon: "🪵",
        price: 200,
        pat: 15,
        c1: 13376026,
        c2: 1118481,
      },
      {
        key: "folk_puffer",
        slot: "body",
        name: "เสื้อขนเป็ดพองลม",
        icon: "🧥",
        price: 240,
        pat: 16,
        c1: 2059225,
        c2: 663373,
      },
      {
        key: "folk_rocker",
        slot: "body",
        name: "แจ็กเก็ตหนังร็อกเกอร์",
        icon: "🎸",
        price: 280,
        pat: 17,
        c1: 1118481,
        c2: 14212322,
      },
      // v323: ชุดใหม่ 5 ชุด (ลายผ้า pat 18–22 ใน shader ตัวน้อง + ของประกอบชุดใน 57a)
      { key: "chef", img: "dw-chef", slot: "body", name: "ชุดเชฟน้อย", icon: "👨‍🍳", price: 280, pat: 18, c1: 16184558, c2: 13840682 },
      { key: "lifeguard", img: "dw-lifeguard", slot: "body", name: "ชุดไลฟ์การ์ดชายหาด", icon: "🛟", price: 260, pat: 19, c1: 14165547, c2: 16777215 },
      { key: "astro", img: "dw-astro", slot: "body", name: "ชุดนักบินอวกาศ", icon: "🚀", price: 380, pat: 20, c1: 15527923, c2: 15763492 },
      { key: "aloha", img: "dw-aloha", slot: "body", name: "เสื้อฮาวายลายชบา", icon: "🌺", price: 180, pat: 21, c1: 15297376, c2: 16752564 },
      { key: "muaythai", img: "dw-muaythai", slot: "body", name: "ชุดนักมวยไทย", icon: "🥊", price: 300, pat: 22, deco: 4, c1: 13112350, c2: 15909198 },
      {
        key: "col_sniff",
        slot: "neck",
        name: "ปลอกคอนักดม",
        icon: "🟣",
        price: 0,
        c1: 9067766,
        tag: "tag",
        q: !0,
      },
      {
        key: "col_gold",
        slot: "neck",
        name: "ปลอกคอกระดิ่งทอง",
        icon: "🔔",
        price: 0,
        c1: 15911244,
        tag: "bell",
        q: !0,
      },
      {
        key: "col_crown",
        slot: "neck",
        name: "ปลอกคอราชาแห่งเมือง",
        icon: "👑",
        price: 0,
        c1: 8003490,
        tag: "stud",
        q: !0,
      },
    ];
  for (let i of R0) _n[`dw:${i.key}`] = { slot: i.slot, name: i.name, icon: i.icon, img: i.img };   // v325: img = ไอคอนรูป (ui/*.webp)
  typeof ccsFairWearDefs == "function" && ccsFairWearDefs(_n);   // v329: หมวกปลาทอง/ปลอกคอ RGB เป็นของในช่องปกติ
  if (typeof CCS_ICON327 != "undefined") for (let k in CCS_ICON327) _n[k] && (_n[k].img = CCS_ICON327[k][0]);   // v328: ไอคอนใหม่
  {
    let i = {
      "dw:vest_det": "dw:folk_pirate",
      "dw:vest_cool": "dw:folk_bee",
      "dw:bee": "dw:folk_bee",   // v328
      "dw:pirate": "dw:folk_pirate",   // v328
      "dw:vest_lucky": "dw:folk_jester",
      "dw:boots_paw": "dw:kick_santa",
      "dw:boots_dig": "dw:folk_dino",
      "dw:boots_run": "dw:kick_viking",
      sunglasses: "cc:Glasses_18",   // v337: แว่นกันแดดเก่าซ้ำกับแว่นกันแดดดำ → ย้ายของที่มีอยู่ไปเป็นชิ้นใหม่
    };
    z.hats && (z.hats = [...new Set(z.hats.map((t) => i[t] ?? t))]);
    let e = z.outfit ?? {};
    for (let t in e) {
      let n = i[e[t]];
      n && (delete e[t], _n[n] && (e[_n[n].slot] = n));
    }
  }
  function Bk(i) {
    if (i.bib) return bibFlat351();
    let e = new J(),
      t = new R(new vt(0.2, 0.032, 10, 28), new X({ color: i.c1, roughness: 0.5 }));
    e.add(t);
    let n = new X({ color: 15911244, roughness: 0.25, metalness: 0.85 });
    if (i.tag === "stud")
      for (let s = 0; s < 12; s++) {
        let o = (s / 12) * Math.PI * 2,
          r = new R(new yt(0.014, 0.03, 6), new X({ color: 14212578, metalness: 0.9, roughness: 0.2 }));
        (r.position.set(Math.cos(o) * 0.23, Math.sin(o) * 0.23, 0), (r.rotation.z = o - Math.PI / 2), e.add(r));
      }
    else {
      let s =
        i.tag === "bell"
          ? new R(new we(0.045, 12, 10), n)
          : i.tag === "heart"
            ? (() => {
                let o = new mn();
                return (
                  o.moveTo(0, -0.04),
                  o.bezierCurveTo(-0.07, 0.01, -0.03, 0.06, 0, 0.03),
                  o.bezierCurveTo(0.03, 0.06, 0.07, 0.01, 0, -0.04),
                  new R(
                    new yi(o, { depth: 0.012, bevelEnabled: !1 }),
                    new X({ color: 16735370, roughness: 0.3, metalness: 0.4 }),
                  )
                );
              })()
            : new R(new re(0.045, 0.045, 0.01, 18), n);
      (i.tag === "tag" && (s.rotation.x = Math.PI / 2), s.position.set(0, -0.25, 0.02), e.add(s));
    }
    return (e.scale.setScalar(1.35), e);
  }
  var ub = (i) =>
    /^(Glasses|Bandage)/.test(i) ? "eyes" : /^(Mustache|Beard|Clown|Pacifier|Mask)/.test(i) ? "face" : "head";
  for (let [i, e, t] of KE) {
    let n = ub(i);
    _n[`cc:${i}`] =
      n === "eyes"
        ? { slot: "eyes", name: e, icon: t, pos: [0, 0.01, 0] }
        : n === "face"
          ? { slot: "face", name: e, icon: t, pos: [0, 0, 0.01] }
          : { slot: "head", name: e, icon: t, pos: [0, -0.14, 0.04], rot: [-0.12, 0, 0] };
  }
  if (typeof CCS_ICON327 != "undefined") for (let k in CCS_ICON327) _n[k] && (_n[k].img = CCS_ICON327[k][0]);   // v328: ไอคอนใหม่ของหมวก cc
  var Ok = (i) =>
      /^(Glasses|Bandage)/.test(i)
        ? 0.38
        : /^(Mustache|Beard)/.test(i)
          ? 0.3
          : /^(Clown|Pacifier)/.test(i)
            ? 0.14
            : /^Mask/.test(i)
              ? 0.34
              : 0.58,
    Ar = () => z.outfit ?? (z.outfit = {});
  z.wear && _n[z.wear] && ((Ar()[_n[z.wear].slot] = z.wear), (z.wear = ""));
  var pb = (i) => !!_n[i] && Ar()[_n[i].slot] === i;
  function vd(i, e) {
    let t = _n[i];
    if (!t) return;
    if (typeof ccsIsFull == "function") {   // v329: ชุดเต็มตัว (มีหมวกในตัว) ไม่ซ้อนกับหมวกอื่น
      let o = Ar();
      t.slot === "head" && ccsIsFull(o.body) && (De(`ถอด${_n[o.body]?.name ?? "ชุด"}ออก เพราะชุดนี้มีหมวกในตัว`, 1800), delete o.body);
      ccsIsFull(i) && o.head && (e === !0 || o.body !== i) && delete o.head;
    }
    let n = Ar()[t.slot];
    (e === !0 || n !== i ? (Ar()[t.slot] = i) : delete Ar()[t.slot], x1(), _t(z), ccsSetCheck());
  }
  function mb(i, e, t, n) {
    let s = i.ring.map((o) => o.clone().setLength(o.length() + e));
    return new R(new Yi(new Xi(s, !0, "centripetal"), 96, t, 8, !0), n);
  }
  function Nk(i) {
    let e = new H();
    for (let n of i.ring) e.add(n);
    e.divideScalar(i.ring.length);
    let t = new H().subVectors(i.ring[0], e).cross(new H().subVectors(i.ring[12], e)).normalize();
    return { c: e, n: t };
  }
  function Yh(i, e, t, n) {
    return i.ring.map((s) =>
      s
        .clone()
        .setLength(s.length() + e)
        .addScaledVector(n, t),
    );
  }
  function Zh(i, e, t) {
    return new R(new Yi(new Xi(i, !0, "centripetal"), 120, e, 10, !0), t);
  }
  function s4(i, e, t) {
    let n = i.ring[e];
    return n.clone().setLength(n.length() + t);
  }
  function Gk(i, e) {
    if (!["col_sniff", "col_gold", "col_crown"].includes(i.key)) return null;
    { let c3 = ccs328Collar(i.key, e); if (c3) return c3; }   // v328: ปลอกคอใหม่ตามภาพแบบ
    let t = new J(),
      { n } = Nk(e),
      s = new X({ color: 16106818, roughness: 0.18, metalness: 1, emissive: 3811328, emissiveIntensity: 0.25 }),
      o = new X({ color: 15265010, roughness: 0.15, metalness: 1 }),
      r = s4(e, 36, 0.035),
      a = e.chest ? e.chest.clone().sub(r).normalize() : new H(0, -Math.cos(0.69), Math.sin(0.69)).applyAxisAngle(new H(1, 0, 0), CCS_COLTILT),   // v190: ห้อยตามผิวอก
      c = e.chest ? e.chestN.clone() : r.clone().normalize();
    if (i.key === "col_sniff") {
      let l = new X({ color: 5975984, roughness: 0.55 }),
        h = new X({ color: 9067766, roughness: 0.5 });
      for (let x of [-0.014, 0.014]) t.add(Zh(Yh(e, 0.008, x, n), 0.016, x < 0 ? l : h));
      let f = new X({ color: 16774885, roughness: 0.8 });
      for (let x = 0; x < 48; x += 1)
        for (let b of [-0.024, 0.024]) {
          let w = e.ring[x]
              .clone()
              .setLength(e.ring[x].length() + 0.022)
              .addScaledVector(n, b),
            v = new R(new ee(0.012, 0.003, 0.003), f);
          (v.position.copy(w), v.lookAt(w.clone().add(e.ring[(x + 1) % 48].clone().sub(e.ring[x]))), t.add(v));
        }
      let d = new R(new vt(0.022, 0.005, 6, 4), o),
        u = s4(e, 30, 0.03);
      (d.position.copy(u), d.lookAt(u.clone().multiplyScalar(2)), (d.rotation.z += Math.PI / 4), t.add(d));
      let p = new J(),
        m = new X({ color: 11832575, roughness: 0.25, metalness: 0.3, emissive: 2756442, emissiveIntensity: 0.4 }),
        E = new R(new re(0.046, 0.046, 0.01, 28), o);
      ((E.rotation.x = Math.PI / 2), p.add(E));
      let g = new R(new we(0.02, 16, 12), m);
      (g.scale.set(1.15, 0.9, 0.35),
        g.position.set(0, -0.01, 0.006),
        p.add(g),
        [
          [-0.022, 0.016],
          [-0.008, 0.027],
          [0.008, 0.027],
          [0.022, 0.016],
        ].forEach(([x, b]) => {
          let w = new R(new we(0.008, 12, 8), m);
          ((w.scale.z = 0.4), w.position.set(x, b, 0.006), p.add(w));
        }),
        p.position.copy(r).addScaledVector(a, 0.05).addScaledVector(c, 0.01),
        p.lookAt(p.position.clone().add(c)),
        p.scale.setScalar(1.6),
        p.position.addScaledVector(a, 0.025),
        t.add(p));
      let y = new R(new vt(0.012, 0.0035, 6, 14), o);
      (y.position.copy(r).addScaledVector(a, 0.006), t.add(y));
    } else if (i.key === "col_gold") {
      t.add(Zh(Yh(e, 0.008, 0, n), 0.026, new X({ color: 9183018, roughness: 0.45 })));
      for (let m of [-0.025, 0.025]) t.add(Zh(Yh(e, 0.012, m, n), 0.004, s));
      for (let m = 0; m < 48; m += 3) {
        let E = e.ring[m].clone().setLength(e.ring[m].length() + 0.033),
          g = new R(new we(0.008, 10, 8), s);
        (g.position.copy(E), t.add(g));
      }
      let l = new J(),
        h = [
          [0, 0.05],
          [0.018, 0.048],
          [0.032, 0.035],
          [0.04, 0.012],
          [0.046, -0.012],
          [0.054, -0.026],
          [0.05, -0.03],
          [0, -0.03],
        ].map(([m, E]) => new me(m, E));
      l.add(new R(new ks(h, 32), s));
      let f = new R(new ee(0.08, 0.006, 0.012), new X({ color: 2759173 }));
      ((f.position.y = -0.012), l.add(f));
      let d = new R(new we(0.012, 12, 10), s);
      ((d.position.y = -0.034), l.add(d));
      let u = new R(new vt(0.012, 0.004, 8, 16), s);
      ((u.position.y = 0.058), l.add(u));
      let p = new R(new vt(0.041, 0.003, 6, 30), s);
      ((p.rotation.x = Math.PI / 2),
        (p.position.y = 0),
        l.add(p),
        l.position.copy(r).addScaledVector(a, 0.07).addScaledVector(c, 0.02),
        l.scale.setScalar(1.15),
        t.add(l));
    } else {
      t.add(
        Zh(
          Yh(e, 0.008, 0, n),
          0.03,
          new X({ color: 4854924, roughness: 0.85, sheen: 1, sheenColor: new ae(11766015) }),
        ),
      );
      for (let u of [-0.03, 0.03]) t.add(Zh(Yh(e, 0.016, u, n), 0.006, s));
      let l = [15022389, 2001125, 4431943];
      for (let u = 0, p = 0; u < 48; u += 4, p++) {
        let m = e.ring[u].clone().setLength(e.ring[u].length() + 0.038),
          E = new R(
            new Ho(0.011),
            new X({ color: l[p % 3], roughness: 0.05, metalness: 0.3, emissive: l[p % 3], emissiveIntensity: 0.25 }),
          );
        (E.position.copy(m), (E.scale.y = 1.4), t.add(E));
      }
      let h = new J();
      h.add(new R(new re(0.042, 0.04, 0.026, 32, 1, !0), s));
      let f = new R(new vt(0.041, 0.005, 8, 32), s);
      ((f.rotation.x = Math.PI / 2), (f.position.y = -0.013), h.add(f));
      for (let u = 0; u < 5; u++) {
        let p = (u / 5) * Math.PI * 2,
          m = new R(new yt(0.011, 0.034, 8), s);
        (m.position.set(Math.cos(p) * 0.04, 0.03, Math.sin(p) * 0.04), h.add(m));
        let E = new R(new we(0.006, 10, 8), new X({ color: 16775408, roughness: 0.2 }));
        (E.position.set(Math.cos(p) * 0.04, 0.05, Math.sin(p) * 0.04), h.add(E));
      }
      let d = new R(
        new Ho(0.014),
        new X({ color: 13959218, roughness: 0.05, metalness: 0.2, emissive: 6946832, emissiveIntensity: 0.5 }),
      );
      (d.position.set(0, 0, 0.043),
        d.scale.set(1, 1.3, 0.6),
        h.add(d),
        h.position.copy(r).addScaledVector(a, 0.06).addScaledVector(c, 0.03),
        (h.rotation.y = Math.atan2(c.x, c.z)),
        h.scale.setScalar(1.6),
        t.add(h));
    }
    return t;
  }
  function Uk(i, e) {
    let t = new J();
    if (i.bib && e.bib350) return bibWear351(e);
    {
      let o = Gk(i, e);
      if (o) return o;
    }
    t.add(mb(e, 0.004, 0.024, new X({ color: i.c1, roughness: 0.5 })));
    let n = new X({ color: 15911244, roughness: 0.25, metalness: 0.85 }),
      s = e.ring[36].clone().setLength(e.ring[36].length() + 0.03);
    if (i.tag === "stud")
      for (let o = 0; o < 48; o += 3) {
        let r = e.ring[o],
          a = r.clone().normalize(),
          c = new R(new yt(0.012, 0.028, 6), new X({ color: 14212578, metalness: 0.9, roughness: 0.2 }));
        (c.position.copy(r).addScaledVector(a, 0.03), c.quaternion.setFromUnitVectors(new H(0, 1, 0), a), t.add(c));
      }
    else {
      let o = new R(new vt(0.014, 0.004, 6, 12), n);
      (o.position.copy(s), t.add(o));
      let r =
        i.tag === "bell"
          ? new R(new we(0.035, 14, 10), n)
          : i.tag === "heart"
            ? (() => {
                let a = new mn();
                return (
                  a.moveTo(0, -0.035),
                  a.bezierCurveTo(-0.06, 0.01, -0.025, 0.05, 0, 0.026),
                  a.bezierCurveTo(0.025, 0.05, 0.06, 0.01, 0, -0.035),
                  new R(new yi(a, { depth: 0.01, bevelEnabled: !1 }), n)
                );
              })()
            : new R(new re(0.035, 0.035, 0.008, 18), n);
      (i.tag === "tag" && (r.rotation.x = Math.PI / 2),
        e.chest
          ? (r.position.copy(s).lerp(e.chest, 0.7).addScaledVector(e.chestN, 0.012),   // v190: จี้ห้อยแนบผิวอก
            r.quaternion.premultiply(new At().setFromUnitVectors(new H(0, 0, 1), e.chestN)))
          : (r.position.copy(s).add(new H(0, -Math.cos(0.69) * 0.045, Math.sin(0.69) * 0.045)), (r.rotation.x += 0.69)),
        t.add(r));
    }
    return t;
  }
  function Vk(i) {
    let e = new J(),
      t = (() => {
        let a = document.createElement("canvas");
        ((a.width = 256), (a.height = 32));
        let c = a.getContext("2d");
        for (let h = 0; h < 16; h++) ((c.fillStyle = h % 2 ? "#ffffff" : "#e2463f"), c.fillRect(h * 16, 0, 16, 32));
        let l = new ut(a);
        return ((l.colorSpace = Ye), (l.wrapS = gn), l.repeat.set(4, 1), l);
      })(),
      n = new X({ map: t, roughness: 0.95 }),
      s = mb(i, 0.02, 0.04, n);
    ((s.scale.z = 1), e.add(s));
    let o = i.ring[33].clone().setLength(i.ring[33].length() + 0.05),
      r = new R(new we(0.06, 12, 10), n);
    (r.position.copy(o), e.add(r));
    for (let a of [31, 35]) {
      let c = i.ring[a].clone().setLength(i.ring[a].length() + 0.05),
        l = new R(new we(0.04, 10, 8), n);
      (l.scale.set(1.6, 0.7, 0.7), l.position.copy(c), (l.rotation.z = Math.atan2(c.y, c.x)), e.add(l));
    }
    return e;
  }
  function Wk(i) {
    let e = new J(),
      t = (() => {
        let o = document.createElement("canvas");
        o.width = o.height = 256;
        let r = o.getContext("2d");
        ((r.fillStyle = "#d8322b"), r.fillRect(0, 0, 256, 256), (r.fillStyle = "rgba(255,255,255,.9)"));
        for (let c = 12; c < 256; c += 26)
          for (let l = (c / 26) % 2 ? 0 : 13; l < 256; l += 26) (r.beginPath(), r.arc(l, c, 4, 0, 7), r.fill());
        ((r.strokeStyle = "rgba(255,255,255,.8)"), (r.lineWidth = 6), r.strokeRect(10, -20, 236, 266));
        let a = new ut(o);
        return ((a.colorSpace = Ye), a);
      })(),
      n = new qe();
    (n.setAttribute("position", new Je(i.bib.pos, 3)),
      n.setAttribute("uv", new Je(i.bib.uv, 2)),
      n.setIndex(i.bib.idx),
      n.computeVertexNormals());
    let s = new X({ map: t, roughness: 0.9, side: Ke, alphaTest: 0.5 });
    return (
      (s.onBeforeCompile = (o) => {
        o.fragmentShader = o.fragmentShader.replace(
          "#include <alphatest_fragment>",
          `if (abs(vMapUv.x - 0.5) > vMapUv.y * 0.5 + 0.004) discard;
#include <alphatest_fragment>`,
        );
      }),
      e.add(new R(n, s)),
      e.add(mb(i, 0.006, 0.02, new X({ color: 12986916, roughness: 0.9 }))),
      e
    );
  }
  // v188: หมวก/แว่นพอดีหัวเชาเชาทุกแบบ — จัดตามทรงหัวจริงที่ฟูกลม (ไม่ใช่ทรงโมเดลก่อนฟู) · ขนใต้หมวกถูกกดลง · หูพับเก็บใต้หมวก
  //   [แบบ, กว้าง, สูงจากกลางหัว, หน้า-หลัง, เอียงหน้า-หลัง]  แบบ: c = หมวกครอบกระหม่อม · h = หมวกคลุมทั้งหัว (โผล่หน้า) · b = ที่คาดหัว/หูฟัง · t = ของวางบนหัว
  //   v189: หมวกคลุมหัว/ชุดตัวการ์ตูน (h) ลงมาถึงใต้คาง หน้าน้องอยู่ในช่องหน้าหมวกพอดี · ค่าที่ 6 (ถ้ามี) = หมุนซ้าย-ขวา
  // v340: หมวก 8 ใบที่ลอยเหนือหัว (ปีกลายส้ม ซานต้า กระดองเต่า ลายธง ที่ปั๊ม เบเร่ต์ กะลาสี ดื่มน้ำ) ลดความสูงลงให้แนบหัว · กระดองเต่าเลื่อนมาข้างหน้า เลิกเอียงไปข้างหลัง
  var CCS_HC = [0, 0.94, 0.39],
    CCS_HATFIT = {
      Hat_01: ["c", 0.8, 0.17, -0.02, -0.07], Hat_02: ["c", 0.64, 0.17, -0.02, -0.07], Hat_03: ["c", 0.66, 0.16, -0.01, -0.07], Hat_04: ["t", 0.92, 0.24, -0.02, -0.08],
      Hat_05: ["c", 0.64, 0.06, 0.0, 0.25], Hat_06: ["t", 0.42, 0.21, -0.02, -0.1], Hat_07: ["b", 0.8, 0.02, -0.02, 0], Hat_08: ["c", 0.66, 0.17, 0, -0.14],
      Hat_09: ["b", 0.7, 0.14, -0.01, -0.06], Hat_10: ["b", 0.56, 0.2, -0.03, -0.1], Hat_11: ["c", 0.7, 0.09, -0.02, -0.06], Hat_12: ["c", 0.64, 0.16, -0.02, -0.07],
      Hat_13: ["b", 0.86, 0.01, -0.02, -0.1], Hat_14: ["c", 0.78, 0.13, -0.02, -0.07], Hat_15: ["t", 0.5, 0.23, -0.02, -0.1], Hat_16: ["c", 0.64, 0.18, 0, -0.07],
      Hat_17: ["c", 0.66, 0.15, -0.02, -0.07], Hat_18: ["c", 0.55, 0.21, -0.02, -0.07], Hat_19: ["c", 0.66, 0.15, -0.02, -0.07], Hat_20: ["c", 0.62, 0.17, -0.02, -0.07],
      Hat_21: ["c", 0.62, 0.14, -0.02, -0.25], Hat_22: ["c", 0.66, 0.15, -0.02, -0.07], Hat_23: ["h", 0.93, -0.38, -0.02, 0], Hat_24: ["c", 0.64, 0.15, -0.02, -0.07],
      Hat_25: ["c", 0.66, 0.15, 0, -0.07], Hat_26: ["c", 0.66, 0.18, -0.02, -0.07], Hat_27: ["c", 0.74, 0.19, -0.02, -0.07], Hat_28: ["c", 0.62, 0.19, -0.02, -0.07],
      Hat_29: ["c", 0.9, 0.2, -0.02, -0.1], Hat_30: ["c", 0.66, 0.15, -0.02, -0.07], Hat_31: ["h", 1.07, -0.38, -0.02, 0], Hat_32: ["c", 0.7, 0.17, -0.02, -0.07],
      Hat_33: ["b", 0.85, 0.02, -0.02, -0.08], Hat_34: ["c", 0.7, 0.1, -0.02, -0.08], Hat_35: ["c", 0.6, 0.2, -0.02, -0.07], Hat_36: ["c", 0.72, 0.2, -0.02, -0.07],
      Hat_37: ["b", 0.6, 0.16, -0.03, -0.1], Hat_38: ["c", 0.66, 0.2, -0.02, -0.07], Hat_39: ["c", 0.85, 0.17, -0.02, -0.07], Hat_40: ["c", 0.8, 0.09, -0.02, -0.07],
      Hat_41: ["c", 0.7, 0.04, -0.02, -0.06], Hat_42: ["c", 0.7, 0.08, -0.02, -0.06], Hat_43: ["c", 0.68, 0.06, 0.1, 0.03], Hat_44: ["c", 0.74, 0.17, -0.01, -0.07],
      Hat_45: ["c", 0.66, 0.16, -0.02, -0.07], Hat_46: ["t", 0.3, 0.3, -0.02, -0.1], Hat_47: ["h", 0.95, -0.38, -0.02, 0], Hat_48: ["h", 0.95, -0.38, -0.02, 0],
      Hat_49: ["h", 1.02, -0.38, -0.02, 0], Hat_50: ["h", 0.95, -0.38, -0.02, 0], Hat_51: ["h", 0.9, -0.38, -0.02, 0], Hat_52: ["h", 0.98, -0.44, -0.02, 0],
      Hat_53: ["h", 0.82, -0.2, -0.03, 0], Hat_54: ["h", 0.8, -0.3, -0.02, 0], Hat_55: ["c", 1.1, 0.0, -0.04, 0.1, 1.5708], Hat_56: ["h", 0.93, -0.38, -0.02, 0],
      Hat_57: ["h", 0.9, -0.4, -0.02, 0], Hat_58: ["h", 0.82, -0.2, -0.03, 0], Hat_59: ["c", 0.55, 0.2, -0.02, -0.07],
      Costume_10_02: ["c", 0.74, 0.13, -0.02, -0.18], Costume_8_02: ["c", 0.78, 0.12, -0.02, -0.07], Costume_9_02: ["c", 0.72, 0.12, -0.02, -0.12], Costume_14_02: ["c", 0.82, 0.15, -0.02, -0.07],   // v191: หมวกชุดแฟนซี
      Headphones_02: ["b", 0.8, 0.1, -0.06, 0],
    },
    // [กว้าง, สูง-ต่ำจากระดับตา, หน้า-หลัง, สีขาแว่น]
    CCS_GLFIT = {
      Glasses_01: [0.44, 0.022, 0.11, 15790320], Glasses_03: [0.44, 0.022, 0.11, 13378082], Glasses_04: [0.3, 0.0, 0.1, 0], Glasses_08: [0.42, 0.022, 0.11, 3381759],
      Glasses_11: [0.46, 0.015, 0.075, 0], Glasses_18: [0.46, 0.015, 0.075, 0], Glasses_19: [0.44, 0.022, 0.11, 16746547], Glasses_20: [0.42, 0.022, 0.11, 1744824],
      Glasses_21: [0.44, 0.022, 0.08, 13378082],
    };
  // v205: แว่นกันแดด/แว่นหัวใจของเชาเชา — เลนส์มีความหนา วางหน้าตาแต่ละข้างจริง (จากตำแหน่งตาของโมเดล) เอียงตามโค้งแก้ม
  //   + สะพานจมูก + ขาแว่นยาวไปข้างหัว → อยู่ตรงหน้าทุกท่า (หันหัว/เงย/เอียง/นอน) ไม่จมในขน
  function ccsGlassChow(i, k, b0, gz) {
    let e = i.faceI.e, M = i.M, sc = M.H / 1.15;
    if (!e?.[0] || !e?.[1]) return null;
    let heart = k === "heartglasses",
      g = new J(),
      L = e[0][0] < e[1][0] ? e[0] : e[1],
      Rr = e[0][0] < e[1][0] ? e[1] : e[0],
      d = Math.hypot(Rr[0] - L[0], Rr[2] - L[2]),
      rad = Math.max(0.062 * sc, d * 0.44),
      zf = Math.max(Math.max(L[2], Rr[2]) - b0.z + 0.05 * sc, (gz ?? -9) + 0.03 * sc),   // หน้าเลนส์อยู่หน้าผิวหน้า/ขนจริง (วัดจากผิวหน้าแนวตา)
      lm = new X({ color: heart ? 16732043 : 1315860, roughness: 0.12, metalness: 0.35, transparent: !0, opacity: 0.93, side: Ke }),
      fm = new X({ color: heart ? 15024996 : 2366485, roughness: 0.35, metalness: 0.3 }),
      pts = [];
    for (let [E, s2] of [[L, -1], [Rr, 1]]) {
      let lg;
      if (heart) {
        let a = new mn();
        (a.moveTo(0, -0.06), a.bezierCurveTo(-0.1, 0, -0.06, 0.08, 0, 0.035), a.bezierCurveTo(0.06, 0.08, 0.1, 0, 0, -0.06));
        lg = new R(new Is(a), lm);
        lg.scale.setScalar(rad / 0.075);
      } else {
        lg = new R(new re(rad, rad, 0.012 * sc, 28), lm);
        lg.rotation.x = Math.PI / 2;
        let rim = new R(new vt(rad, 0.008 * sc, 6, 28), fm);
        lg.add(rim);
        rim.rotation.x = Math.PI / 2;
      }
      let w = new J();
      (w.add(lg), w.position.set(E[0] - b0.x + s2 * 0.012 * sc, E[1] + 0.016 * sc - b0.y, zf), (w.rotation.y = s2 * 0.18), g.add(w));
      pts.push(w.position.clone());
      // ขาแว่น: จากขอบนอกเลนส์ยาวไปข้างหัว
      let arm = new R(new ee(0.012 * sc, 0.014 * sc, 0.22 * sc), fm);
      (arm.position.set(E[0] - b0.x + s2 * (rad * 0.98), E[1] + 0.012 * sc - b0.y, zf - 0.11 * sc - rad * 0.18), (arm.rotation.y = s2 * 0.12), g.add(arm));
    }
    let br = new R(new ee(Math.max(0.01, pts[1].x - pts[0].x - rad * 1.8), 0.012 * sc, 0.012 * sc), fm);
    (br.position.set((pts[0].x + pts[1].x) / 2, Math.max(pts[0].y, pts[1].y) + rad * 0.25, (pts[0].z + pts[1].z) / 2 + 0.004 * sc), g.add(br));
    g.traverse((o) => o.isMesh && ((o.castShadow = !0), (o.renderOrder = 2)));
    return g;
  }
  function ccsWearFit(i, k, slot) {
    let t = i.slots?.[slot], b0 = t?.userData?.b0, M = i.M;
    if (!t || !b0 || !M) return null;
    let sc = M.H / 1.15;
    if (slot === "head") {
      let f = CCS_HATFIT[k] ?? ["c", 0.64, 0.16, -0.02, -0.12],
        l = r0(k, f[1] * sc, "bottom");
      (l.position.set(CCS_HC[0] * sc - b0.x, (CCS_HC[1] + f[2]) * sc - b0.y, (CCS_HC[2] + f[3]) * sc - b0.z), (l.rotation.x = f[4]), (l.rotation.y = f[5] ?? 0));   // v189: f[5] = หมุนซ้าย-ขวา (โมเดลที่หันข้าง)
      let u = i.ud;
      if (u?.uHatCut) {
        let ax = Math.sin(f[4]);   // แกนหมวกเอียงตามหมวก
        f[0] === "c" ? (u.uHatCut.value.set(0, Math.cos(f[4]), ax, 0.42), (u.uHatHole.value = 2))
          : f[0] === "h" ? (u.uHatCut.value.set(0, 0.85, -0.53, -0.35), (u.uHatHole.value = 0.42))
          : f[0] === "t" ? (u.uHatCut.value.set(0, Math.cos(f[4]), ax, 0.86), (u.uHatHole.value = 2))
          : (u.uHatCut.value.set(0, 1, 0, 2), (u.uHatHole.value = 2));
      }
      i.ccsHatEar = f[0] === "c" ? 0.85 : f[0] === "h" ? 0.3 : 0;   // v189: มุมพับหู (หมวกคลุมหัวใหญ่พอ ไม่ต้องพับมาก)
      return l;
    }
    if (slot === "eyes") {
      let f = CCS_GLFIT[k] ?? [0.44, 0.005, 0.03, 0], e = i.faceI?.e;
      if (!e) return null;
      let l = r0(k, f[0] * sc, "center"),
        ex = (e[0][0] + e[1][0]) / 2, ey = (e[0][1] + e[1][1]) / 2, ez = Math.max(e[0][2], e[1][2]);
      l.position.set(ex - b0.x, ey + f[1] * sc - b0.y, ez + f[2] * sc - b0.z);
      let bb = new mt().setFromObject(l), sz = bb.getSize(new H());
      if (sz.z < sz.x * 0.25 && k !== "Glasses_04") {   // แว่นที่ไม่มีขา → ใส่ขาแว่นยาวไปถึงข้างหัว (แว่นไม่ลอยหน้า)
        let m = new X({ color: f[3], roughness: 0.4, metalness: 0.1 }), len = 0.2 * sc;
        for (let s2 of [-1, 1]) {
          let a = new R(new ee(0.012 * sc, 0.016 * sc, len), m);
          (a.position.set(s2 * (sz.x / 2 - 0.008 * sc), sz.y * 0.18, -len / 2), (a.rotation.y = s2 * 0.12), (a.castShadow = !0), l.add(a));
        }
      }
      return l;
    }
    return null;
  }
  // v190: ของที่คอ (ปลอกคอ ผ้าพันคอ บันดานา โบว์) ผ่าน vertex shader ชุดเดียวกับตัวน้อง → พองฟูและขยับตามทุกท่า
  //   (หมอบ นอน กลิ้ง หันหัว) เหมือนเป็นผิวเดียวกัน ไม่ลอย/ไม่จม · วางของบนผิวโมเดลดิบ แล้วให้ shader ดัดเหมือนผิวตัว
  var ccsAccMats = new Map();
  function ccsBibVert350(vs, k0) {
    const v3 = (p) => `vec3(${p.toArray().map((x) => x.toFixed(5)).join(",")})`, k = { c: v3(k0.c), hinge: v3(k0.hinge) };
    vs = vs.replace(/\bposition\b/g, "pos350").replace("#include <begin_vertex>", "vec3 transformed = pos350;");
    return vs.replace(/void\s+main\s*\(\s*\)\s*\{/, `vec3 pos350;\nvoid main(){\n pos350 = mix(position, ${k.c}, .62 * max(smoothstep(${k.c}.z, ${k.hinge}.z - .06, position.z), smoothstep(-.02, -.09, position.y - ${k.hinge}.y))); vec3 off350 = position - pos350;`)
      .replace("#include <project_vertex>", `{
        transformed += off350;
        if (uStand350 > .02) {   // ห้อยโค้งทาบอก ยิ่งใกล้ชายล่างยิ่งทิ้งตัว
          vec3 q = position - ${k.hinge}; float s = clamp(-q.y / ${k0.len.toFixed(5)}, 0., 1.), a = uStand350 * smoothstep(0., .12, s) * (.09 + .25 * s), ca = cos(a), sa = sin(a);
          transformed += vec3(0., q.y * (ca - 1.) - q.z * sa, q.z * (ca - 1.) + q.y * sa) * step(.0001, s);
          transformed.z += uStand350 * .19 * smoothstep(0., .7, s) * ${k0.len.toFixed(5)};
        }
        float gl = dot(uGnd.xyz, uGnd.xyz);
        if (uFlop > .001 && gl > 1e-8) { float hg = dot(uGnd.xyz, transformed) + uGnd.w; transformed += uGnd.xyz / gl * max(0., uFlopQ.z + .014 - hg) * uFlop; }   // นอนหมอบ: ผ้าแผ่บนพื้น ไม่จม
      }
      #include <project_vertex>`);
  }
  function ccsAccMat(m0, pm, sp, rg) {   // rg (v351) = ชิ้นแข็ง (จี้ กระดิ่ง เหรียญ): ทั้งชิ้นขยับตามจุดแขวนจุดเดียว ไม่ถูกดัดตามขา/ขน
    let k = m0.uuid + pm.material.uuid + (rg ? "rg" : ""),
      c = sp ? null : ccsAccMats.get(k);
    if (c) return c;
    let dm = pm.material,
      hook = dm.onBeforeCompile;
    c = m0.clone();
    let own = m0.onBeforeCompile;
    c.onBeforeCompile = (sh, r) => {
      own && own.call(m0, sh, r);
      let fs = sh.fragmentShader;
      hook.call(dm, sh, r);
      if (m0.userData.bib350?.done) sh.vertexShader = ccsBibVert350(sh.vertexShader, m0.userData.bib350);
      if (rg && sh.vertexShader.includes("#include <begin_vertex>")) sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 aAnc;").replace("#include <begin_vertex>", "vec3 transformed = vec3(position);\nvec3 ccsWp = aAnc;\n#define position ccsWp\n");
      sh.fragmentShader = fs;   // สี/ลายของเครื่องประดับเดิม · ใช้เฉพาะการดัดรูปทรงของตัวน้อง
      if (sp) {   // v328: ใบพัดหมุน/ปีกกระพือ ก่อนดัดตามหัว
        Object.assign(sh.uniforms, { uSpP: { value: sp.p }, uSpK: { value: sp.a }, uSpW: { value: sp.w }, uSpA: { value: sp.amp }, uSpF: { value: sp.f }, uSpT: ccsWL.uT });
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 uSpP, uSpK; uniform float uSpW, uSpA, uSpF, uSpT;").replace("#include <begin_vertex>", "#include <begin_vertex>\n" + CCS_SPIN_GLSL);
      }
    };
    c.customProgramCacheKey = () => "ccsAcc" + (rg ? "rg" : "") + (sp ? "sp" : "") + (dm.customProgramCacheKey?.() ?? "") + (m0.customProgramCacheKey?.() ?? "") + (own ? "o" : "") + (m0.userData.bib350?.c ? "bib350" : "");
    sp || ccsAccMats.set(k, c);
    return c;
  }
  function ccsSkinAcc(i, slot, nm = "ccsAccHold") {   // v328: แยกกลุ่มตามช่อง (คอ / หัว) — หมวกขยับหันตามหัวด้วยการดัดรูปทรงเดียวกับตัวน้อง
    let pm = slot?.parent;
    if (!i.chowF || !pm?.material?.onBeforeCompile || !slot.userData.q0) return;
    let hold = pm.getObjectByName(nm);
    hold || ((hold = new J()), (hold.name = nm), pm.add(hold));
    hold.children.forEach((m) => m.geometry?.dispose());   // v350: คืนหน่วยความจำของชิ้นเก่าตอนเปลี่ยนชุด
    hold.clear();
    if (!slot.children.length) return;
    let Ms = new Oe().compose(slot.userData.b0, slot.userData.q0, new H(1, 1, 1)),
      list = [];
    for (let g of [...slot.children]) {
      slot.remove(g);
      g.updateMatrixWorld(!0);
      g.traverse((o) => o.isMesh && list.push(o));
    }
    let bibC = null, bibH = null;
    const small = [];   // v351: ชิ้นเล็กที่ซ้อนกัน (กระดิ่ง+ลูกตุ้ม) ใช้จุดยึดเดียวกัน
    if (nm === "ccsAccHold") {
      for (const o of list) { if (!o.geometry) continue; o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const S = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (S.radius < 0.09) small.push({ o, c: S.center, r: S.radius, a: null }); }
      small.sort((a, b) => b.r - a.r);
      for (const q of small) { const m = small.find((p) => p.a && p.c.distanceTo(q.c) < p.r + q.r * 0.6); q.a = m ? m.a : q.c.clone(); }
    }
    for (let o of list) {
      if (!o.material?.isMeshStandardMaterial) continue;
      let g = o.geometry.clone();
      for (let nmA of ["position", "normal"]) {   // v328: GLB บีบอัด (Int16 normalized) → Float32 ก่อนย้ายพิกัด ไม่งั้นค่าเกิน ±1 ถูกตัด หมวกหาย
        let A0 = g.attributes[nmA];
        if (!A0 || (A0.array instanceof Float32Array && !A0.normalized && !A0.isInterleavedBufferAttribute)) continue;
        let F = new Float32Array(A0.count * 3);
        for (let k = 0; k < A0.count; k++) ((F[k * 3] = A0.getX(k)), (F[k * 3 + 1] = A0.getY(k)), (F[k * 3 + 2] = A0.getZ(k)));
        g.setAttribute(nmA, new Je(F, 3));
      }
      g.applyMatrix4(new Oe().multiplyMatrices(Ms, o.matrixWorld));
      let unS = nm === "ccsAccHoldHead" && i.poseMesh?.userData?.ccsG;   // v328: หมวกวัดไว้บนหัวที่ดัดแล้ว → ถอยกลับก่อนดัด ไม่ให้พองซ้ำ
      if (unS) { let Q = ccs328Unskin(i, g.attributes.position); g.setAttribute("position", new Je(Q, 3)); g.userData.unE = Q.maxE; }
      g.computeBoundingSphere();
      let sp = null;
      if (o.userData.spin) {   // v328: แปลงจุดหมุน/แกนเป็นพิกัดตัวน้อง
        let M = new Oe().multiplyMatrices(Ms, o.matrixWorld), S = o.userData.spin;
        sp = { p: S.p.clone().applyMatrix4(M), a: S.a.clone().transformDirection(M), w: S.w, amp: S.amp, f: S.f };
        if (unS) { let pa = new Je(new Float32Array(sp.p.toArray()), 3), Q = ccs328Unskin(i, pa); sp.p.set(Q[0], Q[1], Q[2]); }
      }
      const bk = o.material.userData.bib350;   // จุดหมุนของผ้ากันเปื้อน → พิกัดตัวน้อง
      if (bk?.c && !bk.done) { const M = new Oe().multiplyMatrices(Ms, o.matrixWorld); o.material.userData.bib350 = { c: bk.c.clone().applyMatrix4(M), hinge: bk.hinge.clone().applyMatrix4(M), len: Math.abs(bk.hinge.clone().applyMatrix4(M).y - bk.low.clone().applyMatrix4(M).y), done: !0 }; }
      let rg = null;   // v351: ชิ้นแข็งขนาดเล็กไม่บิดเบี้ยว (เดิมขอบกระดิ่ง/ป้ายชื่อแหว่งตอนก้าวขา)
      if (nm === "ccsAccHold" && !sp && !bk) {
        let q = o; while (q && !q.userData.rigid) q = q.parent;
        rg = q ? (q.userData.anc ?? new H().setFromMatrixPosition(q.matrixWorld)).clone().applyMatrix4(Ms) : small.find((p) => p.o === o)?.a.clone().applyMatrix4(Ms) ?? null;
        if (rg) { const A = new Float32Array(g.attributes.position.count * 3); for (let k = 0; k < A.length; k += 3) (A[k] = rg.x), (A[k + 1] = rg.y), (A[k + 2] = rg.z); g.setAttribute("aAnc", new Je(A, 3)); }
      }
      let m = new R(g, ccsAccMat(o.material, pm, sp, !!rg));
      if (o.material.userData.bib350) { m.userData.bibPart = 1; if (o.userData.bib351) { m.userData.bib351 = o.userData.bib351; o.userData.bib351.cloth ? (bibC = [m, o.userData.bib351, new Oe().multiplyMatrices(Ms, o.matrixWorld)]) : (bibH = m); } }
      g.userData?.rgbFx && typeof ccsRgbLive != "undefined" && ccsRgbLive.add(m);   // v329: ไฟ RGB วิ่งบนชิ้นที่ดัดแล้ว
      ((m.frustumCulled = !1), (m.castShadow = !1), (m.renderOrder = o.renderOrder), hold.add(m));
    }
    if (nm === "ccsAccHold") i.bib351 = null;
    if (bibC) i.bib351 = bibSimInit351(i, hold, bibC[0], bibH, bibC[1], bibC[2]);   // v351
  }
  // v191: วัดขอบล่างของหมวกที่ใส่จริงรอบหัว 16 ทิศ (มุมจากจุดกลางหัว) → ขนใต้หมวกถูกตัดพอดีตัวหมวก ไม่โผล่ทะลุ/ซ้อนเป็นจุด ๆ
  function ccsHatSec(i) {
    let f = i.slots?.head, u = i.ud;
    if (!f || !u?.uHatSec || !i.chowF || !f.userData.q0) return;
    let sec = u.uHatSec.value;
    sec.fill(2);
    if (!f.children.length || u.uHatHole.value < 1.5) return;   // หมวกคลุมหัว (h) ใช้แบบเดิม
    let C = u.uHatC.value, H0 = i.M?.H ?? 1.15, lim = 0.56 * H0,
      Ms = new Oe().compose(f.userData.b0, f.userData.q0, new H(1, 1, 1)),
      inv = new Oe(),
      M = new Oe(),
      v = new H(),
      n = 0;
    f.updateMatrixWorld(!0);
    inv.copy(f.matrixWorld).invert();
    f.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      M.multiplyMatrices(Ms, inv).multiply(o.matrixWorld);
      let P = o.geometry.attributes.position, st = Math.max(1, Math.floor(P.count / 4000));
      for (let k = 0; k < P.count; k += st) {
        v.fromBufferAttribute(P, k).applyMatrix4(M).sub(C);
        let L = v.length();
        if (L > lim || L < 1e-4) continue;
        let a = Math.floor(((Math.atan2(v.z, v.x) + Math.PI) / (2 * Math.PI)) * 16) % 16,
          y = v.y / L;
        y < sec[a] && ((sec[a] = y), n++);
      }
    });
    if (!n) return;
    for (let k = 0; k < 16; k++) sec[k] > 1.5 && (sec[k] = Math.min(sec[(k + 15) % 16], sec[(k + 1) % 16]));
    (u.uHatCut.value.w = Math.min(u.uHatCut.value.w, 1), (u.uHatHole.value = 2));
  }
  function ccsColBand(i, hw) {   // v190: แหวกขนเป็นแถบใต้ปลอกคอ (ระนาบวงคอ)
    let f = i.slots?.neck, u = i.ud;
    if (!f || !u?.uColN || !i.chowF) return;
    let ax = new H(0, 0, 1).applyAxisAngle(new H(1, 0, 0), CCS_COLTILT).applyQuaternion(f.quaternion).normalize();
    (u.uColN.value.set(ax.x, ax.y, ax.z, hw), u.uColC.value.copy(f.position));
  }
  function qk(i, e) {
    let t = i.slots;
    if (!t) return;
    t.back?.children.forEach((c) => c.name === "ccsGarm337" && c.traverse((o) => { o.isMesh && (o.geometry?.dispose(), (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m?.dispose?.())); }));   // v337: คืนหน่วยความจำชุด 3D เดิม
    for (let r in t) t[r].clear();
    (i.ud?.uHatCut && (i.ud.uHatCut.value.set(0, 1, 0, 2), (i.ud.uHatHole.value = 2)), (i.ccsHatEar = 0));
    i.ud?.uColN && (i.ud.uColN.value.w = 0);
    i.ud?.uHbN && (i.ud.uHbN.value.w = 0);
    i.ud?.uGarm && (i.ud.uGarm.value.w = 0);   // v337
    t.neck?.userData.q0 && i.chowF && (t.neck.position.copy(t.neck.userData.b0), t.neck.quaternion.copy(t.neck.userData.q0), t.neck.updateMatrix());   // v190: วัดรอบคอในท่าตั้งต้นเสมอ
    let n = Jg(i),
      s = e.body?.startsWith("dw:") ? R0.find((r) => r.key === e.body.slice(3)) : void 0,
      o = e.feet?.startsWith("dw:") ? R0.find((r) => r.key === e.feet.slice(3)) : void 0;
    i.setWear?.({
      body: s ? { pat: s.pat ?? 1, c1: s.c1, c2: s.c2 ?? 16777215, deco: s.deco } : void 0,
      feet: o?.shoe ? void 0 : o?.c1,
      shoeStyle: o?.pat ?? 0,
    });
    {
      let r = i.pawSlots,
        a = i.paws;
      if (r && a) {
        for (let c of r) c.clear();
        i.ud?.uShoe3D && (i.ud.uShoe3D.value = o?.shoe && i.chowF ? 1 : 0);
        if (i.ud?.uShoA) {   // v328: บูตสูง → ขนขาสั้นลงถึงขอบขนบุข้อบูต ไม่ฟูทับ/ทะลุด้านหลังบูต
          let bt = o && (o.key === "kick_santa" || o.key === "kick_viking"), v4 = bt ? [0.3, 0.46, 0.4, 0.5] : [0.2, 0.34, 0.24, 0.36];
          ["uShoA", "uShoB", "uShoC", "uShoD"].forEach((k, j) => (i.ud[k].value = v4[j]));
        }
        o?.shoe &&
          a.forEach((c, l) => {
            let bt = i.chowF && ccs328Boot(o.key, c, i, l);   // v328: บูตซานต้า/ไวกิ้งแบบใหม่
            if (bt) { (bt.traverse((m) => (m.castShadow = !0)), r[l].add(bt)); return; }
            let h = Vy(o.shoe, c.side, c.w * 1.42, c.d * 1.42, o.tint, o.tm);   // v191: รองเท้าใหญ่พอครอบทั้งอุ้งเท้า (ส้นไม่โผล่)
            h && (h.position.set(c.x, c.y0 - 0.006, c.z + c.d * 0.02), (h.renderOrder = 2), r[l].add(h));
          });
      }
    }
    for (let r in e) {
      let a = e[r],
        c = _n[a];
      if (!c || !t[r]) continue;
      if (a === "fair:collar") {   // v329: ปลอกคอ RGB อยู่ในช่องปลอกคอ ดัดตามคอเหมือนปลอกคออื่น
        if (n && typeof fairCollar == "function") { let f = fairCollar(n); t.neck.add(f); ccsColBand(i, 0.034); }
        continue;
      }
      if (a.startsWith("win:")) {   // v351: ไอเท็มลับจากสนามแข่ง
        n && (t.neck.add(arWinMake(a.slice(4), { ...n, q0: t.neck.userData.q0 })), ccsColBand(i, a === "win:collar" ? 0.040 : 0.026));
        continue;
      }
      if (a.startsWith("dw:")) {
        let h = R0.find((f) => f.key === a.slice(3));
        if (h && h.slot === "neck") {
          let f = n ? Uk(h, n) : Bk(h);
          (f.traverse((d) => {
            d.castShadow = !0;
          }),
            t.neck.add(f));
          n && ccsColBand(i, 0.022);
        }
        continue;
      }
      if (n && (a === "bandana" || a === "scarf")) {
        let h = a === "bandana" ? Wk(n) : Vk(n);
        (h.traverse((f) => {
          f.castShadow = !0;
        }),
          t.neck.add(h));
        ccsColBand(i, a === "scarf" ? 0.034 : 0.02);
        continue;
      }
      if (c.slot === "eyes" && typeof ccsGlass325 == "function") {   // v325: แว่นทุกแบบแบบใหม่ วางตรงตาจริงทีละข้าง
        let g = null;
        try { g = ccsGlass325(i, a, t.eyes?.userData.b0, n?.glassZ); } catch (er) { console.error("[ccs glass325]", er); }
        if (g) {
          t[r].add(g);
          continue;
        }
      }
      if (c.slot === "head" && typeof ccsHat327 == "function" && typeof CCS_HAT327 != "undefined" && CCS_HAT327[a.replace(/^cc:/, "")]) {   // v327/v328: หมวกที่ทำใหม่ละเอียดตามภาพต้นแบบ (รวมหมวกพื้นฐาน)
        let hz = null;
        try { hz = ccsHat327(i, a.replace(/^cc:/, ""), n); } catch (er) { console.error("[ccs hat327]", er); }
        if (hz) {
          t[r].add(hz);
          continue;
        }
      }
      let fit = i.chowF && a.startsWith("cc:") && (c.slot === "head" || c.slot === "eyes") ? ccsWearFit(i, a.slice(3), c.slot) : null;
      fit && a === "cc:Hat_20" && typeof ccs328Propeller == "function" && ccsSafe(ccs328Propeller, fit);   // v328: ใบพัดหมุนจริง
      if (fit) {
        (fit.traverse((h) => {
          h.castShadow = !0;
        }),
          t[r].add(fit));
        continue;
      }
      if ((a === "sunglasses" || a === "heartglasses") && i.chowF && i.faceI?.e && t.eyes?.userData.b0) {   // v205: แว่นวางตรงตาจริงทีละข้าง โค้งตามหน้า
        let g = ccsGlassChow(i, a, t.eyes.userData.b0, n?.glassZ);
        if (g) {
          t[r].add(g);
          continue;
        }
      }
      let l = a.startsWith("cc:")
        ? r0(a.slice(3), Ok(a.slice(3)), ub(a.slice(3)) === "head" ? "bottom" : "center")
        : Ns(a);
      if ((l.scale.multiplyScalar(c.s ?? 1), c.pos && l.position.set(...c.pos), c.rot && l.rotation.set(...c.rot), n)) {
        if (c.slot === "eyes") l.position.z += n.glassZ + (a.startsWith("cc:") ? 0.02 : 0);
        else if (c.slot === "head") {
          l.position.y += n.hatY;
          let cf = i.chowF && { crown: [0, 0.09, 0, 1.1], straw: [0, 0.075, 0, 1.12], beanie: [0, 0.03, 0, 1.04], party: [0, 0.02, 0, 1], ribbon: [-0.03, 0.15, -0.04, 1] }[a];   // v191: หมวกพื้นฐานบนหัวฟูเชาเชา (เดิมจมขน)
          cf && (l.position.add(new H(cf[0], cf[1], cf[2])), l.scale.multiplyScalar(cf[3]));
        }
        else if (c.slot === "face") l.position.z += n.faceZ;
        else if (a === "bowtie" && ccs328Bowtie(n)) {   // v328: สายคาดคอดำ หัวเข็มขัดทอง โบว์ซาติน
          l = ccs328Bowtie(n);
          i.chowF && ccsColBand(i, 0.014);
        }
        else if (a === "bowtie") {
          let h = n.ring[36];
          (l.position.set(h.x, h.y - 0.02, 0.03), l.rotation.set(0.69, 0, 0));
        }
      }
      (l.traverse((h) => {
        h.castShadow = !0;
      }),
        t[r].add(l));
    }
    let garm = s && typeof ccsGarm337Dress == "function" && ccsSafe(ccsGarm337Dress, i, { s, e, t, n });   // v337: ชุด 3D ที่ขยับตามตัว (ซานต้า กัปตัน ขนเป็ด ไลฟ์การ์ด ร็อกเกอร์ กะลาสี เกมเมอร์)
    if (!garm && s?.key.startsWith("folk_") && n) {
      let a = {
        folk_santa: ["Costume_10_02", 0.62, -0.22, -0.2, 0.12, 0.06],
        folk_jester: ["Costume_8_02", 0.64, -0.17, -0.1, 0, 0.05],
        folk_viking: ["Costume_9_02", 0.62, -0.2, -0.4, 0, 0],
        folk_pirate: ["Costume_14_02", 0.7, -0.19, -0.13, 0, 0.06],
      }[s.key];
      let fh = a && !e.head && t.head && i.chowF ? ccsWearFit(i, a[0], "head") : null;   // v191: หมวกชุดแฟนซีพอดีหัวฟูเหมือนหมวกอื่น (ไม่จมขน)
      if (fh) (fh.traverse((h) => (h.castShadow = !0)), t.head.add(fh));
      else if (a && !e.head && t.head) {
        let h = r0(a[0], a[1], "bottom");
        ((h.position.y += n.hatY + a[2]),
          (h.position.z += a[5]),
          (h.rotation.x = a[3]),
          (h.rotation.z = a[4]),
          t.head.add(h));
      }
      let c = i.backY,
        l = i.M;
      if (c && t.back) {
        if (s.key === "folk_bee" && typeof ccsBeeWings337 == "function" && ccsSafe(ccsBeeWings337, i, t)) {}   // v337: ปีกข้างตัวกระพือขึ้นลง
        else if (s.key === "folk_bee") {
          let h = r0("Costume_2_04", 0.85, "center"),
            f = l.zMid + 0.1;
          (h.position.set(0, c(f) + 0.1, f), (h.rotation.y = Math.PI), t.back.add(h));
          typeof ccs328BeeWings == "function" && ccsSafe(ccs328BeeWings, h);   // v328: ปีกผึ้งกระพือ
        }
        // v327: หนามหลังไดโนแบบใหม่อยู่ใน ccsOutfit327 (57d)
      }
      // v327: โบว์ชมพูใต้คางชุดไดโนถูกเอาออก (ชุดไดโนใช้ฮู้ดหัวไดโนแทน)
    }
    !garm && s && typeof ccsOutfit323 == "function" && ccsSafe(ccsOutfit323, i, { s, e, t, n, o });   // v323: ของประกอบชุดใหม่ 5 ชุด
    !garm && s && typeof ccsOutfit327 == "function" && ccsSafe(ccsOutfit327, i, { s, e, t, n, o });
    !garm && s && typeof ccsOutfit331 == "function" && ccsSafe(ccsOutfit331, i, { s, e, t, n, o });   // v331: แถบไฟชุดเกมเมอร์   // v327: ฮู้ด ขนเฟอร์ ปกระบาย ชุดไดโน
    for (let r in t)
      t[r].traverse((a) => {
        a.isMesh && (a.renderOrder = 2);
      });    ccsHatSec(i);   // v191
    s && typeof ccsOutfit323Late == "function" && ccsSafe(ccsOutfit323Late, i, { s, e, t, n });   // v323: หมวกแก้วนักบินอวกาศ (ไม่ตัดขนหัว)
    i.ud?.uGlass && (i.ud.uGlass.value = t.eyes?.children.length ? 1 : 0);   // v205: ใส่แว่น → ขนรอบตาสั้นลง เลนส์ไม่จมขน เห็นแว่นเต็มทั้งสองข้างทุกท่า
    typeof ccsPackVis == "function" && ccsPackVis(i);   // v194: เป้บนหลัง
    typeof ccsWearLife == "function" && ccsSafe(ccsWearLife, i);   // v325: รอยยับ/ผ้าพลิ้ว/ผิวโลหะของของสวมใส่ทุกชิ้น
    ccsSkinAcc(i, t.neck);   // v190
    ccsSkinAcc(i, t.head, "ccsAccHoldHead");   // v328: หมวกทุกใบติดไปกับหัว (หัน ก้ม เงย ตามหัวจริง ไม่ทะลุ ไม่จม)
  }
  function x1() {
    typeof ccsFairMigrate == "function" && z && ccsFairMigrate();
    Le[0] && qk(Le[0].rig, Ar());
  }
  var uo = !1,
    Kh = "head",
    jk = [
      ["head", "🎩 หมวก"],
      ["eyes", "👓 แว่น"],
      ["face", "🥸 หน้า"],
      ["neck", "🦮 ปลอกคอ/ผ้ากันเปื้อน"],
      ["body", "👕 เสื้อ"],
      ["feet", "👟 รองเท้า"],
      ["fair", "🎟 ของรางวัลงานวัด"],   // v325: ย้ายมาจากเมนู ☰ แยก
    ];
  // v328: ตู้เสื้อผ้าใช้รูปเดียวกับแคตตาล็อก (รูปของไอเท็ม หรือรูปตามชื่อ) ไม่เป็นอีโมจิ
  function ccsWearPic(k) {
    let t = _n[k];
    if (!t) return null;
    if (t.img) return `ui/${t.img}.webp`;
    ccsNamePics.map || (ccsNamePics.map = Object.fromEntries(Object.entries(CCS_NAME_PIC).map(([kk, v]) => [ccsNameKey(kk), v])));
    let n = ccsNamePics.map[ccsNameKey(t.name)];
    return n ? ccsUiPic(n) : null;
  }
  function _0() {
    if (typeof ccsW329Open == "function") return ccsW329Open();   // v329: ตู้เสื้อผ้าแบบใหม่
    (x1(), (uo = !0), js.classList.add("dress"));
    let i = (WA ? Object.keys(_n) : z.hats ?? []).filter((s) => _n[s] && _n[s].slot === Kh),   // v328: แอดมินเห็นของสวมใส่ครบทุกชิ้นไว้ทดสอบ (ไม่บันทึกลงเซฟ)
      e = Ar()[Kh],
      t = [
        `<button class="wt${e ? "" : " on"}" data-wnone><span>🚫</span><small>ไม่ใส่</small></button>`,
        ...i.map(
          (s) =>
            `<button class="wt${e === s ? " on" : ""}" data-wear="${s}"><span>${ccsWearPic(s) ? `<img class="fwi" src="${ccsWearPic(s)}" alt="${_n[s].icon}">` : _n[s].icon}</span><small>${_n[s].name}</small>${A0(s) ? `<em class="wst">${A0(s)}</em>` : ""}</button>`,
        ),
      ].join(""),
      n = Math.round(z.clean ?? 100);
    (Gi(
      "ตู้เสื้อผ้าน้องเชา 👗",
      `<div class="tabs wtabs">${jk.map(([s, o]) => `<button data-wtab="${s}" class="${s === Kh ? "on" : ""}">${o}</button>`).join("")}</div>
    ${Kh === "fair" ? fairWardHtml() : `<div class="wgrid">${t}</div>
    ${i.length ? "" : '<p class="note">ยังไม่มีของช่องนี้ \xB7 ซื้อได้ที่แคตตาล็อกในร้านอาบน้ำตัดขน</p>'}`}
    <p class="note">🎽 พลังจากชุดที่ใส่: ${
      Object.entries(cb())
        .filter(([, s]) => s)
        .map(([s, o]) => `${rl[s].ic}${rl[s].n} +${o}`)
        .join(" \xB7 ") || "ยังไม่มี"
    }</p>
    <p class="note">🫧 ความสะอาด ${n}%${n < 60 ? " \xB7 ตัวเริ่มเหม็นแล้ว ไปอาบน้ำที่ร้านอาบน้ำตัดขนนะ" : ""}</p>${ccsSetHtml()}`,
    ),
      document.querySelectorAll("[data-wtab]").forEach((s) =>
        s.addEventListener("click", () => {
          ((Kh = s.dataset.wtab), ke("pop"), _0());
        }),
      ),
      document.querySelector("[data-wnone]")?.addEventListener("click", () => {
        (delete Ar()[Kh], x1(), _t(z), ke("pop"), _0());
      }),
      document.querySelectorAll("[data-wear]").forEach((s) =>
        s.addEventListener("click", () => {
          (vd(s.dataset.wear, !0), ke("heart"), _0());
        }),
      ),
      Kh === "fair" && fairWardBind(() => _0()));
  }
  var wT = [],
    vT = [];
  // v287: ร้านสัตว์เลี้ยง — เคาน์เตอร์คนขายย้ายไปมุมหน้าต่าง (ที่เดิมของโซฟา) หันหน้าออกไปทางประตู
  //   โซฟา + โต๊ะกลม + ต้นไม้ ย้ายไปแทนที่มุมเคาน์เตอร์เดิม (ข้างคอก ฝั่งผนังใน)
  function ccsPetShopRelayout(shop) {
    const O = shop.origin, cg = shop.counter;
    if (!cg || shop.relaid) return;
    shop.relaid = 1;
    const old = { x: cg.position.x, z: cg.position.z }, nx = -5.55, nz = 4.15;
    cg.position.set(nx, 0, nz);
    cg.rotation.y = Math.PI / 2;
    cg.scale.x = 0.72;
    // v288: โซฟา/โต๊ะ/ต้นไม้มุมเดิม เอาออก (เกะกะ ไม่จำเป็นแล้ว)
    const gone = [];
    for (const c of shop.group.children) {
      if (c === cg || c.name) continue;
      const dx = c.position.x, dz = c.position.z;
      if (dz > 3.4 && dz < 4.6 && dx < -2.8 && dx > -6.2) gone.push(c);
    }
    gone.forEach((c) => shop.group.remove(c));
    // ทางชน: เอาของเคาน์เตอร์เดิม + โซฟาเดิมออก แล้วใส่ตำแหน่งใหม่
    for (let i = shop.solids.length - 1; i >= 0; i--) {
      const q = shop.solids[i], lx = q.x - O.x, lz = q.z - O.z;
      ((Math.abs(lx - old.x) < 0.3 && Math.abs(lz - old.z) < 0.3) || (lz > 3.2 && lz < 4.8 && lx < -2.8 && lx > -6.3)) && shop.solids.splice(i, 1);
    }
    shop.solids.push({ x: O.x + nx, z: O.z + nz, hw: 0.55, hd: 1.4 });
    shop.keeperSpot.set(O.x + nx - 0.9, 0, O.z + nz);
    shop.keeperYaw = Math.PI / 2;
  }
  function $k(shop) {
    const railMaterial=new X({color:0x92603d,roughness:.5});
    const postMaterial=new X({color:0xc98f57,roughness:.5});
    // v287: ขยายคอกไปทางชั้นของเล่น (เดิมลึก 4 → 6.4) · ย้ายเคาน์เตอร์คนขายไปมุมหน้าต่าง หันออกตามทางเดิน
    const width=10.8, depth=6.4, centerZ=-.5, halfW=width/2, halfD=depth/2;
    ccsPetShopRelayout(shop);
    const enclosure=new J();
    enclosure.name="petshop-dog-enclosure";
    enclosure.position.z=centerZ;
    shop.group.add(enclosure);
    const mat=new R(new Te(width,depth),new X({color:0xb5ce75,roughness:.9}));
    mat.rotation.x=-Math.PI/2;mat.position.y=.015;
    enclosure.add(mat);
    const railGeometry=new Dc(width,.065,.065,1,.025);
    const postGeometry=new re(.056,.076,.55,12);
    const post=(x,z)=>{
      const mesh=new R(postGeometry,postMaterial);
      mesh.position.set(x,.27,z);enclosure.add(mesh);
    };
    for(const side of [-1,1]){
      const longRail=new R(railGeometry,railMaterial);
      longRail.position.set(0,.45,side*halfD);enclosure.add(longRail);
      const endRail=new R(new Dc(depth,.065,.065,1,.025),railMaterial);
      endRail.position.set(side*halfW,.45,0);endRail.rotation.y=Math.PI/2;
      enclosure.add(endRail);
      for(let i=0;i<=30;i++)post(-halfW+i*width/30,side*halfD);
      for(let j=1;j<18;j++)post(side*halfW,-halfD+j*depth/18);
    }
    const fixtures=[];
    const fz=-halfD+.71;
    for(const [index,x] of [-3.6,-.76,3.55].entries()){
      ccsPenFurniture(enclosure,x,fz,index);
      fixtures.push({x:shop.origin.x+x,z:shop.origin.z+centerZ+fz,r:index===2?.63:.40,
        act:["eat","drink","potty"][index],cool:1+index*4});
      vT.push(new H(shop.origin.x+x,0,shop.origin.z+centerZ+halfD+.45));
    }
    // v321: เอาสะพานแผ่นไม้กลางคอกออก (เกะกะ) · ลูกบอล 3 ลูกกลิ้งได้จริง น้องในคอกวิ่งไล่ดันบอล
    const balls=[];
    for(const [x,z,c] of [[-2.81,1.33,0xe99962],[2.9,.77,0x65b5ac],[.73,-.3,0xfbcd47]]){
      const ball=new R(new we(.157,24,16),new X({map:ccsPenBallTex(c),roughness:.42}));
      ball.position.set(x,.172,z);ball.rotation.set(Math.random()*3,Math.random()*3,0);ball.castShadow=true;
      enclosure.add(ball);
      balls.push({m:ball,pos:new H(shop.origin.x+x,0,shop.origin.z+centerZ+z),vel:new H(),r:.157});
    }
    const pen={x:shop.origin.x,z:shop.origin.z+centerZ,hw:halfW-.4,hd:halfD-.4,fixtures,balls,bhw:halfW-.1,bhd:halfD-.1};
    shop.solids.push({x:pen.x,z:pen.z,hw:halfW+.1,hd:halfD+.1});
    // v287: เอาชิวาวา 2 ตัว + ฟาโรห์ฮาวด์ออก → ลูกเชาเด็กเล็ก 3 สี · เพิ่มเชาผู้ใหญ่สีดำ + ครีม (ตัวเท่าน้อง)
    const breeds=["chow_cream","labrador","pup:orange","bulldog","chow_black","poodle",
      "sharpei","pup:cream","chow_red","bulldogpup","pup:black","adult:black","adult:cream","adult:orange"];
    for(const [index,breed] of breeds.entries()){
      try{
        const chow=breed.includes(":");
        const entry=chow?null:T1.find(dog=>dog.key===breed);
        if(!chow&&(!entry||entry.need&&!entry.need()))continue;
        const rig=chow?ui(breed.split(":")[1],breed.startsWith("adult")?.8:.42):entry.make();
        if(!rig)continue;
        rig.root.updateMatrixWorld(true);
        const height=new mt().setFromObject(rig.root,true).getSize(new H()).y||.6;
        const size=chow?height:breed==="bulldog"||breed==="bulldogpup"?.52:.6;
        chow||rig.root.scale.multiplyScalar(size/height);
        const pos=new H(pen.x+(index%5-2)*2.0,0,pen.z+Math.floor(index/5)*1.5-1.2);
        rig.root.position.copy(pos);rig.yaw=Math.random()*Math.PI*2;
        ccsLifeOn(rig);K.add(rig.root);
        wT.push({rig,pos,pen,st:0,tt:Math.random()*2,tgt:pos.clone(),sp:0,hop:0,r:.32*size/.6+.12,base:pos});
      }catch(error){console.warn("pen dog",breed,error);}
    }
  }
  function ccsPenTick(i) {
    let e = Le[0]?.pos, penBalls = null;
    let activePen=null;
    for (let t of wT) {
      if (!t.pen) continue;
      let n = t.pen,
        s = t.rig;
      if(activePen!==n){
        activePen=n;
        for(const f of n.fixtures)f.cool-=i;
      }
      if(!t.station && !t.st && t.tt<=i){
        const f=n.fixtures.find(f=>f.cool<=0&&!f.busy);
        if(f){
          f.busy=true;t.station=f;t.ball=null;t.hop=0;
          t.tgt.set(f.x,0,f.z+(f.act==="potty"?.16:.27+t.r*.88));
          t.st=1;t.want=1.04;t.tt=14;
        }
      }
      t.tt-=i;
      if(t.station){
        const f=t.station,dx=t.tgt.x-t.pos.x,dz=t.tgt.z-t.pos.z,dist=Math.hypot(dx,dz);
        if(t.tt<=0){
          f.busy=false;f.cool=t.st?1:f.act==="potty"?32:7+Math.random()*5;
          t.station=null;s.penAction=null;t.tt=3;t.st=1;t.want=.96;
          t.tgt.set(f.x,0,n.z+.4);t.yawT=0;
        }else if(dist<.10||!t.st){
          if(t.st)t.tt=f.act==="potty"?3.1:4.8;
          t.st=0;t.sp=0;t.yawT=f.act==="potty"?0:Math.PI;
          s.penAction=f.act;
        }else{
          t.yawT=Math.atan2(dx,dz);t.sp=Math.min(t.want,dist*4);
        }
      }else if (t.st === 0) {
        // ยืนดู/ดมพื้น แล้วสุ่มเป้าหมายใหม่ในคอก
        if (((t.sp += (0 - t.sp) * Math.min(1, i * 6)), t.tt <= 0) && n.balls && Math.random() < 0.35) {
          // v321: บางทีวิ่งไล่ลูกบอล
          t.ball = n.balls[(Math.random() * n.balls.length) | 0];
          t.tgt.set(t.ball.pos.x, 0, t.ball.pos.z);
          ((t.st = 1), (t.tt = 3 + Math.random() * 3), (t.want = 0.9 + Math.random() * 0.8));
        } else if (t.tt <= 0) {
          t.ball = null;
          let o = 0;
          do (t.tgt.set(n.x + (Math.random() * 2 - 1) * n.hw, 0, n.z + (Math.random() * 2 - 1) * n.hd), o++);
          while (o < 6 && (n.fixtures.some(f=>Math.hypot(f.x-t.tgt.x,f.z-t.tgt.z)<f.r+t.r) ||
            wT.some((r) => r !== t && r.pen === n && r.pos.distanceTo(t.tgt) < 0.6)));
          ((t.st = 1), (t.tt = 6), (t.want = 0.45 + Math.random() * 0.6), Math.random() < 0.15 && (t.want = 1.6));
        }
      } else {
        t.ball && t.tgt.set(t.ball.pos.x, 0, t.ball.pos.z);
        let o = t.tgt.x - t.pos.x,
          r = t.tgt.z - t.pos.z,
          a = Math.hypot(o, r);
        ((t.sp += ((a > 0.25 || t.ball ? t.want : 0) - t.sp) * Math.min(1, i * 4)), (t.yawT = Math.atan2(o, r)));
        if (a < 0.2 || t.tt <= 0) ((t.st = 0), (t.ball = null), (t.tt = 1.2 + Math.random() * 4), Math.random() < 0.25 && (t.hop = 0.6));
      }
      // เดินหลบตัวอื่นในคอก + อยู่ในรั้ว
      let o = t.st === 1 ? Math.sin(t.yawT ?? 0) * t.sp * i : 0,
        r = t.st === 1 ? Math.cos(t.yawT ?? 0) * t.sp * i : 0;
      for (let a of wT)
        if (a !== t && a.pen === n) {
          let c = t.pos.x - a.pos.x,
            l = t.pos.z - a.pos.z,
            h = Math.hypot(c, l),
            f = t.r + a.r;
          h < f && h > 1e-3 && ((o += (c / h) * (f - h) * 0.5), (r += (l / h) * (f - h) * 0.5));
        }
      for(const fixture of n.fixtures){
        if(t.station===fixture)continue;
        const dx=t.pos.x-fixture.x,dz=t.pos.z-fixture.z;
        const distance=Math.hypot(dx,dz), clearance=t.r+fixture.r;
        if(distance>1e-3&&distance<clearance){
          const push=(clearance-distance)*Math.min(1,i*9)/distance;
          o+=dx*push;r+=dz*push;
        }
      }
      if(s.penAction){o=(t.tgt.x-t.pos.x)*Math.min(1,i*7);r=(t.tgt.z-t.pos.z)*Math.min(1,i*7)}
      ((t.pos.x = Math.max(n.x - n.hw, Math.min(n.x + n.hw, t.pos.x + o))), (t.pos.z = Math.max(n.z - n.hd, Math.min(n.z + n.hd, t.pos.z + r))));
      // กระโดดดีใจเบา ๆ ตอนหยุด
      let c = 0;
      t.hop > 0 && ((t.hop -= i), (c = Math.max(0, Math.sin((0.6 - t.hop) * Math.PI * 3.3)) * 0.12));
      s.root.position.set(t.pos.x, c+(s.penAction==="potty"?.148:.016), t.pos.z);
      // ยืนเฉย ๆ หันมองน้องเชาที่มาดูคอก
      let a = t.st === 1 || s.penAction ? (t.yawT ?? null) : e && e.distanceTo(t.pos) < 3.5 ? Math.atan2(e.x - t.pos.x, e.z - t.pos.z) : null;
      penBalls = n.balls ? n : penBalls;
      (Number.isFinite(s.yaw) || (s.yaw = 0), s.penAction?Io(s,s.penAction):hT(s, i, t.st === 1 || t.sp > 0.15, !1, !1), Qi(s, i, t.sp * 2.2, a)); // v203: ลูกหมาในร้านทำท่าทาง/อารมณ์ได้ครบเหมือนตัวใหญ่ · v113: กันมุม NaN (เดิมทำให้น้องหมาในคอกหายทั้งคอก)
    }
    penBalls && ccsPenBalls(penBalls, Math.min(i, 0.05));
  }
  // v321: ลูกบอลในคอกร้านสัตว์เลี้ยง กลิ้งจริง (แรงเสียดทาน · เด้งรั้ว/ที่นอน/ชาม · ชนกันเอง · น้องดันแล้วกลิ้งตาม)
  function ccsPenBallTex(hex) {
    ccsPenBallTex.m ??= {};
    return (ccsPenBallTex.m[hex] ??= ccsTexC(256, 128, (g, w, h) => {
      const c = "#" + hex.toString(16).padStart(6, "0");
      g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 6; k++) if (k % 2 === 0) ((g.fillStyle = c), g.fillRect((k * w) / 6, 0, w / 6 + 1, h));
      g.fillStyle = "rgba(0,0,0,.12)"; for (let k = 1; k < 6; k += 2) g.fillRect((k * w) / 6, 0, 3, h);
      g.fillStyle = "#fffaf0"; g.fillRect(0, 0, w, h * 0.12); g.fillRect(0, h * 0.88, w, h * 0.12);
      g.fillStyle = c; g.fillRect(0, 0, w, h * 0.05); g.fillRect(0, h * 0.95, w, h * 0.05);
    }));
  }
  function ccsPenBalls(pen, dt) {
    const B = pen.balls, ox = pen.x, oz = pen.z;
    // v322: บอลหยุดนิ่งและไม่มีน้องในคอก → ไม่ต้องคำนวณฟิสิกส์เฟรมนี้
    if (!B.some((b) => b.vel.x || b.vel.z) && !wT.some((t) => t.pen === pen)) return;
    for (const b of B) {
      // น้องในคอกชน → ดันบอลออกไปตามทิศที่วิ่งมา
      for (const t of wT) {
        if (t.pen !== pen) continue;
        let dx = b.pos.x - t.pos.x, dz = b.pos.z - t.pos.z, d = Math.hypot(dx, dz), min = t.r * 0.8 + b.r;
        if (d < min && d > 1e-4) {
          (dx /= d), (dz /= d);
          (b.pos.x += dx * (min - d)), (b.pos.z += dz * (min - d));
          const run = t.st === 1 ? t.sp : 0,
            dv = Math.sin(t.yawT ?? 0) * run * dx + Math.cos(t.yawT ?? 0) * run * dz,
            kick = Math.max(0.35, dv * 1.7 + 0.25),
            vn = b.vel.x * dx + b.vel.z * dz;
          vn < kick && ((b.vel.x += dx * (kick - vn)), (b.vel.z += dz * (kick - vn)));
        }
      }
    }
    // บอลชนบอล (มวลเท่ากัน แลกความเร็วตามแนวชน)
    for (let i = 0; i < B.length; i++)
      for (let k = i + 1; k < B.length; k++) {
        const a = B[i], c = B[k];
        let dx = c.pos.x - a.pos.x, dz = c.pos.z - a.pos.z, d = Math.hypot(dx, dz), min = a.r + c.r;
        if (d < min && d > 1e-4) {
          (dx /= d), (dz /= d);
          const push = (min - d) / 2;
          (a.pos.x -= dx * push), (a.pos.z -= dz * push), (c.pos.x += dx * push), (c.pos.z += dz * push);
          const rel = (c.vel.x - a.vel.x) * dx + (c.vel.z - a.vel.z) * dz;
          if (rel < 0) {
            const j = rel * 0.92;
            (a.vel.x += dx * j), (a.vel.z += dz * j), (c.vel.x -= dx * j), (c.vel.z -= dz * j);
          }
        }
      }
    for (const b of B) {
      const sp0 = Math.hypot(b.vel.x, b.vel.z);
      if (sp0 > 3) b.vel.multiplyScalar(3 / sp0);
      // แรงเสียดทานกลิ้งบนหญ้าเทียม: ช้าลงนุ่ม ๆ แล้วหยุด
      const f = Math.exp(-1.15 * dt);
      (b.vel.x *= f), (b.vel.z *= f);
      Math.hypot(b.vel.x, b.vel.z) < 0.03 && b.vel.set(0, 0, 0);
      (b.pos.x += b.vel.x * dt), (b.pos.z += b.vel.z * dt);
      // ที่นอน/ชาม
      for (const fx of pen.fixtures) {
        let dx = b.pos.x - fx.x, dz = b.pos.z - fx.z, d = Math.hypot(dx, dz), min = fx.r + b.r;
        if (d < min && d > 1e-4) {
          (dx /= d), (dz /= d);
          (b.pos.x += dx * (min - d)), (b.pos.z += dz * (min - d));
          const vn = b.vel.x * dx + b.vel.z * dz;
          vn < 0 && ((b.vel.x -= dx * vn * 1.6), (b.vel.z -= dz * vn * 1.6));
        }
      }
      // รั้วคอก: เด้งกลับ เสียพลังงานนิดหน่อย
      const lx = pen.bhw - b.r, lz = pen.bhd - b.r;
      b.pos.x < ox - lx && ((b.pos.x = ox - lx), (b.vel.x = Math.abs(b.vel.x) * 0.62));
      b.pos.x > ox + lx && ((b.pos.x = ox + lx), (b.vel.x = -Math.abs(b.vel.x) * 0.62));
      b.pos.z < oz - lz && ((b.pos.z = oz - lz), (b.vel.z = Math.abs(b.vel.z) * 0.62));
      b.pos.z > oz + lz && ((b.pos.z = oz + lz), (b.vel.z = -Math.abs(b.vel.z) * 0.62));
      // หมุนตามระยะที่กลิ้งจริง (มุม = ระยะ / รัศมี)
      const sp = Math.hypot(b.vel.x, b.vel.z);
      if (sp > 1e-3) {
        (ccsPenBalls.ax ??= new H()).set(b.vel.z / sp, 0, -b.vel.x / sp);
        b.m.rotateOnWorldAxis(ccsPenBalls.ax, (sp * dt) / b.r);
      }
      b.m.position.set(b.pos.x - ox, 0.172, b.pos.z - oz);
    }
  }
  var Q3 = {};
  function RT(i) {
    if (i === "breast") return id("food_breast");
    if (i === "roast") return id("food_roast");   // v203: ไก่ย่างต้นตำรับ (ไก่ทั้งตัวในตู้ย่าง)
    if (i === "liver") return id("food_skewer");
    if (i === "sashimi") return id("sashimi");
    if (i === "wing" || i === "thigh" || i === "rice" || i === "drum") return id("food_" + i);
    if (Q3[i]) return Q3[i];
    let e = document.createElement("canvas");
    e.width = e.height = 96;
    let t = e.getContext("2d");
    ((t.lineJoin = "round"), (t.lineCap = "round"));
    let n = "#5a2e10",
      s = (h) => {
        ((t.strokeStyle = "rgba(70,30,10,.55)"), (t.lineWidth = 3));
        for (let [f, d, u, p] of h) (t.beginPath(), t.moveTo(f, d), t.lineTo(u, p), t.stroke());
      },
      o = (h, f) => {
        let d = t.createLinearGradient(0, 15, 0, 85);
        return (
          d.addColorStop(0, "#f2a24a"),
          d.addColorStop(0.5, `hsl(${h},70%,42%)`),
          d.addColorStop(1, `hsl(${f},65%,30%)`),
          d
        );
      },
      r = (h, f, d, u) => {
        ((t.strokeStyle = "#f6efe2"),
          (t.lineWidth = 9),
          t.beginPath(),
          t.moveTo(h, f),
          t.lineTo(d, u),
          t.stroke(),
          (t.fillStyle = "#f6efe2"));
        let p = d - h,
          m = u - f,
          E = Math.hypot(p, m),
          g = (-m / E) * 6,
          y = (p / E) * 6;
        for (let x of [1, -1])
          (t.beginPath(),
            t.arc(d + g * x, u + y * x, 7, 0, Math.PI * 2),
            t.fill(),
            (t.strokeStyle = "#cfc3ad"),
            (t.lineWidth = 2),
            t.stroke());
      },
      a = () => {
        ((t.strokeStyle = n), (t.lineWidth = 3), t.stroke());
      },
      c = (h, f, d, u, p) => {
        (t.save(), h());
        let m = t.createRadialGradient(f - u * 0.35, d - u * 0.4, u * 0.1, f, d, u * 1.15);
        (m.addColorStop(0, "#f7c46a"),
          m.addColorStop(0.45, "#d98a32"),
          m.addColorStop(0.85, "#9a4e18"),
          m.addColorStop(1, "#6e3410"),
          (t.fillStyle = m),
          t.fill(),
          t.clip());
        for (let g = 0; g < 140; g++) {
          let y = f + (Math.random() - 0.5) * u * 2.4,
            x = d + (Math.random() - 0.5) * u * 2.4;
          ((t.fillStyle = Math.random() < 0.5 ? "rgba(120,55,15,.35)" : "rgba(255,215,140,.35)"),
            t.beginPath(),
            t.arc(y, x, 0.8 + Math.random() * 1.6, 0, Math.PI * 2),
            t.fill());
        }
        ((t.strokeStyle = "rgba(60,25,8,.6)"), (t.lineWidth = 3.5));
        for (let [g, y, x, b] of p) (t.beginPath(), t.moveTo(g, y), t.lineTo(x, b), t.stroke());
        let E = t.createRadialGradient(f - u * 0.45, d - u * 0.5, 0, f - u * 0.45, d - u * 0.5, u * 0.55);
        (E.addColorStop(0, "rgba(255,250,230,.75)"),
          E.addColorStop(1, "rgba(255,250,230,0)"),
          (t.fillStyle = E),
          t.fillRect(0, 0, 96, 96),
          t.restore(),
          h(),
          (t.strokeStyle = "#5a2a0c"),
          (t.lineWidth = 2.5),
          t.stroke());
      },
      l = (h, f, d, u) => {
        (t.save(),
          t.translate(h, f),
          t.rotate(d),
          (t.fillStyle = "#f3ead8"),
          (t.strokeStyle = "#b9a98c"),
          (t.lineWidth = 2),
          t.beginPath(),
          t.roundRect(0, -4.5, u, 9, 4),
          t.fill(),
          t.stroke());
        for (let p of [-1, 1]) (t.beginPath(), t.arc(u, p * 5, 6, 0, Math.PI * 2), t.fill(), t.stroke());
        t.restore();
      };
    if (i === "drum")
      (l(56, 44, -0.75, 26),
        c(
          () => {
            (t.beginPath(),
              t.moveTo(60, 42),
              t.bezierCurveTo(70, 52, 62, 82, 36, 84),
              t.bezierCurveTo(12, 86, 8, 60, 24, 46),
              t.bezierCurveTo(36, 36, 50, 36, 60, 42),
              t.closePath());
          },
          38,
          64,
          26,
          [
            [22, 58, 40, 76],
            [30, 50, 50, 70],
            [44, 46, 58, 60],
          ],
        ));
    else if (i === "thigh")
      (l(70, 64, 0.5, 14),
        c(
          () => {
            (t.beginPath(),
              t.moveTo(16, 46),
              t.bezierCurveTo(14, 22, 44, 12, 64, 20),
              t.bezierCurveTo(84, 28, 84, 58, 70, 70),
              t.bezierCurveTo(56, 82, 30, 82, 20, 68),
              t.bezierCurveTo(14, 60, 14, 52, 16, 46),
              t.closePath());
          },
          48,
          46,
          34,
          [
            [24, 40, 46, 70],
            [36, 28, 60, 62],
            [52, 24, 74, 52],
          ],
        ));
    else if (i === "wing") {
      (t.save(),
        t.translate(48, 50),
        t.rotate(-0.42),
        t.translate(-48, -50),
        l(12, 50, Math.PI, 2),
        l(84, 50, 0, 2),
        c(
          () => {
            (t.beginPath(),
              t.moveTo(14, 50),
              t.bezierCurveTo(14, 34, 30, 32, 40, 38),
              t.bezierCurveTo(46, 41, 52, 41, 58, 37),
              t.bezierCurveTo(70, 30, 84, 36, 84, 50),
              t.bezierCurveTo(84, 64, 70, 70, 58, 63),
              t.bezierCurveTo(52, 59, 46, 59, 40, 62),
              t.bezierCurveTo(30, 68, 14, 66, 14, 50),
              t.closePath());
          },
          48,
          50,
          30,
          [
            [24, 40, 30, 62],
            [44, 40, 48, 60],
            [62, 38, 68, 62],
          ],
        ),
        (t.strokeStyle = "rgba(90,40,10,.45)"),
        (t.lineWidth = 1.5));
      for (let h of [46, 54])
        (t.beginPath(), t.moveTo(22, h), t.bezierCurveTo(40, h + 3, 56, h - 3, 76, h), t.stroke());
      t.restore();
    } else if (i === "liver") {
      ((t.strokeStyle = "#d7b47a"),
        (t.lineWidth = 5),
        t.beginPath(),
        t.moveTo(10, 86),
        t.lineTo(88, 12),
        t.stroke(),
        (t.strokeStyle = "#a88850"),
        (t.lineWidth = 1.5),
        t.stroke());
      for (let [h, f, d] of [
        [32, 64, 14],
        [52, 45, 15],
        [71, 27, 13],
      ]) {
        (t.save(), t.beginPath(), t.ellipse(h, f, d, d * 0.72, -0.75, 0, Math.PI * 2));
        let u = t.createRadialGradient(h - 5, f - 5, 1, h, f, d);
        (u.addColorStop(0, "#a85a46"),
          u.addColorStop(0.6, "#6a2a1c"),
          u.addColorStop(1, "#3e1410"),
          (t.fillStyle = u),
          t.fill(),
          t.clip(),
          (t.strokeStyle = "rgba(30,8,4,.6)"),
          (t.lineWidth = 3),
          t.beginPath(),
          t.moveTo(h - d, f + 3),
          t.lineTo(h + d, f - 6),
          t.stroke(),
          (t.fillStyle = "rgba(255,230,210,.55)"),
          t.beginPath(),
          t.ellipse(h - 5, f - 5, 4, 2, -0.7, 0, Math.PI * 2),
          t.fill(),
          t.restore(),
          t.beginPath(),
          t.ellipse(h, f, d, d * 0.72, -0.75, 0, Math.PI * 2),
          (t.strokeStyle = "#2a0c06"),
          (t.lineWidth = 2),
          t.stroke());
      }
    } else if (i === "breast")
      for (let h = 0; h < 4; h++) {
        (t.save(),
          t.translate(22 + h * 15, 56 - h * 3),
          t.rotate(-0.3 + h * 0.06),
          t.beginPath(),
          t.ellipse(0, 0, 11, 25, 0, 0, Math.PI * 2));
        let f = t.createLinearGradient(-11, 0, 11, 0);
        (f.addColorStop(0, "#fbf0dc"),
          f.addColorStop(0.7, "#f1dcb8"),
          f.addColorStop(1, "#e3c290"),
          (t.fillStyle = f),
          t.fill(),
          (t.strokeStyle = "#c06a22"),
          (t.lineWidth = 5),
          t.beginPath(),
          t.ellipse(0, 0, 11, 25, 0, -Math.PI * 0.55, Math.PI * 0.55),
          t.stroke(),
          (t.strokeStyle = "rgba(200,170,130,.6)"),
          (t.lineWidth = 1));
        for (let d = -2; d <= 2; d++) (t.beginPath(), t.moveTo(-6, d * 8), t.lineTo(5, d * 8 + 3), t.stroke());
        ((t.strokeStyle = "#7a4a1c"),
          (t.lineWidth = 1.6),
          t.beginPath(),
          t.ellipse(0, 0, 11, 25, 0, 0, Math.PI * 2),
          t.stroke(),
          t.restore());
      }
    else if (i === "baguette") {
      (t.save(), t.translate(48, 50), t.rotate(-0.6));
      let h = t.createLinearGradient(0, -14, 0, 14);
      (h.addColorStop(0, "#e8a050"),
        h.addColorStop(1, "#a85a22"),
        (t.fillStyle = h),
        t.beginPath(),
        t.ellipse(0, 0, 44, 13, 0, 0, Math.PI * 2),
        t.fill(),
        a(),
        (t.strokeStyle = "#f8d7a0"),
        (t.lineWidth = 4));
      for (let f of [-24, -8, 8, 24]) (t.beginPath(), t.moveTo(f - 6, -5), t.lineTo(f + 6, 4), t.stroke());
      t.restore();
    } else if (i === "pretzel") {
      let h = () => {
        (t.beginPath(),
          t.moveTo(26, 78),
          t.bezierCurveTo(10, 60, 12, 24, 36, 22),
          t.bezierCurveTo(54, 20, 58, 44, 48, 52),
          t.bezierCurveTo(38, 44, 42, 20, 60, 22),
          t.bezierCurveTo(84, 24, 86, 60, 70, 78),
          t.moveTo(26, 78),
          t.bezierCurveTo(40, 66, 60, 58, 70, 46),
          t.moveTo(70, 78),
          t.bezierCurveTo(56, 66, 36, 58, 26, 46));
      };
      (h(),
        (t.strokeStyle = n),
        (t.lineWidth = 17),
        t.stroke(),
        h(),
        (t.strokeStyle = "#b8682a"),
        (t.lineWidth = 12),
        t.stroke(),
        (t.fillStyle = "#fff"));
      for (let [f, d] of [
        [22, 50],
        [36, 28],
        [62, 28],
        [74, 50],
        [48, 62],
      ])
        t.fillRect(f, d, 4, 4);
    } else if (i === "cheesecake")
      ((t.fillStyle = "#c98a4b"),
        t.beginPath(),
        t.moveTo(14, 72),
        t.lineTo(84, 60),
        t.lineTo(84, 70),
        t.lineTo(14, 82),
        t.closePath(),
        t.fill(),
        a(),
        (t.fillStyle = "#fff1c0"),
        t.beginPath(),
        t.moveTo(14, 72),
        t.lineTo(84, 60),
        t.lineTo(80, 30),
        t.closePath(),
        t.fill(),
        a(),
        (t.fillStyle = "#fff8de"),
        t.beginPath(),
        t.moveTo(14, 72),
        t.lineTo(80, 30),
        t.lineTo(76, 24),
        t.lineTo(12, 66),
        t.closePath(),
        t.fill(),
        a(),
        (t.fillStyle = "#e2463f"),
        t.beginPath(),
        t.arc(66, 32, 8, 0, Math.PI * 2),
        t.fill(),
        (t.fillStyle = "#3e9e3e"),
        t.beginPath(),
        t.ellipse(72, 24, 5, 2.5, 0.5, 0, Math.PI * 2),
        t.fill());
    else if (i === "waffle") {
      (t.save(),
        t.translate(48, 50),
        t.rotate(0.2),
        (t.fillStyle = "#e6a74a"),
        t.beginPath(),
        t.roundRect(-32, -32, 64, 64, 10),
        t.fill(),
        a(),
        (t.fillStyle = "#c98234"));
      for (let h = 0; h < 4; h++) for (let f = 0; f < 4; f++) t.fillRect(-26 + h * 14, -26 + f * 14, 10, 10);
      ((t.fillStyle = "#fff6d0"), t.beginPath(), t.roundRect(-8, -12, 16, 12, 3), t.fill(), t.restore());
    } else if (i === "pie") {
      let h = t.createRadialGradient(48, 46, 6, 48, 50, 40);
      (h.addColorStop(0, "#f2c070"),
        h.addColorStop(1, "#c07a32"),
        (t.fillStyle = h),
        t.beginPath(),
        t.ellipse(48, 54, 38, 26, 0, 0, Math.PI * 2),
        t.fill(),
        a(),
        (t.strokeStyle = "#9a5a20"),
        (t.lineWidth = 3));
      for (let f = -2; f <= 2; f++)
        (t.beginPath(),
          t.moveTo(30 + f * 10, 32),
          t.lineTo(46 + f * 10, 76),
          t.stroke(),
          t.beginPath(),
          t.moveTo(66 + f * 10, 32),
          t.lineTo(50 + f * 10, 76),
          t.stroke());
      ((t.fillStyle = "#e2463f"), t.beginPath(), t.ellipse(48, 52, 6, 4, 0, 0, Math.PI * 2), t.fill());
    } else if (i === "saba") {
      ((t.fillStyle = "#c9a25e"),
        t.beginPath(),
        t.ellipse(48, 60, 44, 26, 0, 0, Math.PI * 2),
        t.fill(),
        (t.strokeStyle = "#7a5a2a"),
        (t.lineWidth = 2.5),
        t.stroke(),
        t.save(),
        t.beginPath(),
        t.ellipse(48, 60, 43, 25, 0, 0, Math.PI * 2),
        t.clip(),
        (t.strokeStyle = "rgba(110,80,35,.6)"),
        (t.lineWidth = 1.3));
      for (let h = -44; h <= 44; h += 6) (t.beginPath(), t.moveTo(48 + h, 34), t.lineTo(48 + h * 0.8, 86), t.stroke());
      (t.restore(), (t.fillStyle = "#e4d0a0"), t.beginPath(), t.ellipse(48, 56, 37, 19, 0, 0, Math.PI * 2), t.fill());
      for (let [h, f] of [
        [50, 1],
        [64, -1],
      ]) {
        (t.save(), t.translate(50, h), t.scale(1, (f > 0, 1)));
        let d = () => {
            (t.beginPath(),
              t.moveTo(-32, 0),
              t.bezierCurveTo(-22, -10, 12, -11, 22, -6),
              t.quadraticCurveTo(30, -2, 30, 6),
              t.quadraticCurveTo(24, 6, 20, 3),
              t.bezierCurveTo(10, 8, -22, 8, -32, 0),
              t.closePath());
          },
          u = t.createLinearGradient(0, -10, 0, 8);
        (u.addColorStop(0, "#2d5a68"),
          u.addColorStop(0.35, "#6e98a4"),
          u.addColorStop(0.6, "#d6dee0"),
          u.addColorStop(1, "#f4f6f4"),
          d(),
          (t.fillStyle = u),
          t.fill(),
          (t.fillStyle = "rgba(20,30,35,.75)"));
        for (let p = 0; p < 6; p++) (t.beginPath(), t.arc(-20 + p * 6.5, -5.5, 1.3, 0, 7), t.fill());
        (d(),
          (t.strokeStyle = "#1f2a2e"),
          (t.lineWidth = 1.8),
          t.stroke(),
          (t.fillStyle = "#c9c27a"),
          t.beginPath(),
          t.moveTo(-31, 0),
          t.lineTo(-42, -7),
          t.lineTo(-38, 0),
          t.lineTo(-42, 7),
          t.closePath(),
          t.fill(),
          t.stroke(),
          (t.fillStyle = "#fff"),
          t.beginPath(),
          t.arc(24, 0, 2.6, 0, 7),
          t.fill(),
          (t.fillStyle = "#111"),
          t.beginPath(),
          t.arc(24.4, 0, 1.4, 0, 7),
          t.fill(),
          (t.strokeStyle = "rgba(30,30,30,.5)"),
          (t.lineWidth = 1.2),
          t.beginPath(),
          t.moveTo(16, -5),
          t.quadraticCurveTo(13, 1, 17, 5),
          t.stroke(),
          t.restore());
      }
    } else if (i === "salmonfish") {
      ((t.fillStyle = "#eef3f6"),
        t.beginPath(),
        t.ellipse(48, 60, 44, 24, 0, 0, Math.PI * 2),
        t.fill(),
        (t.strokeStyle = "#b8c4cc"),
        (t.lineWidth = 2),
        t.stroke(),
        t.save(),
        t.translate(48, 52),
        t.rotate(-0.15));
      let h = () => {
          (t.beginPath(),
            t.moveTo(-34, -10),
            t.bezierCurveTo(-20, -24, 22, -24, 34, -10),
            t.bezierCurveTo(40, 4, 26, 20, 0, 20),
            t.bezierCurveTo(-26, 20, -40, 6, -34, -10),
            t.closePath());
        },
        f = t.createLinearGradient(0, -22, 0, 20);
      (f.addColorStop(0, "#f7935a"),
        f.addColorStop(0.6, "#ec7440"),
        f.addColorStop(1, "#d65c30"),
        h(),
        (t.fillStyle = f),
        t.fill(),
        t.save(),
        h(),
        t.clip(),
        (t.strokeStyle = "rgba(255,238,222,.85)"),
        (t.lineWidth = 2.6));
      for (let d = -4; d <= 4; d++)
        (t.beginPath(), t.moveTo(-40, d * 7), t.quadraticCurveTo(0, d * 7 + 12, 40, d * 7), t.stroke());
      ((t.strokeStyle = "rgba(90,35,10,.65)"), (t.lineWidth = 4));
      for (let d of [-18, -4, 10, 24]) (t.beginPath(), t.moveTo(d - 8, -20), t.lineTo(d + 6, 20), t.stroke());
      (t.restore(),
        h(),
        (t.strokeStyle = "#8a9aa0"),
        (t.lineWidth = 4.5),
        t.stroke(),
        (t.strokeStyle = "#3a2a20"),
        (t.lineWidth = 1.5),
        t.stroke(),
        t.restore());
    } else if (i === "tilapia") {
      ((t.fillStyle = "#eef3f6"),
        t.beginPath(),
        t.ellipse(48, 60, 45, 24, 0, 0, Math.PI * 2),
        t.fill(),
        (t.strokeStyle = "#b8c4cc"),
        (t.lineWidth = 2),
        t.stroke(),
        t.save(),
        t.translate(50, 54),
        t.rotate(-0.08));
      let h = () => {
        (t.beginPath(),
          t.moveTo(-28, 0),
          t.bezierCurveTo(-24, -20, 18, -24, 30, -6),
          t.quadraticCurveTo(34, 0, 30, 6),
          t.bezierCurveTo(18, 22, -24, 18, -28, 0),
          t.closePath());
      };
      ((t.fillStyle = "#5e6a58"),
        (t.strokeStyle = "#232a20"),
        (t.lineWidth = 1.8),
        t.beginPath(),
        t.moveTo(-18, -14),
        t.lineTo(-10, -24),
        t.lineTo(16, -22),
        t.lineTo(20, -14),
        t.closePath(),
        t.fill(),
        t.stroke(),
        t.beginPath(),
        t.moveTo(-27, 0),
        t.lineTo(-42, -12),
        t.lineTo(-42, 12),
        t.closePath(),
        t.fill(),
        t.stroke());
      let f = t.createLinearGradient(0, -20, 0, 18);
      (f.addColorStop(0, "#4f5a48"),
        f.addColorStop(0.5, "#98a08c"),
        f.addColorStop(1, "#e2e0d2"),
        h(),
        (t.fillStyle = f),
        t.fill(),
        t.save(),
        h(),
        t.clip(),
        (t.fillStyle = "rgba(30,35,25,.28)"));
      for (let d = 0; d < 6; d++) t.fillRect(-20 + d * 8, -22, 3.5, 40);
      (t.restore(),
        h(),
        t.stroke(),
        (t.fillStyle = "#fff"),
        t.beginPath(),
        t.arc(22, -3, 3.2, 0, 7),
        t.fill(),
        t.stroke(),
        (t.fillStyle = "#111"),
        t.beginPath(),
        t.arc(22.6, -3, 1.6, 0, 7),
        t.fill(),
        (t.strokeStyle = "rgba(30,30,30,.55)"),
        (t.lineWidth = 1.4),
        t.beginPath(),
        t.moveTo(13, -12),
        t.quadraticCurveTo(8, 0, 13, 12),
        t.stroke(),
        t.restore());
    } else if (i === "shrimp") {
      ((t.fillStyle = "#eef3f6"),
        t.beginPath(),
        t.ellipse(48, 60, 44, 24, 0, 0, Math.PI * 2),
        t.fill(),
        (t.strokeStyle = "#b8c4cc"),
        (t.lineWidth = 2),
        t.stroke());
      for (let [h, f, d, u] of [
        [30, 56, 0.2, 1],
        [62, 52, -0.4, 1],
        [48, 68, 1.1, 0.9],
      ]) {
        (t.save(), t.translate(h, f), t.rotate(d), t.scale(u, u));
        for (let m = 0; m < 6; m++) {
          let E = Math.PI * 1.05 - m * 0.42,
            g = 11,
            y = 8.5 - m * 0.9;
          (t.save(), t.translate(Math.cos(E) * g, Math.sin(E) * g), t.rotate(E + Math.PI / 2));
          let x = t.createLinearGradient(-y, 0, y, 0);
          (x.addColorStop(0, "#f9e6da"),
            x.addColorStop(0.5, "#f6b48e"),
            x.addColorStop(1, "#e2643a"),
            (t.fillStyle = x),
            t.beginPath(),
            t.ellipse(0, 0, y, 4.6, 0, 0, Math.PI * 2),
            t.fill(),
            (t.strokeStyle = "rgba(200,70,30,.7)"),
            (t.lineWidth = 1),
            t.beginPath(),
            t.ellipse(0, 0, y, 4.6, 0, Math.PI * 0.1, Math.PI * 0.9),
            t.stroke(),
            t.restore());
        }
        ((t.fillStyle = "#d8401f"), t.beginPath());
        let p = Math.PI * 1.05 - 6 * 0.42;
        (t.translate(Math.cos(p) * 11, Math.sin(p) * 11),
          t.rotate(p),
          t.moveTo(0, 0),
          t.lineTo(7, -5),
          t.lineTo(9, 0),
          t.lineTo(7, 5),
          t.closePath(),
          t.fill(),
          t.restore());
      }
    } else if (i === "fishsoup") {
      ((t.fillStyle = "#f4f1ea"),
        t.beginPath(),
        t.ellipse(48, 56, 40, 26, 0, 0, Math.PI * 2),
        t.fill(),
        (t.strokeStyle = "#b0a690"),
        (t.lineWidth = 2),
        t.stroke(),
        (t.fillStyle = "#e9dcc0"),
        t.beginPath(),
        t.ellipse(48, 52, 32, 18, 0, 0, Math.PI * 2),
        t.fill());
      for (let [h, f] of [
        [38, 50],
        [56, 48],
        [48, 58],
      ])
        ((t.fillStyle = "#fbf8f2"), t.beginPath(), t.ellipse(h, f, 8, 5, 0.3, 0, 7), t.fill());
      t.fillStyle = "#6cbf4a";
      for (let [h, f] of [
        [44, 46],
        [60, 55],
        [34, 56],
      ])
        (t.beginPath(), t.arc(h, f, 2.4, 0, 7), t.fill());
      ((t.strokeStyle = "rgba(200,200,200,.7)"), (t.lineWidth = 2));
      for (let h of [38, 50, 62])
        (t.beginPath(), t.moveTo(h, 30), t.bezierCurveTo(h - 5, 22, h + 5, 18, h, 10), t.stroke());
    }
    return (Q3[i] = e.toDataURL());
  }
  var Xk = [
      {
        icon: "🐔",
        pic: "roast",
        name: "ไก่ย่างต้นตำรับ",
        price: 89,
        food: 100,
        energy: 25,
        note: "ไก่ทั้งตัวจากตู้ย่าง สูตรต้นตำรับป้าอู้ด แกะกระดูกให้ ไม่ปรุงรส",
        lines: [
          "ไก่ทั้งตัวร้อน ๆ จากตู้เลยจ้า หอมสุด ๆ",
          "สูตรต้นตำรับของป้า ย่างช้า ๆ หนังกรอบ",
        ],
      },
      {
        icon: "🍗",
        pic: "drum",
        name: "น่องไก่ย่าง",
        price: 25,
        food: 45,
        energy: 10,
        note: "ป้าแกะกระดูกออก ไม่ปรุงรส",
        lines: [
          "น่องใหญ่ ๆ แกะกระดูกให้แล้วจ้า",
          "กินเยอะ ๆ นะลูก",
        ],
      },
      {
        icon: "🍖",
        pic: "thigh",
        name: "สะโพกไก่ย่าง",
        price: 30,
        food: 55,
        energy: 10,
        note: "แกะกระดูก ไม่ทาซอส",
        lines: [
          "สะโพกชิ้นนี้ฉ่ำสุดในเตาเลย",
          "ป้าเลือกชิ้นสวยให้",
        ],
      },
      {
        icon: "🪽",
        pic: "wing",
        name: "ปีกกลางย่าง",
        price: 20,
        food: 30,
        energy: 15,
        note: "แกะกระดูก ไม่ปรุงรส",
        lines: [
          "ปีกกลางกรอบ ๆ ไม่ใส่ซอสนะ",
          "อร่อยไหมลูก?",
        ],
      },
      {
        icon: "🟤",
        pic: "liver",
        name: "ตับไก่ย่าง",
        price: 15,
        food: 25,
        energy: 20,
        note: "บำรุงเลือด มีแรง",
        lines: [
          "ตับไก่สุกทั่วถึง ไม่ใส่เครื่องปรุง",
          "กินแล้วมีแรงวิ่งเลย",
        ],
      },
      {
        icon: "🍱",
        pic: "rice",
        name: "ข้าวอบไก่ย่าง",
        price: 45,
        food: 75,
        energy: 15,
        note: "ข้าวสวยกับไก่ฉีก ไม่ปรุงรส",
        lines: [
          "ข้าวอบไก่ย่างจานพิเศษของป้าเลย",
          "ข้าวร้อน ๆ ไก่ฉ่ำ ๆ อิ่มยาวเลยลูก",
        ],
      },
      {
        icon: "🍗",
        pic: "breast",
        name: "อกไก่ย่าง",
        price: 25,
        food: 40,
        energy: 5,
        note: "ไขมันน้อย ดีต่อสุขภาพ",
        lines: [
          "อกไก่ฉีกให้แล้ว คำเล็ก ๆ",
          "เหมาะกับน้องที่คุมน้ำหนัก",
        ],
      },
    ],
    Yk = [
      { icon:"🌿", seagrass:true, name:"หญ้าทะเลสด", price:10, note:"ให้น้อง Manatee ปลายท่าเรือ", lines:["น้องชอบใบหญ้าสด ๆ"] },
      { icon: "🎣", bait: "salmon", n: 3, name: "แซลมอนทั้งตัว (เหยื่อออร์กา)", price: 60, food: 0, note: "โยนที่ปลายท่าเรือ ฝูงออร์กาจะว่ายมากิน", lines: ["ออร์กาชอบแซลมอนที่สุด ยืนปลายท่าโยนไกล ๆ นะ", "ฝูงวาฬเพชรฆาตฉลาดมาก ให้บ่อย ๆ เดี๋ยวมาเล่นด้วย"] },
      { icon: "🦑", bait: "squid", n: 4, name: "ปลาหมึกสด (เหยื่อวาฬนำร่อง)", price: 40, food: 0, note: "วาฬนำร่องชอบหมึก มากันทั้งฝูง", lines: ["วาฬนำร่องว่ายกันเป็นครอบครัวเลยนะ", "หมึกสดจากเรือเช้านี้ วาฬชอบ"] },
      { icon: "🐟", bait: "smallfish", n: 4, name: "ปลาซาร์ดีนสด (เหยื่อโลมา)", price: 35, food: 0, note: "โลมาปากขวดชอบปลาตัวเล็ก ๆ ให้แล้วมาเล่นกับน้อง", lines: ["โลมาฉลาดมาก ให้ปลาแล้วชอบโชว์กระโดดหมุนตัว", "ซาร์ดีนสด ๆ เช้านี้ โลมาได้กลิ่นจากไกลเลย"] },
      { icon: "🐙", bait: "giant", n: 2, name: "หมึกยักษ์ (เหยื่อวาฬสเปิร์ม)", price: 90, food: 0, note: "วาฬสเปิร์มดำลึกล่าหมึกยักษ์ ให้แล้วอาจได้ของหายาก", lines: ["วาฬสเปิร์มตัวใหญ่สุดในทะเลนี้ ชอบหมึกยักษ์", "ถ้ามันโผล่มาหายใจ จะเห็นน้ำพุ่งสูงเลย"] },
      {
        icon: "🍣",
        pic: "sashimi",
        name: "เรือซาชิมิ (ลวกสุกให้น้อง)",
        price: 159,
        food: 95,
        energy: 25,
        note: "ปลาหลายชนิดจัดเต็มลำเรือ ลุงลวกสุก ไม่ใส่วาซาบิ",
        lines: [
          "เรือซาชิมิลำใหญ่ ปลาสดจากทะเลเช้านี้!",
          "ลุงลวกสุกให้น้องแล้ว ไม่มีก้าง ไม่มีวาซาบิ",
          "กินช้า ๆ นะ ของดีมีลำเดียว",
        ],
      },
      {
        icon: "🐟",
        name: "ปลาทูนึ่ง (แกะก้าง)",
        price: 30,
        food: 45,
        energy: 10,
        note: "โปรตีนสูง แกะก้างให้แล้ว",
        lines: [
          "ปลาทูสด ๆ จากเรือเช้านี้",
          "ลุงแกะก้างให้หมดแล้ว กินได้เลย",
        ],
      },
      {
        icon: "🍣",
        pic: "salmonfish",
        name: "แซลมอนย่าง",
        price: 55,
        food: 55,
        energy: 20,
        note: "โอเมก้า 3 ขนสวยเงา",
        lines: [
          "แซลมอนย่างสุก ไม่ใส่เกลือ",
          "กินแล้วขนนุ่มเงาเลยนะ",
        ],
      },
      {
        icon: "🐠",
        name: "ปลานิลนึ่ง",
        price: 25,
        food: 40,
        energy: 10,
        note: "เนื้อนุ่ม ย่อยง่าย",
        lines: [
          "ปลานิลตัวโต เนื้อแน่น",
          "นึ่งเปล่า ๆ อร่อยสุด",
        ],
      },
      {
        icon: "🦐",
        name: "กุ้งลวก",
        price: 40,
        food: 30,
        energy: 15,
        note: "แกะเปลือกแล้ว",
        lines: [
          "กุ้งลวกแกะเปลือกแล้วจ้า",
          "หวานเด้งเลยนะ",
        ],
      },
      {
        icon: "🍲",
        name: "ซุปปลา",
        price: 20,
        food: 25,
        drink: 30,
        note: "อุ่น ๆ ได้น้ำด้วย",
        lines: [
          "ซุปปลาอุ่น ๆ ชื่นใจ",
          "ซดน้ำซุปด้วยนะ ไม่เค็ม",
        ],
      },
    ],
    DE = [
      {
        icon: "🍞",
        name: "ขนมปังแถว",
        price: 20,
        food: 35,
        energy: 10,
        note: "อบใหม่ทุกเช้า",
        lines: [
          "ขนมปังแถวอบใหม่ร้อน ๆ",
          "หั่นชิ้นเล็กให้น้องนะ",
        ],
      },
      {
        icon: "🥨",
        name: "เพรทเซลเนยสด",
        price: 25,
        food: 30,
        energy: 20,
        note: "สูตรไม่ใส่เกลือ",
        lines: [
          "เพรทเซลสูตรน้องหมา ไม่ใส่เกลือ",
          "ลุงปั้มบิดเองกับมือ",
        ],
      },
      {
        icon: "🍰",
        name: "ชีสเค้กสูตรน้องหมา",
        price: 45,
        food: 40,
        energy: 25,
        note: "ไม่ใส่น้ำตาล ใช้โยเกิร์ตจืด",
        lines: [
          "ชีสเค้กชิ้นจิ๋ว กินพอหอมปากหอมคอ",
          "ของหวานนาน ๆ ทีนะ",
        ],
      },
      {
        icon: "🧇",
        name: "วาฟเฟิล",
        price: 35,
        food: 35,
        energy: 25,
        note: "สูตรน้องหมา ไม่หวาน",
        lines: [
          "วาฟเฟิลกรอบ ๆ ร้อน ๆ",
          "ลุงไม่ราดน้ำเชื่อมให้นะ",
        ],
      },
      {
        icon: "🥧",
        name: "พายไก่",
        price: 40,
        food: 55,
        energy: 15,
        note: "ไส้ไก่ ไม่ใส่หอมกระเทียม",
        lines: [
          "พายไก่ไส้แน่น อิ่มท้องแน่นอน",
          "อบกำลังดีเลย",
        ],
      },
    ],
    ul = { lay: 0, cook: 3, sell: 3, trade: 2 },
    Zk = () => Math.min(6, 2 + z.chickens),
    k0 = (i) => (z.eggUse ?? (z.eggUse = {}))[i] ?? 0,
    y1 = (i, e = 1) => {
      let t = z.eggUse ?? (z.eggUse = {});
      t[i] = (t[i] ?? 0) + e;
    },
    ya = () => z.inv.egg ?? 0;
  function M1(i) {
    return ya() < i ? !1 : ((z.inv.egg = ya() - i), Ei(), !0);
  }
  function _T(i) {
    let e = ul.sell - k0("sell:" + i);
    return `<div class="row" data-dk="sell:egg"><span class="ic">${ccsShopPic("eggfresh") ? `<img class="shoppic" src="${ccsShopPic("eggfresh")}" alt="">` : "🥚"}</span><div><b>ขายไข่ไก่สดให้ร้าน</b><small>ฟองละ 40 💰 (กล่องส่งของ 35) \xB7 วันนี้รับอีก ${Math.max(0, e)} ฟอง \xB7 มี ${ya()} ฟอง</small></div><button data-egg="sell:${i}" ${e <= 0 || ya() <= 0 ? "disabled" : ""}>ขาย</button></div>`;
  }
  function Kk() {
    let i = ul.trade - k0("trade");
    return `<div class="row" data-dk="trade:egg"><span class="ic"><img class="shoppic" src="${ccsUiPic("bak_tradeegg")}" alt=""></span><div><b>เอาไข่ 3 ฟองแลกขนมปังอบใหม่</b><small>🆓 ฟรี! +45🍖 +10💪 \xB7 วันนี้แลกได้อีก ${Math.max(0, i)} ครั้ง \xB7 มี ${ya()} ฟอง</small></div><button data-egg="trade" ${i <= 0 || ya() < 3 ? "disabled" : ""}>แลก</button></div>`;
  }
  function ST(i, e) {
    document.querySelectorAll("[data-egg]").forEach((t) =>
      t.addEventListener("click", () => {
        let n = t.dataset.egg;
        if (n.startsWith("sell:")) {
          if (k0(n) >= ul.sell || !M1(1)) {
            ke("nope");
            return;
          }
          (y1(n),
            (z.money += 40),
            ke("coin"),
            Ln(
              i,
              [
                "ไข่สดจริง ๆ ขอบใจนะ!",
                "เอามาอีกนะ ป้า/ลุงรับซื้อ",
                "ฟองโตดีจัง",
              ][Math.floor(Math.random() * 3)],
            ));
        } else if (n === "trade") {
          if (k0("trade") >= ul.trade || !M1(3)) {
            ke("nope");
            return;
          }
          (y1("trade"), mi(45, 0), (z.energy = Math.min(100, (z.energy ?? 0) + 10)), ke("coin"));
          let s = Le[0];
          (s &&
            rt(
              "🍞 ขนมปังอบใหม่ +45🍖",
              s.pos.clone().setY(1.4),
              "big",
            ),
            Ln(
              i,
              "ไข่สวยมาก! เดี๋ยวลุงเอาไปทำเค้ก รับขนมปังไปเลย",
            ));
        }
        (Ei(), _t(z), e());
      }),
    );
  }
  function dd(i, e, t, n) {
    if((n==="beach"&&!seaShopOpen())||(e===Xk&&!grillHours())||(e===DE&&!breadHours()))return qs();
    let s = e
        .map(
          (r, a) =>
            `<div class="row" data-dk="st:${r.name}"><span class="ic">${(ccsStallPic(r.name) && `<img class="shoppic" src="${ccsStallPic(r.name)}" alt="">`) || ((e === DE || (e === Yk && r.pic === "salmonfish")) && ccsFoodThumb("st:" + r.name)) || (r.pic ? `<img src="${RT(r.pic)}" alt="" style="width:46px;height:46px;display:block;object-fit:contain">` : `<span class="emo">${r.icon}</span>`)}</span><div><b>${r.name}</b><small>${ccsPriceF(e, r) < 1 ? `<s>${r.price}</s> ${Math.round(r.price * ccsPriceF(e, r))}` : r.price} 💰 \xB7 ${r.seagrass ? `1 กำ (มี ${z.seagrass??0})` : r.bait ? `เหยื่อ ×${r.n} (มี ${z.bait?.[r.bait] ?? 0})` : `+${r.food}🍖${r.energy ? " +" + r.energy + "⚡" : ""}`} \xB7 ${r.note}</small></div><button data-food="${a}" ${z.money < Math.round(r.price*ccsPriceF(e,r)) ? "disabled" : ""}>ซื้อ</button></div>`,
        )
        .join(""),
      o = n === "sell" ? _T(i) : n === "trade" ? Kk() : n === "beach" ? ccsBeachSellHTML() : "";
    ccsBzNext = {};   // v335: ร้านในตลาด/ริมทาง เต็มจอ
    (Gi(i, `<p class="note" ${n==="beach"?"data-sea-shop":e===Xk?"data-grill":e===DE?"data-bread":""}>💰 ${z.money}</p>${n === "beach" ? o + s : s + o}`), // v136: ส่วนขายของเกยตื้นอยู่บนสุด ไม่ต้องเลื่อนหา
      n && ST(t, () => dd(i, e, t, n)),
      n === "beach" && ccsBeachSellBind(() => dd(i, e, t, n), t),
      document.querySelectorAll("[data-food]").forEach((r) =>
        r.addEventListener("click", () => {
          if((n==="beach"&&!seaShopOpen())||(e===Xk&&!grillHours())||(e===DE&&!breadHours()))return qs();
          let a = e[+r.dataset.food],
            c = Math.round(a.price * ccsPriceF(e, a));
          if (z.money < c) {
            ke("nope");
            return;
          }
          if(a.seagrass){z.money-=c;z.seagrass=(z.seagrass??0)+1;_t(z);Ei();ke("coin");De("🌿 ได้หญ้าทะเลสด 1 กำ",1600);dd(i,e,t,n);return;}
          if (a.bait) {
            // v121: เหยื่อให้ปลาวาฬ (เก็บไว้โยนที่ท่าเรือ ไม่ได้กินเอง)
            (((z.bait ??= {})[a.bait] = (z.bait[a.bait] ?? 0) + a.n), (z.money -= c), ke("coin"), Ei(), Ln(t, a.lines[Math.floor(Math.random() * a.lines.length)]), De(`ได้ ${a.icon} ${a.name.split(" (")[0]} ×${a.n} ไปโยนที่ปลายท่าเรือนะ 🐳`, 2400), _t(z), dd(i, e, t, n));
            return;
          }
          if ((z.money -= c), typeof ccsStallBuy == "function" && ccsStallBuy(a)) {   // v195: น้องคาบออกมาวางกินทีละคำ (ค่าอิ่มขึ้นตอนกินเสร็จ)
            (ke("coin"), Ei(), Ln(t, a.lines[Math.floor(Math.random() * a.lines.length)]), _t(z), qs());
            return;
          }
          (mi(a.food, a.drink ?? 0),
            a.energy && (z.energy = Math.min(100, (z.energy ?? 0) + a.energy)),
            ke("coin"),
            Ei());
          let l = Le[0];
          (l && rt(`อร่อย! +${a.food}🍖`, l.pos.clone().setY(1.4), "big"),
            Ln(t, a.lines[Math.floor(Math.random() * a.lines.length)]),
            _t(z),
            dd(i, e, t, n));
        }),
      ));
  }
  var T1 = [
      {
        key: "chow_tiny_red",
        name: "เชาเชาเด็กเล็กสีส้มแดง",
        icon: "🦁",
        pic: "nm_108",
        price: 850,
        note: "ร่าเริง ชอบวิ่ง",
        make: () => ccsPuppy("orange",.42),
      },
      {
        key: "chow_tiny_cream",
        name: "เชาเชาเด็กเล็กสีครีม",
        icon: "🐻",
        pic: "nm_109",
        price: 850,
        note: "ขนฟูนุ่ม ขี้อ้อน",
        make: () => ccsPuppy("cream",.42),
      },
      {
        key: "chow_tiny_black",
        name: "เชาเชาเด็กเล็กสีดำ",
        icon: "🐼",
        pic: "nm_110",
        price: 1000,
        note: "หายาก เท่สุด ๆ",
        make: () => ccsPuppy("black",.42),
      },
      {
        key: "chow_red",
        name: "ลูกเชาเชาสีส้มแดง",
        icon: "🦁",
        pic: "nm_108",
        price: 1200,
        note: "ร่าเริง ชอบวิ่ง",
        make: () => ccsPuppy("orange"),
      },
      {
        key: "chow_cream",
        name: "ลูกเชาเชาสีครีม",
        icon: "🐻",
        pic: "nm_109",
        price: 1200,
        note: "ขนฟูนุ่ม ขี้อ้อน",
        make: () => ccsPuppy("cream"),
      },
      {
        key: "chow_black",
        name: "ลูกเชาเชาสีดำ",
        icon: "🐼",
        pic: "nm_110",
        price: 1400,
        note: "หายาก เท่สุด ๆ",
        make: () => ccsPuppy("black"),
      },
      {
        key: "chow_adult_red",
        name: "เชาเชาวัยผู้ใหญ่สีส้มแดง",
        icon: "🦁",
        pic: "nm_108",
        price: 1800,
        note: "ร่าเริง ชอบวิ่ง",
        make: () => ui("orange",.8),
      },
      {
        key: "chow_adult_cream",
        name: "เชาเชาวัยผู้ใหญ่สีครีม",
        icon: "🐻",
        pic: "nm_109",
        price: 1800,
        note: "ขนฟูนุ่ม ขี้อ้อน",
        make: () => ui("cream",.8),
      },
      {
        key: "chow_adult_black",
        name: "เชาเชาวัยผู้ใหญ่สีดำ",
        icon: "🐼",
        pic: "nm_110",
        price: 2100,
        note: "หายาก เท่สุด ๆ",
        make: () => ui("black",.8),
      },
      {
        key: "poodle",
        name: "พุดเดิ้ล",
        icon: "🐩",
        price: 900,
        note: "ขนหยิก ไม่ร่วง",
        make: () => ui("orange", 0.62, "poodle"),
      },
      {
        key: "bulldog",
        name: "บูลด็อก",
        icon: "🐶",
        price: 900,
        note: "หน้าย่น ใจดี",
        make: () => ccsTB("pet_britbull", 0.42, () => ui("orange", 0.62, "bulldog", 14859408)), // v112: บูลด็อกอังกฤษโมเดลใหม่
      },
      {
        key: "chihuahua",
        name: "ชิวาวา",
        icon: "🐕",
        price: 700,
        note: "ตัวจิ๋ว ใจใหญ่",
        make: () => Kr("chihuahua"),
      },
      {
        key: "pitt",
        name: "พิทบูล",
        icon: "😁",
        price: 1e3,
        note: "ยิ้มเก่ง ชอบกอด",
        make: () => Kr("pitt"),
      },
      {
        key: "labrador",
        name: "ลาบราดอร์",
        icon: "🦮",
        price: 1100,
        note: "ว่ายน้ำเก่ง",
        make: () => ccsTB("pet_labrador", 0.46, () => Kr("labrador")), // v109: โมเดลลาบราดอร์ใหม่ มีเท็กซ์เจอร์จริง
      },
      // v109: สัตว์เลี้ยงใหม่
      {
        key: "sharpei",
        need: () => !!vp.pet_sharpei,
        name: "ชาไป่",
        icon: "🫓",
        price: 1250,
        note: "หน้าย่น ลิ้นสีม่วงเหมือนเชาเชา",
        make: () => ccsTB("pet_sharpei", 0.42), // v110: ใช้โมเดลเหมือนจริง (ตัวการ์ตูนย้ายไปเป็นตุ๊กตา)
      },

      {
        key: "pharaoh",
        need: () => !!vp.pet_pharaoh,
        name: "ฟาโรห์ฮาวด์",
        icon: "🏺",
        price: 1500,
        note: "หมาโบราณ ยิ้มแล้วหน้าแดง",
        make: () => ccsTB("pet_pharaoh", 0.5),
      },

      {
        key: "bulldogpup",
        need: () => !!vp.pet_bulldogpup,
        name: "ลูกบูลด็อก",
        icon: "🍼",
        price: 1000,
        note: "ตัวป้อม หน้าย่น ขี้เซา",
        make: () => ccsTB("pet_bulldogpup", 0.42),
      },

      {
        key: "cat",
        need: () => !!vp.pet_cat,
        name: "แมวส้ม",
        icon: "🐈",
        price: 800,
        note: "ขี้อ้อน เดินตามน้องหมาได้",
        make: () => ccsTB("pet_cat", 0.36),
      },

      {
        key: "rott",
        name: "ร็อตไวเลอร์",
        icon: "🛡",
        price: 1300,
        note: "เฝ้าบ้านเก่ง",
        make: () => Kr("rott"),
      },
      {
        key: "doberman",
        name: "โดเบอร์แมน",
        icon: "⚡",
        price: 1300,
        note: "วิ่งเร็วที่สุด",
        make: () => Kr("doberman"),
      },
    ],
    w1 = 5,
    Pr = [],
    Vs = [];
  function BE(i, e) {
    let t = T1.find((n) => n.key === i);
    if (t)
      try {
        let n = t.make();
        if(i.startsWith("chow_"))chowGrow(chowRoster().find(d=>d.id===Pr.length+1),n);
        n.root.userData.noMerge=true;
        n.root.userData.noCull=true;
        (ccsLifeOn(n), K.add(n.root));
        let s = Le[0],
          o = (e ?? s?.pos ?? new H()).clone().add(new H(Math.random() - 0.5, 0, 1 + Pr.length * 0.8));
        if(n.puppy){
          o.y=0;
          n.root.position.copy(o);
          n.root.position.y=Se?0:b4(o.x,o.z);
        }
        n.root.visible=!Se&&ccsCompCanAppear(Pr.length);
        Pr.push({ rig: n, pos: o, spd: 0, dir: null, sale: t, stuck: 0 });
      } catch (n) {
        console.warn("comp", n);
      }
  }
  function Jk(i) {
    let e = z.comps ?? (z.comps = []);
    if(z.chowClub?.due && !z.chowClub.due.nursery && e.length>=w1-1)return De("จองช่องสุดท้ายให้ลูกเชาเชาที่กำลังจะเกิด");
    if (e.length >= w1) {
      (ke("nope"),
        De(
          `มีเพื่อนเดินตามครบ ${w1} ตัวแล้วนะ`,
          2200,
        ));
      return;
    }
    if (z.money < i.price) {
      (ke("nope"),
        De(
          `เงินไม่พอ ต้องใช้ ${i.price} 💰`,
          1800,
        ));
      return;
    }
    ((z.money -= i.price), e.push(i.key), BE(i.key), (((z.compMode ??= [])[e.length - 1] = "f")), setTimeout(() => ccsCompChoose(Pr.length - 1), 450));   // v203: เลือกเดินตาม/เฝ้าบ้าน
    (ke("catch"),
      De(
        `🐾 ${i.name} มาเป็นเพื่อนแล้ว! จะเดินตามไปทุกที่เลย`,
        3e3,
      ),
      (j.score += 50),
      Ei(),
      _t(z));
  }
  function HT(i, e) {
    if (Se) {
      Vs.length = 0;
      Pr.forEach((t,n)=>{
        if(ccsCompCanAppear(n))ccsCompHomeTick(t,n,i);
        else t.rig.root.visible=false;
      });   // v203: เพื่อนที่เฝ้าบ้านอยู่ในบ้าน · v204: ตัวที่เดินตามเข้าบ้านด้วย
      return;
    }
    (Vs.length && Vs[0].distanceTo(e.pos) > 4 && (Vs.length = 0),
      (!Vs.length || Vs[0].distanceTo(e.pos) > 0.35) && (Vs.unshift(e.pos.clone()), Vs.length > 60 && Vs.pop()),
      Pr.forEach((t, n) => {
        ccsCompLeaveHome(t);
        t.rig.root.visible=ccsCompCanAppear(n);
        if(!t.rig.root.visible)return;
        if (ccsCompFunTick(t, i)) return;   // v203: กำลังกินของขวัญ / วิ่งเล่นกับน้อง
        if (typeof ccsCompOutTick == "function" && ccsCompOutTick(t, n, i)) return;   // v204: ปวดอึ → ย่อตัวอึข้างทาง
        let s =
            Vs.length > 4 + n * 4
              ? Vs[4 + n * 4]
              : e.pos.clone().add(new H(Math.sin(n * 2.1) * (1.2 + n * 0.4), 0, Math.cos(n * 2.1) * (1.2 + n * 0.4))),
          o = t.pos.distanceTo(s);
        o > 12 && t.pos.copy(h1(s.clone()));
        let sW = typeof ccsTrailTarget == "function" ? ccsTrailTarget(t, s, n, i) : s;   // v214: มีของบัง → เดินตามรอยทางของน้องแทนการพุ่งชน
        {
          let c = t;
          if ((c.jam ?? (c.jam = 0), c.lastP && c.lastV && c.lastV.lengthSq() > 1e-6 && o > 1.4)) {
            let l = c.lastV.length();
            jA.copy(t.pos).sub(c.lastP).setY(0).length() < l * 0.35   /* v214: เลี้ยวอ้อมของยังนับว่าไปได้ */
              ? (c.jam += i)
              : (c.jam = Math.max(0, c.jam - i * 1.5));
          } else c.jam = Math.max(0, c.jam - i * 1.5);
          if (c.jam > 2.2) {
            c.jam = 0;
            let h =
              [...Vs.slice(1, 8), e.pos.clone()].find((f) => f.distanceTo(t.pos) > 0.8 && !ri(f, 0.35, !1, !0)) ??
              h1(e.pos.clone());
            (t.pos.copy(h), (t.stuck = 0));
          }
          ((c.lastP ?? (c.lastP = new H())).copy(t.pos), c.lastV ?? (c.lastV = new H()), c.lastV.set(0, 0, 0));
        }
        let r = t;
        (r.vel ?? (r.vel = new H()),
          o > 0.95 ? (r.go = !0) : o < 0.45 && (r.go = !1),
          r.go
            ? Xt.copy(sW)
                .sub(t.pos)
                .setY(0)
                .normalize()
                .multiplyScalar(Math.min(11.5, (1.3 + o * 1.7)*(t.rig.chowMood?.pace??1)))
            : Xt.set(0, 0, 0),
          r.vel.lerp(Xt, 1 - Math.exp(-i * 6.5)));
        let a = r.vel.length();
        if (a > 0.08) {
          let c = t.pos.clone().addScaledVector(r.vel, i);
          if (!ri(c, 0.3, !1, !0) || hl(c, 0.3) < hl(t.pos, 0.3)) (t.pos.copy(c), (t.stuck = 0));
          else if (typeof ccsSteerMove == "function" && ccsSteerMove(t, r.vel.x / a, r.vel.z / a, a, i, 0.3, !0)) ((t.stuck = 0), (t.stF = 1));   // v214: เลี้ยวหลบเอง
          else if (t.stuck > 0.6) (t.pos.copy(c), (t.stuck = 0));
          else {
            let l = t.pos.clone();
            l.x = c.x;
            let h = t.pos.clone();
            ((h.z = c.z), ri(l, 0.3, !1, !0) ? (ri(h, 0.3, !1, !0) ? (t.stuck += i) : t.pos.copy(h)) : t.pos.copy(l));
          }
          ((t.spd = a), (t.dir = t.stF ? t.stA : Math.atan2(r.vel.x, r.vel.z)), (t.stF = 0), r.lastV?.copy(r.vel).multiplyScalar(i));
        } else ((t.spd = 0), o < 2.5 && (t.dir = Math.atan2(e.pos.x - t.pos.x, e.pos.z - t.pos.z)));
        {   // v203: ไม่ซ้อนทับตัวน้อง/เพื่อนตัวอื่น (เดิมยืนจมเข้าไปในตัวกันเป็นภาพซ้อน)
          let mn = 0.95, dx = t.pos.x - e.pos.x, dz = t.pos.z - e.pos.z, q = Math.hypot(dx, dz);
          q < mn && (q < 1e-3 && ((dx = Math.sin(n * 2.1)), (dz = Math.cos(n * 2.1)), (q = 1)), t.pos.x = e.pos.x + (dx / q) * mn, t.pos.z = e.pos.z + (dz / q) * mn);
          for (let u of Pr)
            if (u !== t && u.rig.root.visible) {
              let ax = t.pos.x - u.pos.x, az = t.pos.z - u.pos.z, aq = Math.hypot(ax, az);
              aq < 0.7 && aq > 1e-3 && ((t.pos.x += (ax / aq) * (0.7 - aq) * 0.5), (t.pos.z += (az / aq) * (0.7 - aq) * 0.5));
            }
        }
        (t.rig.root.position.copy(t.pos), (t.rig.root.position.y = t.rig.puppy ? b4(t.pos.x,t.pos.z) : x4(t.pos, t.rig.yaw, b4)));
        {
          let c = t,
            l = go(t.pos.x, t.pos.z);
          ((c.wade = (c.wade ?? 0) + (l - (c.wade ?? 0)) * Math.min(1, i * 6)),
            (t.rig.root.position.y -= c.wade),
            (t.rig.ccsSwimD = c.wade),   // v214: เพื่อนว่ายน้ำท่าเดียวกับน้อง (ลอยตัว หัวพ้นน้ำ) — เดิมเดินจมลงไปทั้งหัว
            l > 0.12 &&
              t.spd > 0.6 &&
              (c.wetT = (c.wetT ?? 0) - i) < 0 &&
              ((c.wetT = 0.35), tl.burst(t.pos.clone(), dE(t.pos), 0.45)));
        }
        (hT(t.rig, i, t.spd > 0.3, !1, !1), Qi(t.rig, i, t.spd, t.dir));
      }));
  }
  function gb(i) {
    let e = z.comps ?? [],
      t = T1.map(
        (n, s) =>
          n.need && !n.need() ? "" :
          `<div class="row" data-dk="dog:${n.key}"><span class="ic">${n.pic ? `<img class="shoppic" src="${ccsUiPic(n.pic)}" alt="">` : ((n.make && ccsThumb("dog:" + n.key, n.make)) || n.icon)}</span><div><b>${n.name}</b><small>${n.price} 💰 \xB7 ${n.note}</small></div><button data-dog="${s}" ${z.money < n.price || e.length >= w1 ? "disabled" : ""}>รับเลี้ยง</button></div>`,
      ).join("");
    ccsBzNext = { links: ccsBzPetLinks("adopt") };   // v335: ร้านเต็มจอ
    (Gi(
      "ร้านสัตว์เลี้ยง 🐶",
      `<p class="note">💰 ${z.money} \xB7 เพื่อนของน้องตอนนี้ ${e.length}/${w1} ตัว</p>${Pr.map((q, s) => `<div class="row" data-dk="pal:${q.sale?.key ?? ""}"><span class="ic">${q.sale?.icon ?? "🐶"}</span><div><b>${q.sale?.name ?? "เพื่อน"}</b><small>ตอนนี้: ${ccsCompMode(s) === "h" ? "🏠 เฝ้าบ้าน" : "🐾 เดินตาม"}</small></div><button data-cmode="${s}">${ccsCompMode(s) === "h" ? "🐾 ให้เดินตาม" : "🏠 ให้เฝ้าบ้าน"}</button></div>`).join("")}${t}<button class="catbtn" id="toCatFood">🐱 ซื้ออาหารแมว</button><button class="catbtn" id="toToys">🧸 ดูของเล่น ตุ๊กตา ขนม</button>`,
    ),
      document.querySelectorAll("[data-dog]").forEach((n) =>
        n.addEventListener("click", () => {
          (Jk(T1[+n.dataset.dog]), gb(i));
        }),
      ),
      document.querySelectorAll("[data-cmode]").forEach((n) => n.addEventListener("click", () => (ccsCompSet(+n.dataset.cmode, ccsCompMode(+n.dataset.cmode) === "h" ? "f" : "h"), gb(i)))),
      document.getElementById("toCatFood")?.addEventListener("click",()=>ccsCatFoodShop(()=>gb(i))),
      document.getElementById("toToys")?.addEventListener("click", () => v1(i, !0)));
  }
  var ccsMartEmo = {
    kibble: "🥣", can: "🥫", salmon: "🐟", chick: "🐣", "dk:bento": "🍱", "dk:ramen": "🍜", "dk:chips": "🍟", "dk:bread": "🍞", "dk:milk": "🥛",
    "dk:sushi": "🍣", "dk:icecream": "🍨", "dk:sandw": "🥪", "dk:cookie": "🍪", "dk:seafood": "🍤", "dk:kitkat": "🍫",
    "dk:sausage": "🌭", "dk:roastchk": "🐔",
  };
  function v1(i, e = !1) {
    if (i.def.id === "petshop" && !e) return gb(i);
    let t = g4(i.def.id),
      n = z.hats ?? [],
      s = t
        .map((a, c) => {
          let l = a.label.match(/^(.*?)\s*((?:\p{Extended_Pictographic}|‍|️)+)\s*(?:\((.*)\))?\s*$/u),
            h = l ? l[1] : a.label,
            f = l ? l[2] : "🛒",
            d = l?.[3] ?? "",
            u = a.key.startsWith("hat:") ? a.key.slice(4) : "",
            tl = a.key.startsWith("tool:") && !!z.tools?.[a.key.slice(5)],
            p = (!!u && n.includes(u)) || tl,
            m = tl ? "มีแล้ว" : p ? (pb(u) ? "ถอด" : "ใส่") : "ซื้อ";
          // v185: ถูกจังมาร์ท — ใช้ emoji อาหารแทนภาพเรนเดอร์ตัวเล็กสำหรับของที่มี emoji ตรงตัว (ไม่ซ้ำกันในเมนู)
          if (i.def.id === "grocery" && ccsHasMarketFood(a.key)) {
            f = ccsThumb("w:" + a.key, () => ccsMarketFood(a.key)) || f;
            if (ccsMartEmo[a.key] && !ccsShopPic(a.key)) h = ccsMartEmo[a.key] + " " + h;
          } else ccsMartEmo[a.key] ? (f = `<span class="emo">${ccsMartEmo[a.key]}</span>`) : (a.thumb || a.make) && (f = ccsThumb("w:" + a.key, a.thumb || a.make) || f);
          ccsShopPic(a.key) && (f = `<img class="shoppic" src="${ccsShopPic(a.key)}" alt="">`);   // v280: ภาพวาดเมนูร้าน
          // v284: ร้านถูกจัง! ของกิน → 2 ปุ่มชัด ๆ “กินเลย” / “เข้าเป้” · ของที่ใช้ทำอาหารได้มีป้าย 🍳
          if (i.def.id === "grocery" && !p && ccsItemKind(a.key) === "food") {
            let dis = z.money < a.price ? "disabled" : "", ck = ccsRecipesUsing(a.key);
            return `<div class="row" data-dk="${a.key}"><span class="ic">${f}</span><div><b>${h}</b><small>${a.price} 💰${d ? " \xB7 " + d : ""}</small>${ck ? `<small class="ckuse"><img class='ckic' src='ui/ck_tomatoegg.webp' alt=''> ใช้ทำ: ${ck}</small>` : ""}</div><button data-ware="${c}" data-ask="1" ${dis}>ซื้อ</button></div>`;   // v297: ปุ่มเดียว กดแล้วค่อยเลือก กินเลย / เก็บเข้าเป้
          }
          return `<div class="row" data-dk="${a.key}"><span class="ic">${f}</span><div><b>${h}</b><small>${p ? "✅ มีแล้ว" : a.price + " 💰"}${d ? " \xB7 " + d : ""}</small></div><button data-ware="${c}" ${(!p && z.money < a.price) || tl ? "disabled" : ""}>${m}</button></div>`;
        })
        .join(""),
      o =
        i.def.id === "groom" && mr()
          ? `<button class="catbtn" id="toCat">📖 แคตตาล็อกแต่งตัวน่ารัก (หมวก ${Qk.hat} แบบ \xB7 แว่น \xB7 หนวด)</button>`
          : "",
      r = i.def.id === "grocery" ? _T("grocery") : "",
      tb = i.def.id === "grocery" ? ccsMiniRowsHTML() + `<p class="note ckhint">กด “ซื้อ” แล้วเลือก 🍽️ กินเลย หรือ 🎒 เก็บเข้าเป้ (ของที่มีป้าย <img class='ckic' src='ui/ck_tomatoegg.webp' alt=''> เอาไปทำอาหารที่ครัวในบ้านได้)</p>` : "";
    ccsBzNext = { links: i.def.id === "petshop" ? ccsBzPetLinks("toys") : i.def.id === "groom" ? ccsBzGroomLinks("shop") : [] };   // v335: ร้านเต็มจอ
    (Gi(`${i.def.name} 🛍`, `<p class="note">💰 ${z.money}</p>${tb}${o}${s}${r}`),
      document.querySelectorAll("[data-mini]").forEach((b) => b.addEventListener("click", () => ccsMiniStart(b.dataset.mini))),
      r && ST(i.inside.keeperSpot, () => v1(i)),
      document.getElementById("toCat")?.addEventListener("click", () => {
        (ke("pop"), OE());
      }),
      document.querySelectorAll("[data-ware]").forEach((a) =>
        a.addEventListener("click", () => {
          let c = t[+a.dataset.ware];
          if (a.dataset.ask) return void ccsBuyAsk(c, (how) => {
            ccsBuyHow = how;
            try { P1({ key: c.key, label: c.label, price: c.price }); } finally { ccsBuyHow = null; }
            v1(i, e);
          }, () => v1(i, e));
          ccsBuyHow = a.dataset.how ?? null;
          try { P1({ key: c.key, label: c.label, price: c.price }); } finally { ccsBuyHow = null; }
          ( c.key === "bath" && ccsBath ? qs() : c.key === "mag" && ccsMagOpen ? ((ccsMagOpen = !1), ccsMagPanel(() => v1(i, e))) : v1(i, e)); // v204: อาบน้ำ → ปิดเมนูแล้วตัดไปที่อ่างเลย · v105: ซื้อแล้วอยู่หน้าเดิม (ไม่เด้งกลับหน้ารับเลี้ยง)
        }),
      ));
  }
  var Qk = { hat: 59 },
    qc = "Hat";
  function OE() {
    let i = [
        ["Hat", "🎩 หมวก"],
        ["Glasses", "👓 แว่น"],
        ["face", "🥸 หน้า"],
        ["neck", "🦮 ปลอกคอ/ผ้ากันเปื้อน"],
        ["body", "👕 เสื้อ"],
        ["feet", "👟 รองเท้า"],
      ],
      e = z.hats ?? [],
      t = ["neck", "body", "feet"].includes(qc)
        ? R0.filter((s) => s.slot === qc && !s.q).map((s) => ({
            k: `dw:${s.key}`,
            n: s.key,
            l: s.name,
            ic: s.img ? `<img class="shoppic" src="ui/${s.img}.webp" alt="${s.icon}">` : s.icon,   // v325
            pr: s.price,
          }))
        : KE.filter(([s]) => !(typeof CCS_NOSHOP != "undefined" && CCS_NOSHOP.has(s)) && (
            qc === "face"
              ? ub(s) === "face" || s.startsWith("Bandage") || s.startsWith("Headphones")
              : s.startsWith(qc)),
          ).map(([s, o, r, a]) => ({ k: `cc:${s}`, n: s, l: o, ic: r, pr: a })),
      n = t
        .map((s, o) => {
          let r = WA || e.includes(s.k);
          let ic = s.k.startsWith("cc:")
            ? ccsThumb(s.k, () => r0(s.n, Ok(s.n), ub(s.n) === "head" ? "bottom" : "center"))
            : s.k.startsWith("dw:") && R0.find((a) => a.key === s.n)?.slot === "neck" && !R0.find((a) => a.key === s.n).img
              ? ccsThumb(s.k, () => Bk(R0.find((a) => a.key === s.n)))
              : "";
          return `<div class="row" data-dk="${s.k}"><span class="ic">${ic || s.ic}</span><div><b>${s.l}</b><small>${r ? "มีแล้ว \xB7 ใส่ได้ที่ตู้เสื้อผ้า" : s.pr + " 💰"}${A0(s.k) ? " \xB7 " + A0(s.k) : ""}</small></div><button data-cat="${o}">${r ? (pb(s.k) ? "ถอด" : "ใส่") : "ซื้อ"}</button></div>`;
        })
        .join("");
    ccsBzNext = { links: ccsBzGroomLinks(qc) };   // v335: แคตตาล็อกเป็นแท็บของร้านอาบน้ำตัดขน
    (Gi(
      "อาบน้ำตัดขน",
      `<div class="tabs wtabs">${i.map(([s, o]) => `<button data-ctab="${s}" class="${s === qc ? "on" : ""}">${o}</button>`).join("")}</div><p class="note">💰 ${z.money} \xB7 ซื้อแล้วไปแต่งที่ตู้เสื้อผ้า (ปุ่ม 👗) ได้ทุกเมื่อ</p>${n}`,
    ),
      document.querySelectorAll("[data-ctab]").forEach((s) =>
        s.addEventListener("click", () => {
          ((qc = s.dataset.ctab), OE());
        }),
      ),
      document.querySelectorAll("[data-cat]").forEach((s) =>
        s.addEventListener("click", () => {
          let o = t[+s.dataset.cat];
          (WA || (z.hats ?? []).includes(o.k) ? (vd(o.k, !0), ke("pop")) : P1({ key: `hat:${o.k}`, label: o.l, price: o.pr }),
            OE());
        }),
      ));
  }
  function P1(i) {
    if (i.key.startsWith("hat:")) {
      let t = i.key.slice(4);
      if ((z.hats ?? (z.hats = [])).includes(t)) {
        (vd(t), ke("pop"), _t(z));
        return;
      }
    }
    if (i.key.startsWith("tool:") && z.tools[i.key.slice(5)]) {
      De(
        "มีของวิเศษชิ้นนี้แล้ว ✨",
        1800,
      );
      return;
    }
    if (i.key.startsWith("cab:") && ccsCabN() >= +i.key.slice(4)) {
      De("มีตู้ใบนี้แล้ว 🗄️", 1800);
      return;
    }
    if (!ccsBuyRoomOK(i.key)) return;   // v293: ของที่เข้าเป้ต้องมีช่องว่างก่อนจ่ายเงิน
    if (i.key === "chick" && z.chickens >= 4) {
      De("เล้าเต็มแล้ว (4 ตัว)", 1800);
      return;
    }
    if (z.money < i.price) {
      (ke("nope"),
        De(
          `เงินไม่พอ ต้องใช้ ${i.price} 💰`,
          1800,
        ));
      return;
    }
    z.money -= i.price;
    {
      let t = Math.floor(i.price * RC());
      t > 0 &&
        ((z.money += t),
        rt(
          `💖 ส่วนลดเสน่ห์ -${t}💰`,
          Le[0].pos.clone().setY(2.4),
        ));
    }
    Ai("buy");
    let e = i.key;
    ccsDogItemBuy(e, i.label) || ccsItemFx(e);
    ccsV280After(e);   // v280: คำอธิบายของใหม่ + เกร็ดความรู้ครั้งแรก · v194: ของกิน/ของเล่นของน้อง → คาบออกมาวางกิน/กัดเล่น หรือเก็บใส่เป้
    (ke("coin"), rt(`-${i.price}💰`, Le[0].pos, "cool"), Ei(), _t(z));
  }
  // v194: ผลของไอเทมที่ซื้อ (แยกออกมา เพื่อให้ใช้ทีหลังได้ตอนน้องกิน/เล่นจริง)
  function ccsItemFx(e) {
    if (e.startsWith("seed:")) {
      ((z.inv[e] = (z.inv[e] ?? 0) + 1), (Fn = e));
      let t = so(e.slice(5));
      t.season !== z.season &&
        De(
          `${t.name} ปลูกได้${Us[t.season].name}นะ เก็บไว้ก่อนได้`,
          2400,
        );
    } else if (e === "snack") ((z.energy = Math.min(100, z.energy + 40)), mi(15, 0));
    else if (e === "kibble") mi(60, 0);
    else if (s1[e]) {
      let t = "food:" + e;
      ((z.inv[t] = (z.inv[t] ?? 0) + 1), (Fn = t), Ei());
      let n = bi.foodSeen ?? (bi.foodSeen = []),
        s = ti(t);
      n.includes(e)
        ? De(
            `${s.icon} เก็บ${s.name}ไว้เป็นของฝากชาวเมือง (หมากินไม่ได้)`,
            2200,
          )
        : (n.push(e),
          Ai("care"),
          Rs(5, Le[0]),
          Gi(
            "ของคน ไม่ใช่ของน้อง 🐾",
            `<div class="care"><div class="big">${s.icon}</div><h3>${s.name} เก็บไว้เป็นของฝากนะ</h3><p>${s1[e]}</p><p class="note">🎁 เลือกในกระเป๋าแล้วเดินไปหาชาวเมือง กดให้ของฝาก ได้ใจ ♥ เพิ่ม</p></div>${K4}<button class="bigbtn" id="careOk">เข้าใจแล้ว (+5 EXP)</button>`,
          ),
          it("careOk").addEventListener("click", qs));
    } else if (o6[e]) {
      let [t, n, s] = o6[e];
      (mi(t, n), s && (z.energy = Math.min(100, z.energy + s)), s6[e] && De(`😋 ${s6[e]}`, 2200), ccsV280Eat(e));
    } else if (e.startsWith("cab:")) {
      ((z.cabinets = +e.slice(4)), H1(), ke("heart"), _t(z));
      De(`🗄️ ได้ตู้โชว์ใบที่ ${z.cabinets} แล้ว! วางไว้ผนังเดียวกับตู้เดิมในบ้าน`, 2800);
    } else
      e.startsWith("plush:")
        ? ((z.plush ?? (z.plush = [])).push(e.slice(6)),
          H1(),
          De(
            `🧸 ได้ตุ๊กตา${Rp[e.slice(6)] ?? ""} · ${ccsPlushNote(e.slice(6))}`,
            2400,
          ))
        : ccsToys2Fx(e)
          ? 0
          : e === "toy:squeak"
          ? ((z.energy = Math.min(100, z.energy + 15)), (j.score += 5), ccsBondAdd(3, "play"), De("🦴 บีบดังปี๊บ ๆ น้องกัดเล่นตื่นเต้นใหญ่! +15💪 ผูกพัน +3", 1800))
          : e === "toy:ball"
          ? ((z.energy = Math.min(100, z.energy + 15)),
            (j.score += 5),
            De("🎾 กัดเล่นสนุกมาก!", 1600))
          : e === "toy:rope"
            ? ((z.energy = Math.min(100, z.energy + 10)),
              (j.score += 5),
              De(
                "🪢 ดึงเชือกแข่งกัน ฟันสะอาดด้วย!",
                1600,
              ))
            : e === "treat"
              ? (mi(20, 0), (z.energy = Math.min(100, z.energy + 10)))
              : e === "beef"
                ? mi(70, 0)
                : e === "chicken"
                  ? mi(50, 0)
                  : e === "salmon"
                    ? (mi(55, 0), (z.energy = Math.min(100, z.energy + 10)))
                    : e === "can"
                      ? (mi(40, 0), (z.energy = Math.min(100, z.energy + 20)))
                      : e === "water"
                        ? mi(0, 70)
                        : e === "fruit"
                          ? mi(35, 20)
                          : e === "chew"
                            ? (z.energy = Math.min(100, z.energy + 50))
                            : e === "vitamin"
                              ? (z.energy = Math.min(100, z.energy + 30))
                              : e === "checkup"
                                ? (z.energy = 100)
                                : e === "vaccine"
                                ? (ccsVaccShot(), 0)
                                : e === "bath" && ccsBathStart()
                                  ? 0
                                  : e === "bath"
                                  ? ((z.energy = Math.min(100, z.energy + 60)),
                                    (z.clean = 100),
                                    rt(
                                      "🫧 สะอาดหอมฟุ้ง!",
                                      Le[0]?.pos.clone().setY(1.4) ?? new H(),
                                      "cool",
                                    ))
                                  : e === "brush"
                                    ? ((z.energy = Math.min(100, z.energy + 20)),
                                      (z.clean = Math.min(100, (z.clean ?? 100) + 25)))
                                    : e === "chick"
                                      ? ((z.chickens += 1),
                                        wd(),
                                        De(
                                          "ลูกไก่ไปอยู่ที่เล้าข้างฟาร์มแล้ว 🐣",
                                          2200,
                                        ))
                                      : e.startsWith("tool:")
                                        ? ((z.tools[e.slice(5)] = !0),
                                          De(
                                            "ได้ของวิเศษแล้ว! ✨",
                                            2e3,
                                          ))
                                        : e.startsWith("hat:") &&
                                          ((z.hats ?? (z.hats = [])).push(e.slice(4)),
                                          vd(e.slice(4), !0),
                                          De(
                                            "ใส่ให้น้องแล้ว น่ารักมาก! 💕 (ถอด/เปลี่ยนได้ที่ปุ่ม 👗)",
                                            2400,
                                          ));
  }
  function eP() {
    let i = es
      .map((e, t) => {
        let n = z.hearts[t];
        return `<div class="row"><span class="ic">${e.face}</span><div><b>${e.name}</b><small>${z.hearts[t] >= 3 ? `ชอบ ${ti(e.like).icon} ${ti(e.like).name}` : "ยังไม่รู้ว่าชอบอะไร"}</small></div><span class="hearts">${"♥".repeat(Math.ceil(n / 2))}<i>${"♥".repeat(5 - Math.ceil(n / 2))}</i></span></div>`;
      })
      .join("");
    (Gi(
      "เพื่อนในเมือง 👥",
      `${i}<p class="note">คุยทุกวัน +1♥ \xB7 ให้ของ +1♥ \xB7 ของโปรด +3♥<br>🎁 วิธีให้ของ: เลือกของในกระเป๋าแถบล่างให้ขึ้นกรอบ (มือถือ: แตะ · คีย์บอร์ด: เลข 1-9 หรือ Z/X · จอย: D-pad ◀▶, ▼ ยกเลิก) แล้วเดินไปใกล้เพื่อน กดปุ่ม “🎁 ให้…” (F/Enter หรือ Ⓐ)</p><button class="reset" id="resetSave">เริ่มฟาร์มใหม่</button>`,
    ),
      it("resetSave").addEventListener("click", () => {
        (DM(), location.reload());
      }));
  }
  function AT(i) {
    // v272: อากาศรายวันจากพยากรณ์ (กำหนดแน่นอนตามวัน)
    const wx = ccsWxToday();
    z.rainToday = wx.rain;
    co.schedule(wx.rain, (z.day * 0.618 + z.season * 0.37 + z.year * 0.11) % 1);
    ccsWxApplyPlan(wx);
  }
  function ccsAdvanceClock(seconds) {
    if (ccsTimeHold) return;   // v273: แอดมินหยุดเวลา
    j.time+=seconds/900;
    while(j.time>=1){
      j.time-=1;
      z.fresh=Math.max(0,(z.fresh??0)-1);
      ccsNewDay();
    }
  }
  function ccsNewDay() {
    let e = Object.entries(z.ship).reduce((o, [r, a]) => o + ti(r).sell * a, 0);
    ((z.money += e), (z.ship = {}));
    for (let o of z.tiles)
      (o.crop && !o.dead && o.watered && o.growth < so(o.crop).days && (o.growth += 1), (o.watered = !1));
    ((z.day += 1), St && !St.done && RE(), (St = null), ab());
    if (z.day > PM) {
      ((z.day = 1), (z.season = (z.season + 1) % 3), z.season === 0 && (z.year += 1));
      for (let o of z.tiles) o.crop && so(o.crop).season !== z.season && (o.dead = !0);
    }
    if (((z.rainToday = ccsWxToday().rain), z.rainToday))
      for (let o of z.tiles) o.crop && (o.watered = !0);
    (AT(z.rainToday), (z.talked = z.talked.map(() => 0)), (z.gifted = z.gifted.map(() => 0)));
    let n = Math.min(z.fed, z.chickens);
    ((z.eggs += n), (z.fed = 0));
    if(z.hatch){z.hatch=0;z.chickens=Math.min(4,z.chickens+1);}
    z.eggUse={};
    chowMidnight();
    wd();Dk();k1();Ei();
    if(e)ke("coin");
    _t(z);
  }
  setInterval(() => {
    j.started && ((z.score = j.score), (z.bones = j.bones), _t(z));
  }, 8e3);
  var la = null,
    eE = null,
    o4 = null,
    jp = !1;
  async function R1(i) {
    let e = _i();
    if (e) {
      if (!i) {
        (la?.stop(), (la = null));
        return;
      }
      if (!la) {
        if (!eE) {
          if (jp) return;
          jp = !0;
          try {
            let t = window,
              n;
            if (t.__MP3) {
              let s = atob(t.__MP3),
                o = new Uint8Array(s.length);
              for (let r = 0; r < s.length; r++) o[r] = s.charCodeAt(r);
              n = o.buffer;
            } else n = await (await fetch(nb("showa_night.mp3"))).arrayBuffer();
            eE = await e.decodeAudioData(n);
            // v115: ตัดช่วงเฟดจบ + เงียบท้ายเพลงออก วนต่อเนื่องแบบลงจังหวะ (85 BPM, ห้องละ 2.823 วิ)
            // ช่วงท้าย 137.28 วิ มีท่อนเดียวกับ 35.64 วิ (ห่างกัน 36 ห้อง) → กระโดดกลับไป 35.64 พร้อมผสมเสียงรอยต่อ 0.35 วิ
            try {
              let s = eE.sampleRate,
                o = Math.round(35.64 * s),
                r = Math.round(137.28 * s),
                a = Math.round(0.35 * s);
              if (r < eE.length && o > a) {
                for (let c = 0; c < eE.numberOfChannels; c++) {
                  let l = eE.getChannelData(c);
                  for (let h = 0; h < a; h++) {
                    let f = h / a;
                    l[r - a + h] = l[r - a + h] * Math.cos(f * Math.PI * 0.5) + l[o - a + h] * Math.sin(f * Math.PI * 0.5);
                  }
                }
                eE.ccsLoop = [o / s, r / s];
              }
            } catch (s) {
              console.warn("bgm loop", s);
            }
          } catch (t) {
            (console.warn("bgm", t), (jp = !1));
            return;
          }
          if (((jp = !1), !z.music)) return;
        }
        (o4 ??
          (o4 = (() => {
            let t = e.createGain();
            return ((t.gain.value = 0.42), t.connect(e.destination), t);
          })()),
          (la = e.createBufferSource()),
          (la.buffer = eE),
          (la.loop = !0),
          eE.ccsLoop && ((la.loopStart = eE.ccsLoop[0]), (la.loopEnd = eE.ccsLoop[1])),
          la.connect(o4),
          la.start());
      }
    }
  }
  var e1 = null,
    NE = 0;
  function Ln(i, e) {
    ((e1 = i), (NE = performance.now()+readingMs348(e)), (cd.innerHTML = emoHTML(emoMood(e))), cd.classList.add("on"));
    floatSize348(cd);
    ccsCloudBubble(cd);   // v294: กรอบก้อนเมฆการ์ตูนตามขนาดข้อความ
    let t = [
        ...y0.map((o) => o.rig).filter((o) => !!o),
        ...zn.map((o) => o.keeper),
        ...wi.map((o) => o.rig),
        ...Nn.map((o) => o.rig),
      ],
      n = null,
      s = 2.2;
    for (let o of t) {
      let r = Math.hypot(o.root.position.x - i.x, o.root.position.z - i.z);
      r < s && ((s = r), (n = o));
    }
    n && Zg(n, Math.min(4, 0.9 + e.length * 0.06));
    // v281: ลูกศรชี้ลงหัวคนพูดพอดี — วัดความสูงหัวจริงของตัวละคร (เก็บไว้ ไม่วัดซ้ำ) แล้วตามตัวไปถ้าเดิน
    ccsTalkRig = n;
    n && ccsHeadTop(n);
  }
  function ccsHeadTop(rig) {
    let r = rig?.root;
    if (!r) return 1.8;
    if (r.userData.talkTop === void 0) {
      try {
        r.updateWorldMatrix(!0, !0);
        let bx = new mt().setFromObject(r), top = bx.max.y - r.getWorldPosition(new H()).y;
        r.userData.talkTop = isFinite(top) && top > 0.4 && top < 4 ? top : 1.8;
      } catch (err) { r.userData.talkTop = 1.8; }
    }
    return r.userData.talkTop;
  }
  var ccsTalkRig = null;
  var f0 = [];
  function tP(i, e, t = 4) {
    let n = f0.find((s) => s.who === i) ?? f0.find((s) => s.t <= 0);
    if (!n)
      if (f0.length >= 4) n = f0.reduce((s, o) => (o.t < s.t ? o : s));
      else {
        let s = document.createElement("div");
        ((s.className = "fbub"), document.body.appendChild(s), (n = { el: s, who: null, t: 0 }), f0.push(n));
      }
    ((n.who = i),
      (n.t = Math.min(t, readingMs348(e) / 1000)),
      (n.el.innerHTML = emoHTML(emoMood(e))),
      floatSize348(n.el),
      n.el.classList.add("on"),
      Zg(i.rig, Math.min(4, 0.9 + e.length * 0.06)));
  }
  function nP(i) {
    for (let e of f0) {
      if (e.t <= 0) continue;
      if (((e.t -= i), e.t <= 0 || !e.who)) {
        e.el.classList.remove("on");
        continue;
      }
      let wr = e.who.rig?.root, t = (wr ? wr.getWorldPosition(new H()).add(new H(0, ccsHeadTop(e.who.rig) + 0.12, 0)) : e.who.pos.clone().setY(2.1)).project(Lt),
        n = t.z < 1 && Math.abs(t.x) < 1.1 && Math.abs(t.y) < 1.1;
      ((e.el.style.left = `${(t.x * 0.5 + 0.5) * innerWidth}px`),
        (e.el.style.top = `${(-t.y * 0.5 + 0.5) * innerHeight}px`),
        e.el.classList.toggle("on", n && e.t > 0.3));
    }
  }
  function r4() {
    if (!e1) return;
    if (performance.now() >= NE) {
      (cd.classList.remove("on"), (e1 = null));
      return;
    }
    let i = ccsTalkRig?.root
      ? ccsTalkRig.root.getWorldPosition(new H()).add(new H(0, ccsHeadTop(ccsTalkRig) + 0.12, 0)).project(Lt)
      : e1.clone().setY(b4(e1.x, e1.z) + 1.95).project(Lt);
    ((cd.style.left = `${(i.x * 0.5 + 0.5) * innerWidth}px`), (cd.style.top = `${(-i.y * 0.5 + 0.5) * innerHeight}px`));
  }
  var tE = 0;
  function a4(i) {
    if (((tE -= 1), tE > 0)) return;
    ((tE = 6),
      (fa.score.textContent = String(j.score)),
      (fa.bones.textContent = String(j.bones)),
      (fa.friends.textContent = `${z.hearts.filter((n) => n >= 4).length}`),
      (fa.money.textContent = ccsMoneyTxt()),
      (fa.date.innerHTML = `<span class="ds">· Day </span>${z.day}`));
    let e = B4.width,
      t = e / (E0 * 2.2);
    (Vt.clearRect(0, 0, e, e),
      Vt.save(),
      Vt.translate(e / 2, e / 2),
      Vt.rotate(j.yaw),
      (Vt.fillStyle = "#8FD064"),
      Vt.beginPath(),
      Vt.arc(0, 0, E0 * t, 0, Math.PI * 2),
      Vt.fill(),
      (Vt.fillStyle = "#F3E3C8"),
      Vt.fillRect(-55 * t, -vn * t, 110 * t, vn * 2 * t),
      Vt.fillRect(-49 * t, -12 * t, 6 * t, 60 * t),
      Vt.fillRect(27 * t, -42 * t, 6 * t, 40 * t),
      (Vt.fillStyle = "#5CC8F5"),
      Vt.beginPath(),
      Vt.arc(-46 * t, 40 * t, 7 * t, 0, Math.PI * 2),
      Vt.fill(),
      (Vt.fillStyle = "#B5338A"));
    for (let n of pt) Vt.fillRect((n.x - n.hw) * t, (n.z - n.hd) * t, n.hw * 2 * t, n.hd * 2 * t);
    ccsBoxMap(Vt, t);   // v181: กระบะทราย
    for (let n of Le.slice(1))
      ((Vt.fillStyle = n.found ? "#F28C28" : "#fff"),
        Vt.beginPath(),
        Vt.arc(n.pos.x * t, n.pos.z * t, 3.2, 0, Math.PI * 2),
        Vt.fill(),
        (Vt.strokeStyle = "#241C15"),
        (Vt.lineWidth = 1.2),
        Vt.stroke(),
        n.found ||
          ((Vt.fillStyle = "#241C15"),
          (Vt.font = "bold 7px Mitr,sans-serif"),
          Vt.fillText("?", n.pos.x * t - 2, n.pos.z * t + 2.5)));
    (Vt.translate(i.pos.x * t, i.pos.z * t),
      Vt.rotate(-j.yaw),
      (Vt.fillStyle = "#E2463F"),
      Vt.beginPath(),
      Vt.moveTo(0, -6),
      Vt.lineTo(4.5, 4),
      Vt.lineTo(-4.5, 4),
      Vt.closePath(),
      Vt.fill(),
      Vt.stroke(),
      Vt.restore());
  }
  function ccsLoading(percent) {
    it("sceneLoading").value = percent;
    it("scenePercent").textContent = percent + "%";
  }
  (async () => {
    (j.time = Number.isFinite(z.clock) && z.clock >= 0 && z.clock < 1 ? z.clock : .25,
      G4(j.time),
      await D4,
      ccsLoading(5),
      await (async () => {
        const assets = [
          Promise.race([
            Promise.all(
              ["700 64px Mitr", "600 64px Mitr", "500 64px Mitr"].map((n) => document.fonts.load(n, "ก ChowChow")),
            ).catch(() => null),
            new Promise((n) => setTimeout(n, 5e3)),
          ]),
          $g(Zt("animals")),
          Po(Zt("hen"))
            .then((n) => {
              LE = n.scene;
            })
            .catch(() => null),
          Dy(Zt("cute")),
          bn(Zt("food")),
          bn(Zt("food2")),
          bn(Zt("furniture")),
          bn(Zt("claw")),
          bn(Zt("fantasy")),
          bn(Zt("trees")),
          bn(Zt("fountain")),
          bn(Zt("market")),
          bn(Zt("roast")),
          bn(Zt("breads")),
          bn(Zt("breadrack")),
          bn(Zt("city")),
          bn(Zt("city2")),
          bn(Zt("beach")),
          bn(Zt("dogbed")),
          bn(Zt("beachkit")),
          bn(Zt("r25")),
          bn(Zt("r27")),
          bn(Zt("r28")),
          bn(Zt("r31")),
          bn(Zt("r34")),
          bn(Zt("r56")),
          bn(Zt("r56b")),
          bn(Zt("r81")),
          bn(Zt("r82")),
          bn(Zt("r93")),
          bn(Zt("r102")),
          bn(Zt("r104")),
          bn(Zt("r105")),
          bn(Zt("r109")),
          bn(Zt("r111")),
          bn(Zt("r112")),
          $g(Zt("horse2")),
          QM(Zt("fish"), null),   // v295: โลมาตัวเก่าที่กระโดดวนเอาออก (ใช้ฝูงโลมาปากขวดตัวใหม่ในระบบวาฬแทน)
          ccsCoastalDecorLoad(),
        ];
        let finished = 0;
        await Promise.all(assets.map(asset => Promise.resolve(asset).finally(() => {
          ccsLoading(5 + Math.floor(++finished * 68 / assets.length));
        })));
      })(),
      nM(ze, je),
      (sE = e6(K, tl)),
      IA(),
      wA(),
      TA(),
      RA(),
      ccsLoading(81),
      await Promise.all([VA(),ccsCoasterReady]),
      ccsLoading(90));
    {
      let n = zn.find((s) => s.def.id === "petshop");
      n && $k(n.inside);
    }
    gT = new Pp(K, ET);
    let i = (n) =>
        marketReserve(n) || inGarden(n, 1.2) ||
        (Math.abs(n.x - xt.x) < 2.4 && n.z < -Mt + 1 && n.z > xt.z + td / 2) ||
        eb(n, 1) ||
        Math.abs(n.z) < Mt + 0.6 ||
        (Math.abs(n.x + 46) < 3.5 && n.z > -12 && n.z < 48) ||
        (Math.abs(n.x + 49.2) < 1.6 && Math.abs(n.z - 28.1) < 2) ||
        (Math.abs(n.x - 30) < 3.5 && n.z < -2 && n.z > -42) ||
        Math.hypot(n.x - 48, n.z) < 12.5 ||
        Math.hypot(n.x + 46, n.z - 40) < 8 ||
        (n.x > -32 && n.x < -4 && n.z > 14 && n.z < 35.5) ||
        Math.hypot(n.x - fn.x, n.z - fn.z) < 4.2 ||
        Math.hypot(n.x - ni.x, n.z - ni.z) < 4.2 ||
        Math.hypot(n.x - kn.x, n.z - kn.z) < 9.2 ||
        Math.hypot(n.x - Hr.x, n.z - Hr.z) < 4.5 ||
        (Math.abs(n.z) < Mt + 0.4 && Math.abs(n.x) < 64) ||
        (n.z < -vn && n.z > -16 && n.x > -40 && n.x < 28) ||
        (Math.abs(n.x - Ut.x) < 7.5 && Math.abs(n.z - Ut.z) < 7) ||
        (Math.abs(n.x - Bo) < 1.6 && n.z > 0 && n.z < Ut.z + 6) ||
        (Math.abs(n.x - Ut.x) < 1.3 && n.z > 4.5 && n.z < Ut.z + 1) ||
        n.z > Ap(n.x) - 0.4 ||
        (Math.abs(n.x - Ti.x) < w0 + 0.8 && Math.abs(n.z - Ti.z) < v0 + 0.8) ||
        (Math.abs(n.x) < 2.5 && n.z > E0 - 18),
      e = Array.from({ length: 170 }, () => {
        let n = Math.random() * Math.PI * 2,
          s = Math.sqrt(Math.random()) * (E0 + 7);
        return new H(Math.cos(n) * s, 0, Math.sin(n) * s);
      }),
      t = (n) => () => {
        let s = e[Math.floor(Math.random() * e.length)],
          o = new H(s.x + (Math.random() - 0.5) * n, 0, s.z + (Math.random() - 0.5) * n);
        return Math.hypot(o.x, o.z) > E0 + 8 || ccsCoasterLand(o.x,o.z) || i(o) ? null : o;
      };
    {
      let n = kn,
        s = new be({ color: 10479871, transparent: !0, opacity: 0.9, toneMapped: !1 });
      for (let r = 0; r < 10; r++) {
        let a = (r / 10) * Math.PI * 2,
          c = new R(new we(0.12, 10, 6), s);
        ((c.scale.y = 0.4),
          c.position.set(n.x + Math.cos(a) * 6.7, 0.12, n.z + Math.sin(a) * 6.7),
          (c.visible = !1),
          K.add(c),
          al.push(c));
        let l = pd(n.x + Math.cos(a) * 6.1, n.z + Math.sin(a) * 6.1, 1.4, 0.9);
        ((l.position.y = 0.11), l.material.color.set(10479871));
      }
      let o = new En(10477823, 0, 14, 1.3);
      (o.position.set(n.x, 1.2, n.z), K.add(o), H0.push({ l: o, on: 22 }));
    }
    ((wr = OM()),
      wr.position.copy(Ti),
      K.add(wr),
      pt.push({ x: Ti.x + 0.4, z: Ti.z, hw: 0.45, hd: 0.45, low: !0 }),
      Sk(),
      vk(),
      wd(),
      k1(),
      x1(),
      ze("beach_house") || pt.push({ x: Ut.x, z: Ut.z + 2.9, hw: 2.8, hd: 2.1 }),
      pt.push({ x: Oc.x, z: Oc.z, hw: 0.9, hd: 0.7 }),
      marketWalk(),streetVending(),harborInit(),
      fk());
    ccsMeadowPlant(t(12));
    ccsChunkInst();
    firstMarketGuests();
    z.comps && (z.comps = z.comps.map((k) => (k === "chow_white" ? "chow_cream" : k === "chow_blue" ? "chow_black" : k)));
    for (let n of z.comps ?? []) BE(n, mo.clone().add(new H(0, 0, 2.6)));
    (Le[0].pos.copy(mo).add(new H(0, 0, 0.9)), (j.yaw = 0), (Le[0].dir = 0));
    for (let n of Le.slice(1)) z.found.includes(n.idx) && (n.found = !0);
    (AT(z.rainToday),
      Ei(),
      (window.__ccs = {
        v217: () => ({ life: ccsLife, ev: ccsDailyEv, bond: ccsBondAdd, lv: ccsBondLv, les: ccsLesStart, lesS: () => ccsLes, press: ccsLesPress, studio: ccsStudioStart, stuSel: ccsStuSel, stu: () => ccsStudio, soc: ccsSocStart, socS: () => ccsSoc, socEnd: ccsSocEnd, kick: ccsSocKickMe, rare: (id, p) => ccsRareSpawn(CCS_RARE.find((q) => q.id === id), p), rareObj: ccsRareObj, anim: () => ccsAnim, fest: ccsFestNow, festTok: () => ccsFestTok, festDeco: () => ccsFestDeco, come: () => ccsCome, idle: (v) => ((ccsIdleT = v), (ccsComeCD = 0)), daily: ccsDailyPanel, trick: ccsDoTrick, act: () => document.getElementById("act")?.dataset.label, pitch: () => [xt.x, xt.z, Yc, ccsZH], fo: () => fo }),
        resetCamera: ud,
        flopCfg: CCS_FLOP,
        wfx: { shake: () => ccsDoShake(Le[0]), splash: (e) => tl.burst(Le[0].pos.clone(), dE(Le[0].pos), e), t: () => ccsWT, hold: (v) => (ccsWHold = v), emit: (...a) => ccsWEmit(...a), wet: ccsWet, W: () => ccsW },
        chunk: () => [ccsChunked, ccsPerfT],
        perfInit: () => ccsChunkInst(),
        nightS: (v) => (v == null ? ccsNightS : (ccsNightS = v)),
        menuBakery: () => dd("ลุงปั้ม Bakery 🥨", DE, ni.clone().setY(2.4), "trade"),
        shopMenu: (id) => v1(zn.find((s) => s.def.id === id)),
        bzv: () => ccsBzV,
        bzDress: (slot, key) => ccsBzDressed(slot, key),
        seaBait: () => ccsSeaBait.map((b) => [b.k, +b.x.toFixed(1), +b.z.toFixed(1)]),
        baitDrop: (k) => { let p = ccsWhFeedPt(); k === "giant" && (p.z += 9); let g = ccsBaitModel(k); K.add(g); let b = { g, k, x: p.x, z: p.z, t: 0, ph: 0, call: 0 }; ccsSeaBait.push(b); ccsSeaBaitSave(); return ccsSeaBaitCall(b, !0); },
        whPos: () => ccsWh?.pods.map((p) => [p.k, p.mode, +p.m[0].pos.x.toFixed(1), +(p.m[0].pos.z - Rt).toFixed(1)]),
        iconScan: () => {   // v336: ไล่ไอคอนของทุกชิ้น (เป้/กล่อง/ร้าน) → รูปวาด / รูปเรนเดอร์ / อีโมจิ
          let L = [], cls = (h) => (/src="ui\//.test(h) ? "pic:" + (h.match(/src="ui\/([^"]+)"/)?.[1] ?? "") : /src="data:/.test(h) ? "render" : "emoji:" + h.replace(/<[^>]+>/g, "").trim());
          let add = (src, k, it) => { try { let c = { src, k, it, n: 1 }; L.push([src, k, src === "pk" ? ccsItemName(it?.l) : ccsStackName(c), cls(ccsStackIcon(c))]); } catch (e) { L.push([src, k, "?", "err"]); } };
          IM.forEach((c) => (add("inv", "seed:" + c.id), add("inv", "crop:" + c.id)));
          T3.forEach((f) => add("inv", "fish:" + f.id));
          Gc.forEach((b) => add("inv", "bug:" + b.id));
          add("inv", "egg");
          Object.keys(ccsLootDef ?? {}).forEach((k) => add("ing", k));
          Object.keys(CCS_V280_TOOLS ?? {}).forEach((k) => add("tool", k));
          let seen = new Set();
          for (let id of ["grocery", "petshop", "clinic", "groom"]) for (let w of g4(id)) if (!seen.has(w.key) && ccsItemKind(w.key)) (seen.add(w.key), add("pk", w.key, { l: w.label }));
          return L;
        },
        descOf: (k) => ccsDescOf(k),
        descScan: () => {   // v337: ไล่หาของที่ไม่มีคำบรรยาย (ร้านทุกร้าน แคตตาล็อก ของสวมใส่ทุกชิ้น)
          let miss = [], seen = new Set(), chk = (src, k, n) => { if (seen.has(k)) return; seen.add(k); ccsDescOf(k) || miss.push([src, k, n]); };
          for (let s of zn) { try { for (let w of g4(s.def.id)) chk("shop:" + s.def.id, w.key, w.label); } catch (e) {} }
          for (let [s, n] of KE) chk("catalog", "cc:" + s, n);
          for (let r of R0) chk("catalog", "dw:" + r.key, r.name);
          for (let k in _n) chk("wear", k, _n[k].name);
          return miss;
        },
        bz335: (w) => w === "grill" ? dd("ไก่ย่างป้าอู้ด 🍗", Xk, fn.clone().setY(2.2), "sell") : w === "bread" ? dd("ลุงปั้ม Bakery 🥨", DE, ni.clone().setY(2.4), "trade") : w === "sea" ? dd("ปลาสดลุงทะเล 🐟", Yk, od.clone().setY(od.y + 2.4), "beach") : w === "vend" ? ccsDrinkMachineMenu() : w === "cat" ? ccsCatFoodShop(() => gb(zn.find((s) => s.def.id === "petshop"))) : w === "cata" ? OE() : (() => { const s = harbor.stalls[w]; Le[0].pos.set(s.x, Le[0].pos.y, s.z + 1.2); harborMenu(w); })(),
        wrkP: ccsWrkP,
        leaveShop: TT,
        camGuardState: () => ({ lost: Jh, fixes: l4 }),
        save: z,
        dogs: Le,
        pets: El,
        talkDbg: { rigs: () => [...y0.map((o) => o.rig), ...zn.map((o) => o.keeper), ...wi.map((o) => o.rig), ...Nn.map((o) => o.rig)].filter(Boolean), say: (r, t) => Ln(r.root.position.clone(), t), top: (r) => ccsHeadTop(r) },
        roamDbg: { wx: () => co, prop: (n, s) => je(n, s), roam: (d, dt) => ccsRoamDog(d, Le[0], dt), adv: (dt) => (dT += dt), sig: () => db(), open: (sp) => ccsCrossingOpen(sp), free: (x, z, r) => ccsFree(x, z, r, !0), b0, vn, el },
        npcs: wi,
        claws: gl,
        pups: ml,
        state: j,
        shops: zn,
        camera: Lt,
        scene: K,
        park: () => Cr,
        wear: vd,
        cars: cl,
        balls: _d,
        home: () => Rn,
        enterHome: JE,
        album: () => ccsAlbum(),
        pk: () => ccsPK,
        pkStart: () => ccsPKStart(),
        fbMenu: () => ccsFBMenu(), enterShopId: (id) => MT(zn.find((q) => q.def.id === id)), inShop: () => !!Se, ballSim: (dt) => (JH(dt, Le[0]), xA(dt, Le[0])), fbo: () => fo, goals: () => tb, fbCrowd: () => ccsCrowd, fbCheer: (r) => ccsCrowdCheer(2.4, r), mini: (id) => ccsMiniStart(id), arc: (id) => (id === "dart" ? ccsDartGame() : id === "scoop" ? ccsScoopGame() : ccsBeaconGame(() => !1)), arcS: () => ccsArc, arcEnd: () => ccsArcEnd(1), petVend: () => ccsDrinkMachines.map((m) => [m.pos.x.toFixed(1), m.pos.z.toFixed(1)]), miniS: () => ccsMini, miniEnd: () => ccsMiniEnd(1), kitchen: () => ccsKitchen, kitchenMenu: () => ccsKitchenMenu(), pantryMigrate: () => ccsPantryMigrate(), pack: () => ccsPack(), packMenu: () => ccsPackMenu(), boxMenu: () => ccsBoxMenu("bag", 0), whaleMenu: () => ccsWhaleMenu(), rarePanel: () => ccsRarePanel(), wh: () => ccsWh, dolPlay: () => ccsDolphinPlay(), dolPod: () => ccsDolPod(), dumpWares: () => ({ shops: Object.fromEntries(["clinic", "groom", "petshop", "grocery", "catfood"].map((id) => { try { return [id, g4(id).map((a) => [a.key, a.label, a.price])]; } catch (e) { return [id, String(e)]; } })), stalls: [Xk, Yk, DE].map((L) => L.map((r) => [r.name, r.price, r.note])), dogs: T1.map((n) => [n.key, n.name, n.price, n.note]), cat: KE.map((r) => [r[0], r[1], r[3]]), dw: R0.filter((q) => !q.q).map((q) => [q.key, q.name, q.slot, q.price]), fb: CCS_FB_SHOP.map((q) => JSON.stringify(q).slice(0, 160)), rec: CCS_RECIPES.map((q) => [q.id, q.n ?? q.name]), fish: T3.map((q) => [q.id, q.name]), bugs: Gc.map((q) => [q.id, q.name]) }), bagStacks: () => ccsPackStacks().map((q) => q.src + ":" + q.k + "×" + q.n), boxStacks: () => ccsBoxStacks().map((q) => q.src + ":" + q.k), tool: (k) => ccsTool(k), gearUse: (k) => ccsGearUse(k), boxNear: () => !!ccsBoxNear(Le[0].pos), boxPos: () => Rn?.ccsBox?.pos, cook: (id) => ccsKitchenCook(id), socSim: (dt) => (ccsSocTick(dt), JH(dt, Le[0]), xA(dt, Le[0])), fb: () => ccsFB, soc: () => ccsSoc, socStart: (l) => ccsSocStart(l),
        pkInput: (k) => ccsPKInput(k),
        pkNpc: () => ccsPKNpc,
        pkTick: (d) => ccsPKTick(d, Le[0]),
        trainSt: () => Cr?.stations,
        trainStart: (k) => UH(Cr.stations.find((h) => h.id === k)),
        tr: () => ho,
        trTick: (d) => ho && ccsTRTick(Le[0], d),
        trMenu: () => ccsTRMenu(),
        bathStart: () => ccsBathStart(),
        examStart: () => ccsExamStart(),
        clinic: () => ccsClinic,
        exam: () => ccsExam,
        clinicTick: (d) => ccsClinicTick(d),
        htAdd: (k, x, zz) => { let src = ccsItemSrc(k, {}), w = new J(); src.updateMatrixWorld(!0); let bb = new mt().setFromObject(src), sz = bb.getSize(new H()), c2 = bb.getCenter(new H()); src.position.sub(c2); w.add(src); w.scale.setScalar(0.3 / Math.max(sz.x, sz.y, sz.z)); w.position.set(x, 0.12, zz); K.add(w); ccsHomeToyAdd(k, k, w, {}); return w; },
        compAct: (n, a) => { let t = Pr[n]; t.act = a; return t; },
        pad: () => ccsPadGet(),
        htList: () => ccsHomeToys,
        patStart: (n = 0) => ccsPatStart({ t: Pr[n], n }),
        pat: () => ccsPat,
        toyCarry: (i) => ccsHomeToyCarry(ccsHomeToys[i]),
        toss: () => ccsHoldToss(),
        playO: () => ccsPlay,
        holdO: () => ccsHold,
        rollers: () => ccsRollers,
        furList: () => ccsFurList,
        job: () => Ot,
        jobStart: (k) => ccsJobStart(k),
        jobBoard: () => ccsJobBoard(),
        jobBin337: (t, dx = 0.9, dz = 0) => { ccsJobGlbLoad(); let d = Le[0]; return ccsJobBin(t, d.pos.x + dx, d.pos.z + dz); }, crowd337: (a, b, c) => ringCrowd(a, b, c),
        jobAct: (p) => ccsJobAct(p ?? Le[0].pos),
        doAct: () => Ad?.(),
        actLabel: () => $c?.dataset.label,
        rackBread: (k) => ccsRackBread(k),
        foodFn: (k) => ccsFoodFn(k),
        vaccStamp: (s) => ccsVaccStamp(s ?? "💉 วัคซีน"),
        vaccBook: () => ccsVaccBook(),
        giftEat: () => ccsFreeGift && ccsGiftTake(Le[0].pos.clone()),
        gift: () => ccsFreeGift,
        leaveIn: () => Sd(null),
        v126: { dex: () => ccsDexOpen(), dexSnap: () => ccsDexOnSnap(), warp: (k) => ccsWarp(k), warpMenu: () => ccsWarpMenu(), treat: () => ccsTreatMenu(), make: (k) => ccsTreatMake(k), buff: (k) => ccsBuffOn(k), loot: (n) => ccsLootSpawn(n), wea: () => ccsWea, rain: (t) => (ccsWea.wasRain = !0, ccsWea.rbT = 0), say: (m) => ccsDogSay(m), comp: () => ccsCompToggle() },
        photos: () => ccsPhotos(),
        snap: (c) => ccsSnapSoon(c, 0),
        setOn: (k) => ccsSetOn(k),
        photoAlbum: () => ccsPhotoAlbum(),
        whales: () => ccsWh,
        po: (u) => Po(u),
        scn: () => K,
        T3: { mt, Ls, H, we, R, be, ee, re, J, r0, qe, Je, X },
        hatFit: CCS_HATFIT, glFit: CCS_GLFIT, colTilt: (v) => ((CCS_COLTILT = v), (yy = new WeakMap()), qk(Le[0].rig, Ar())), refit: () => qk(Le[0].rig, Ar()),
        shops: () => zn,
        pens: () => wT,
        petMake: (k) => {
          let t = T1.find((n) => n.key === k),
            n = t && t.make();
          return (n && (ccsLifeOn(n), K.add(n.root)), n);
        },
        qi: (r, e, t, n) => Qi(r, e, t, n),
        wthrow: (k) => ccsWhaleThrow(k),
        wtick: (d) => (ccsWhaleTick(d), ccsBaitTick(d), ccsFxTick(d)),
        bigSplash: (x, z, e) => ccsBigSplash(new H(x, 0, z), e),
        wplay: () => ccsOrcaPlay(),
        bathTick: (d) => ccsBathTick(d),
        hatTick: (d) => ccsHatTick(d),
        signTick: () => (ccsTRFieldInit(), ccsTRSignTick()),
        bathSt: () => ccsBath && { t: ccsBath.t, at: ccsBath.at, dog: Le[0].pos.clone(), jy: j.jy },
        fresh: () => ccsFresh(),
        trOpen: () => ccsTROpen(),
        freeChick: () => ccsFreeGift && { p: ccsFreeGift.p, k: ccsFreeGift.k },
        hg: (k) => ccsHG(k),
        hatShop: () => OE(),
        ghostSys: () => en,
        wearIt: (k) => vd(k, !0),
        headItems: () => Object.keys(_n).filter((k) => _n[k].slot === "head"),
        carry: (d) => ccsCarry(d),
        hold: (k) => ccsHoldStart(k, ccsPackFind(k)?.label ?? k, !0),
        holdEnd: () => (ccsHoldEnd(), ccsCarryDrop(Le[0].rig, !0)),
        stall: (n, i) => ccsStallBuy([Xk, Yk, DE][n][i]),
        stallList: (n) => [Xk, Yk, DE][n].map((a) => a.name + "|" + (a.pic ?? "") + "|" + a.icon + "|" + (a.bait ?? "")),
        place: () => ccsHoldPlace(),
        models: () => Object.keys(vp),
        thumb: (n) => ccsThumb("dbg:" + n, () => je(n, 0.3)),
        mk: (n, sz) => je(n, sz),
        menuTest: (ks) => Gi("ทดสอบรูปเมนู", ks.map((k) => `<div class="row"><span class="ic">${ccsLookHTML(k, { l: k })}</span><div>${k}</div></div>`).join("")),
        goHome: () => JE(),
        homeToys: () => (ccsHomeToys ?? []).map((t) => t.k),
        play: (i = 0) => { let t = ccsHomeToys?.[i]; t && ccsHomeToyPlay(t); return !!ccsPlay; },
        playSt: () => ccsPlay && { ph: ccsPlay.ph, n: ccsPlay.n, fly: ccsPlay.fly, inM: !!ccsPlay.inM, last: ccsPlay.last, w: ccsPlay.w.position.toArray().map((v) => +v.toFixed(2)) },
        playDo: (a) => { if (ccsPlay) ((ccsPlay.first = !1), (ccsPlay.n = 1), (ccsPlay.last = ""), (ccsPlay.force = a)); },
        prints: () => ccsPrints.length,
        mkFood: (k) => ccsFoodFn(k)?.(),
        compGift: () => { let c = ccsCompNear(Le[0], 3); c && ccsCompGift(c); return !!c; },
        compPlay: () => { let c = ccsCompNear(Le[0], 3); c && ccsCompPlay(c); return !!c; },
        compMode: (n, m) => ccsCompSet(n, m),
        kick: () => (Le[0].rig.ccsHit = { k: "kick", t: 0.45, d: 0.45, side: 1 }),
        foodPick: () => z4.filter((b) => b.kind === "food").map((b) => ({ n: pi[b.food].name, real: !!b.sp.userData.real, p: b.pos.toArray().map((v) => +v.toFixed(1)) })),
        seaItems: () => (ccsSea ?? []).map((o) => ({ k: o.t?.k, p: o.g.position.toArray().map((v) => +v.toFixed(2)), w: o.wait })),
        sleepSt: () => ({ side: Le[0].rig.ccsSleepSide, hug: !!ccsHug, sleeping: j.sleeping, se: Se === Rn, gp: typeof gp, want: gp?.(Le[0].rig), exit: !!Rn?.exit }),
        packAdd: (k) => (ccsPack().push({ k, l: ccsPackFind(k)?.label ?? k }), ccsPackVis(), ccsPackUI()),
        packMenu: () => ccsPackMenu(),
        jawC: (v) => (CCS_JAWC = v),
        mouthIn: (v) => (Le[0].rig.ud.uMouthIn.value = v),   // v191: ตรวจหมวกครบทุกแบบ
        unwearAll: () => { for (let k in Ar()) delete Ar()[k]; (x1(), _t(z)); },
        wear: (k) => ccsWear(k),
        setLv: (l) => (z.trLv = l),
        trBuy: (k) => ccsTRBuy(k),
        cmd: (k) => ccsDoCmd(k),
        cmdMenu: () => ccsCmdMenu(),
        trNpc: () => ccsTRNpc,
        trIn: (k, u) => ccsTRInput(k, u),
        rip: () => ccsRipGet(),
        ripDrop: (x, z, r, a) => ccsRipDrop(x, z, r, a),
        ripFeed: (dt, t) => ccsRipFeed(dt, t),
        cloudInfo: () => ({ ...ccsCloudInfo, ver: "farm-v217" }),
        fluff: (a, b, c) => ccsFluff(a, b, c),
        swashAt: (x, z) => ccsSwashAt(x, z),
        wet: () => ccsWet,
        shake: () => ccsDoShake(Le[0]),
        lastErr: () => window.__ccsLastErr || localStorage.getItem("ccs-lastErr"),
        sea: () => ccsSeaV,
        trFx: (k, t) => ccsTRFx(k, t),
        trEnd: (s) => ccsTREnd(s, { icon: "🚧", name: "กระโดดข้ามรั้ว" }, "🟢🟢🔴<br>+30 XP", s === 3 ? 0 : 1),
        padPoll: () => tA(),
        clawPair: (d) => ccsClawPair(d),
        addComp: (k, p) => BE(k, p),
        floats: () => ccsFloats,
        pen: () => wT,
        petKeys: () => T1.filter((n) => !n.need || n.need()).map((n) => n.key),
        clawDaily: () => ccsClawDaily(),
        cabSync: () => H1(),
        wx: co,
        inside: () => Se,
        enterShop: MT,
        navPath: dl,
        comps: Pr,
        GANG: il,
        shipDeck: ba,
        gangH: Rd,
        renderer: dn,
        openWardrobe: _0,
        THREE: Ki,
        foodIcon: RT,
        crowd: Nn,
        SEATS: ua,
        setPose: Io, prize329: (k) => fairModel(k), poop330: (k) => ccs330PoopModel(k), fw332: (t, n = 1, h = 30) => { ccsFWInit(); ccsFWK.iv ??= setInterval(() => !ccsFestNow() && ccsFWKTick(0.033), 33); if (t === "show") { ccsFWShow.fin = { t: 0, next: 0.3 }; ccsFWK.iv2 ??= setInterval(() => ccsFWShow.fin && !ccsFestNow() && ccsFWFinale(0.033), 33); return; } for (let k = 0; k < n; k++) ccsFWLaunch(t, -20 + k * 20, Rt + 32, h); }, food334: (k) => ccsFoodFn(k)?.(), wx332: (t) => ccsAdminWx(t), splash332: (k, big = 1) => { let p = ccsRL.pud[k]; p && (ccsRLSplash(p, big), ccsRLPudHit(p)); return p && [p.x, p.y, p.z]; }, ny332: () => (ccsNYReward(), z.hats.includes("cc:Hat_NY_Party")), rl332: (w) => { w != null && (ccsRL.wet = w); return { wet: ccsRL.wet, pud: ccsRL.pud.map((p) => [p.x, p.y, p.z, p.r]), crit: ccsRL.crit.map((c) => [c.k, c.g.position.x, c.g.position.y, c.g.position.z, c.fade]), q: ccsRLQ(), wetDog: ccsWet && { v: ccsWet.v, y: ccsWet.y, ss: ccsWet.shelterShake, sk: ccsWet.shakes } }; }, fwCam332: (c) => (ccsFWCam = c), fwBurst332: (t, x, y, zq, c) => { ccsFWInit(); ccsFWK.iv ??= setInterval(() => !ccsFestNow() && ccsFWKTick(0.033), 33); ccsFWBurst(t, new H(x, y, zq), c ? CCS_FW_COLS[c] : null, t === "text" ? ccsFWYear() : null); }, fb331: () => (ccsFBMake(), ccsFBBase()), person331: (x, z, sp = 0) => { let r = Zr(); r.root.position.set(x, 0, z); K.add(r.root); let last = performance.now(); setInterval(() => { let n = performance.now(); Qi(r, Math.min(0.1, (n - last) / 1e3), sp, null); last = n; }, 33); return r; }, umb331: () => ({ C: CCS_UMB331, rigs: [...ccsUmbRigs].filter((r) => r.root.parent) }), rgb329: (k, fx, col) => { let f = ((z.fair ??= {})[k] ??= { on: !1 }); fx && (f.fx = fx); col != null && (f.col = col); return f; }, items: () => _n, R0: () => R0, hm327: () => { let m = ccs327HeadMap(Le[0].rig); if (!m) return null; let o = []; for (let t = 0; t <= 6; t++) for (let p = 0; p < 4; p++) { let th = t / 6 * Math.PI * 0.9, ph = p / 4 * Math.PI * 2; o.push([t, p, +m.at(new H(Math.sin(ph) * Math.sin(th), Math.cos(th), Math.cos(ph) * Math.sin(th))).toFixed(3)]); } return o; },
        getPose: gp,
        PR: _p,
        solids: () => pt,
        blocked: ri,
        soccer: () => fo,
        spawnComp: BE,
        PET_SALE: T1,
        stepDog: (n, s, o = 0) => {
          let r = Le[0];
          for (let a = 0; a < n; a++) ((r.spd = o), Qp(r, s));
        },
        stepComps: (n, s) => {
          for (let o = 0; o < n; o++) HT(s, Le[0]);
        },
        idleOff: (n) => {
          lT = n;
        },
        sea: () => sE,
        splash: tl,
        chickens: Td,
        groundEggs: ma,
        sitPose: _h,
        dynLights: H0,
        pool: () => g1,
        shoppers: () =>
          Nn.filter((n) => n.shop).map((n) => [
            n.name,
            n.shop.stage,
            n.pos.toArray().map((s) => +s.toFixed(1)),
            n.shop.spots.length,
          ]),
        occ: rn,
        makeCute: Zr,
        cutePart: r0,
        dogFit: Jg,
        cuteNames: Uy,
        updatePawSlots: e3,
        onRoad: po,
        waterDepth: go,
        fun: {
          placeGardenFlowers: hb,
          setCalm: m1,
          updateShoppers: mT,
          bq: () => gi.bq,
          breadAct: Z4,
          bqSpot: bd,
          bakeFront: ol,
          buy: P1,
          gift: bT,
          buildPlot: T0,
          openQuests: Rr,
          statOf: fs,
          track: Ai,
          rs: xn,
          spFree: Kc,
          ensureDaily: lb,
          giveGear: p1,
          openGiftBox: cT,
          speedMul: aT,
          updateGhosts: sT,
          updateCare: Q4,
          kase: () => St,
          sniff: cn,
          ghost: en,
          startCase: j4,
          offerFood: J4,
          care: ws,
          sniffToggle: xa,
          caseAct: $4,
          act: () => Ad,
          ensureDigs: q4,
        },
        gardenPlot: T0,
        openWares: (i, e) => v1(zn.find((t) => t.def.id === i), e),
        ball: () => fo,
        openDogs: () => gb(zn.find((i) => i.def.id === "petshop")),
        openToys: () => v1(zn.find((i) => i.def.id === "petshop"), !0),
        openWardrobe: () => OE(),
        shopIds: () => zn.map((t) => t.def.id),
        enterHome: () => JE(),
        setClar: (v) => ((ccsClar = ccsClarT = v), (ccsClarDay = typeof I0 == "function" ? I0() : 0)),
        clawStart: () => ((Oo = { k: gl[0], t: 30, dropped: !1, yaw0: j.yaw }), !0),
        clawState: () => (Oo ? [Oo.t, Oo.dropped, gl.length] : null),
        isle: () => ccsIsle,
        fwTick: (d, t) => ccsFWTick(d, t),
        fw: () => ccsFW,
        rideStart: () => ccsRideStart(),
        ride: () => ccsRide,
        sleepNow: () => qH(),
        P: () => ({ od, hn, xt, Rt, shops: zn.map((t) => [t.def.id, t.def.name, t.pos ?? t.door ?? null]) }),
        openFood: (i) => dd("food", i === "fish" ? Yk : i === "chick" ? Xk : DE, null, ""),
        emo: (i) => emoHTML(emoMood(i)),
        pop: (i) => rt(i, Le[0].pos.clone().setY(1.5), "big"),
        modelKeys: () => Object.keys(vp),
        thumb: (i) => (ccsThumb("dbg:" + i, () => je(i, 1)).match(/src="([^"]+)"/) || [])[1],
        modelClone: (n, e) => je(n, e),
        held: () => ccsHeld.map((i) => [i.bone.name, i.obj.position.toArray().map((e) => +e.toFixed(2))]),
        simStep: (n, s) => {
          for (let o = 0; o < n; o++) (w4(s, Le[0]), pT(s, Le[0]), T4(s, Le[0]));
        },
      }),
      K.traverse((n) => {
        let s = n;
        s.isMesh &&
          s.material !== XE &&
          !s.material.transparent &&
          !s.isInstancedMesh &&
          (s.geometry.type !== "CircleGeometry" && s.geometry.type !== "PlaneGeometry" && (s.castShadow = !0),
          (s.receiveShadow = !0));
      }),
      ZC(),

      ccsSafe(ccsWInit),   // v183: สร้างระบบหยดน้ำก่อนคอมไพล์ shader ล่วงหน้า → กระโดดลงน้ำครั้งแรกไม่กระตุก
      ccsSafe(enWheelGate),   // v356: ทางเข้าชิงช้าสวรรค์
      ccsSafe(ccsCabinPoolInit),   // v341: ไฟกระเช้าชิงช้าสวรรค์เข้าฉากก่อนคอมไพล์ shader → จำนวนไฟคงที่ตั้งแต่โหลด ไม่ต้องคอมไพล์ใหม่ตอนเล่น
      ccsLoading(95),
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      await ek().catch(error => {
        it("scenePercent").previousSibling.textContent = "เตรียมภาพไม่สำเร็จ กรุณาโหลดใหม่ ";
        throw error;
      }),
      ccsSafe(bayRack),   // v349: ราวกระดานโต้คลื่นบนหาด
      ccsSafe(dogEmojiWarm),   // v348: คอมไพล์ shader + เรนเดอร์หน้าอีโมจิชุดแรกตั้งแต่หน้าโหลด
      ccsLoading(98));
    {
      let n = setInterval(() => {
        j.started && (clearInterval(n), setTimeout(XC, 6e3));
      }, 1e3);
    }
    {
      let n = it("coats"),
        s = {
          orange: "#d9792e",
          cream: "#f3dcb2",
          white: "#fbf8f3",
          black: "#26201e",
          red: "#a8461f",
          blue: "#7d8696",
        },
        o = () => {
          ["white", "red", "blue"].includes(z.coat) && ((z.coat = "orange"), Le[0]?.rig?.setCoat?.("orange"));   // v202: เหลือแค่ ส้มแดง / ครีม / ดำ
          n.innerHTML = Object.entries(o0)
            .filter(([r]) => r === "orange" || r === "cream" || r === "black")
            .map(
              ([r, a]) =>
                `<button data-k="${r}" class="${(z.coat ?? "orange") === r ? "on" : ""}"><i style="background:${s[r]}"></i>${a.name}</button>`,
            )
            .join("");
        };
      if(WA){
        const preview=document.createElement("div");
        preview.style.cssText="display:flex;flex-wrap:wrap;gap:5px;justify-content:center";
        preview.innerHTML='<small style="width:100%">แอดมิน · ลองสีชั่วคราว</small>';
        for(const k of Object.keys(chowColors)){
          const btn=document.createElement("button");
          btn.type="button";btn.className="chip btn";btn.textContent=chowColors[k];
          btn.onclick=()=>{if(chowTestColor(k))De("ทดลอง · "+chowColors[k])};
          preview.append(btn);
        }
        n.after(preview);
      }
      (o(),
        n.addEventListener("click", (r) => {
          let a = r.target.closest("button");
          if (!a||!["orange","cream","black"].includes(a.dataset.k)) return;
          ((z.coat = a.dataset.k), _t(z), o(), Le[0]?.rig?.setCoat?.(z.coat));
          chowRefresh(document.getElementById("chowStartFace"));
        }));
    }
    chowClubButton();
    chowStartPicker();
    it("start").addEventListener("click", () => {
      if(it("start").disabled||j.started)return;
      chowConfirm();
      document.getElementById("chowStartFace")?.remove();
      (setTimeout(() => ccsShopModelWarm().catch(() => {}), 7e3), (j.started = !0),
        it("menu").classList.add("hide"),
        document.body.classList.add("playing"),
        GM(),
        typeof ccsPackUI == "function" && ccsPackUI(),
        _i(),
        R1(z.music),
        (it("musicBtn").textContent = z.music ? "🎵" : "🔇"),
        De(
          z.day === 1 && z.season === 0 && z.year === 1
            ? "ยินดีต้อนรับสู่เมืองน้องเชา! ไปฝึกที่สนามข้างบ้าน กินข้าวกินน้ำให้อิ่ม แล้วตามหาเพื่อนเชาเชาอีก 5 ตัว 🐾"
            : `${Us[z.season].icon} ${Us[z.season].name} วันที่ ${z.day} \xB7 ปี ${z.year}`,
          4500,
        ));
    });
    H6=performance.now();
    ccsFirstFramePending=true;
    requestAnimationFrame(U4);
  })();
  it("wardBtn").addEventListener("click", () => _0());
  it("poopBtn").addEventListener("click", () => {
    let i = Le[0];
    if (!(!i || Se || (z.potty ?? 0) < 30)) {
      if (go(i.pos.x, i.pos.z) > 0.05) {
        De(
          "อย่าอึในน้ำนะ! ขึ้นฝั่งก่อน 😅",
          1800,
        );
        return;
      }
      let bx = ccsBoxNear(i.pos);   // v181: อยู่ใกล้กระบะทราย → อึในกระบะ
      if (bx && (ccsBoxSave().n[bx.def.id] ?? 0) < CCS_BOX_MAX) return ccsBoxUse(bx);
      M4(i);
    }
  });
  it("runBtn").addEventListener("pointerdown", (i) => {
    (i.preventDefault(), j.started && O4(!A1));
  });
  it("jumpBtn").addEventListener("pointerdown", (i) => {
    (i.preventDefault(), j.started && (Ed = !0));
  });
  it("musicBtn").addEventListener("click", () => {
    ((z.music = !z.music), R1(z.music), (it("musicBtn").textContent = z.music ? "🎵" : "🔇"), _t(z));
  });
  if ("serviceWorker" in navigator && location.protocol === "https:" && !location.hostname.endsWith("claude.ai"))
    try {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    } catch {}
  document.getElementById("camBtn")?.addEventListener("click", () => ud(!0));
  var nE = document.getElementById("qBtn");
  if (nE) {
    let i = () => {
      nE.textContent = w3[si];
    };
    i();
    let e = ["auto", "low", "mid", "high"],
      t = {
        auto: "ปรับความละเอียดเองตามความเร็วเครื่อง ให้ลื่นใกล้ 60fps",
        low: "ภาพต่ำ: ปิดเงาและลดความละเอียดเพื่อให้เล่นลื่นขึ้น",
        mid: "ภาพกลาง: มีเงา ความละเอียดพอดี",
        high: "ภาพสูง: เงาคม แสงเรือง (ใช้เครื่องแรง)",
      };
    nE.addEventListener("click", () => {
      ((si = e[(e.indexOf(si) + 1) % e.length]), KM(si), h4(), i(), De(t[si], 2400));
    });
  }
})();
/*! Bundled license information:

react/cjs/react-jsx-runtime.production.js:
  (**
   * @license React
   * react-jsx-runtime.production.js
   *
   * Copyright (c) Meta Platforms, Inc. and affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
