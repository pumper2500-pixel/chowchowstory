  // ===== v383: ชุดปั้นสัตว์มีกระดูก — ปั้นจากสมการ (ไม่โหลดไฟล์) ผิวเนียนชิ้นเดียว ขยับได้ทุกข้อ ใช้กับฮิปโป คาปิบารา และน้องพันธุ์ใหม่ =====
  const CRT = { g: {}, m: {} };
  // ผิว: mode 0 = หนังย่นชุ่มน้ำ, 1 = ขนสั้นเป็นเส้น · aK = (ความเงา, ปริมาณลาย)
  function crtMat(k, o = {}) {
    return CRT.m[k] ??= (() => {
      const m = new X({ color: 0xffffff, vertexColors: !0, roughness: o.r ?? .6, metalness: 0, envMap: arCupEnv(), envMapIntensity: o.e ?? .22, defines: { CCS_NOWET: "" } }), fur = !!o.fur, U = m.userData.u = { uWet: { value: 0 } };
      m.onBeforeCompile = (s) => {
        s.uniforms.uWet = U.uWet; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 aK;attribute vec3 aF;varying vec2 vK;varying vec3 vOp,vFl;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvK=aK;vOp=position;vFl=aF;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
          varying vec2 vK;varying vec3 vOp,vFl;uniform float uWet;
          float cH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
          float cN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(cH(i),cH(i+vec3(1,0,0)),f.x),mix(cH(i+vec3(0,1,0)),cH(i+vec3(1,1,0)),f.x),f.y),mix(mix(cH(i+vec3(0,0,1)),cH(i+vec3(1,0,1)),f.x),mix(cH(i+vec3(0,1,1)),cH(i+vec3(1,1,1)),f.x),f.y),f.z);}
          ${fur ? `float cS(vec3 p){vec3 f=normalize(vFl+vec3(1e-4)),q=p-f*dot(p,f)*${(o.st ?? .90).toFixed(2)};q+=.004*(cN(p*22.)-.5);float a=cN(q*${(o.fs ?? 260).toFixed(1)}),b=cN(q*${((o.fs ?? 260) * .42).toFixed(1)}+7.);return a*.55+b*.45;}`
            : `float cS(vec3 p){p=mat3(.36,.48,-.80,-.80,.60,0.,.48,.64,.60)*p;p+=.035*(vec3(cN(p*11.),cN(p*11.+19.),cN(p*11.+37.))-.5);float w=cN(p*vec3(15.,12.,18.))-.5,v=cN(p*vec3(37.,31.,44.)+3.)-.5;w=sqrt(4.*w*w+.006);v=sqrt(4.*v*v+.012);return .52*smoothstep(.05,.48,w)+.33*smoothstep(.08,.55,v)+.15*cN(p*110.);}`}
          vec3 cB(vec3 P,vec3 N,float h,float k){vec3 a=dFdx(P),b=dFdy(P),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*((cS(vOp+dFdx(vOp))-h)*r1+(cS(vOp+dFdy(vOp))-h)*r2);return normalize(abs(d)*N-k*g);}`)
          .replace("#include <color_fragment>", `#include <color_fragment>
          float cz=length(vViewPosition),cF=vK.y*(1.-smoothstep(${fur ? "3.5,13." : "9.,30."},cz)),cW=length(fwidth(vOp)),cQ=cF>.01?cS(vOp):.5;diffuseColor.rgb*=1.+cF*(cQ-.5)*${(o.dk ?? (fur ? .85 : .34)).toFixed(2)};diffuseColor.rgb*=1.-.30*uWet*vK.y;`)
          .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          roughnessFactor=mix(mix(roughnessFactor,.30,uWet*vK.y),.06,vK.x);`)
          .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          if(cF>.02)normal=cB(-vViewPosition,normal,cQ,cF*(1.-smoothstep(${fur ? ".004,.016" : ".006,.022"},cW))*${(o.bk ?? (fur ? .0022 : .0036)).toFixed(4)}*(1.-.5*uWet));`)
          .replace("#include <opaque_fragment>", `${fur ? "{float cR=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=diffuseColor.rgb*pow(cR,3.)*.22*vK.y*(1.-uWet)*max(.05,dot(outgoingLight,vec3(.33)))*2.4;}" : ""}
          #include <opaque_fragment>`);
      }; m.customProgramCacheKey = () => "crt" + k + (fur ? 1 : 0) + JSON.stringify(o); return m;
    })();
  }
  // รวมทุกชิ้นเป็นผิวเดียว + น้ำหนักกระดูกนุ่ม ๆ ตามระยะ
  function crtGeo(key, D) {
    if (CRT.g[key]) return CRT.g[key]; const id = {}, bones = D.bones; bones.forEach(([n], i) => (id[n] = i)); const S = D.segs.map(([n, a, b, r = 0, sd = 0]) => ({ i: id[n], a, b, r, sd })), k = D.wk ?? .05, P = [], N = [], C = [], A = [], F = [], SI = [], SW = [], I = [], w9 = [0, 0, 0, 0], i9 = [0, 0, 0, 0], ds = new Float32Array(S.length);
    const put = (G, col, o) => { const p = G.attributes.position, n = G.attributes.normal, c = G.attributes.color, b = P.length / 3, only = o.bone != null ? id[o.bone] : -1, L = o.seg ? S.map((s, i) => o.seg.includes(bones[s.i][0]) ? i : -1).filter((i) => i >= 0) : S.map((s, i) => i);
      for (let q = 0; q < p.count; q++) { const x = p.getX(q), y = p.getY(q), w = p.getZ(q); P.push(x, y, w); N.push(n.getX(q), n.getY(q), n.getZ(q)); if (c) C.push(c.getX(q), c.getY(q), c.getZ(q)); else { const e = typeof col === "function" ? col(x, y, w) : col; for (let t = 0; t < 3; t++) C.push(IK.lin[Math.max(0, Math.min(255, e[t] | 0))]); } const g = typeof o.k === "function" ? o.k(x, y, w) : o.k ?? [0, 1]; A.push(g[0], g[1]); const f = (o.flow ?? D.flow)?.(x, y, w) ?? [0, -.3, -1]; F.push(...f);
        if (only >= 0) { SI.push(only, 0, 0, 0); SW.push(1, 0, 0, 0); continue; } if (o.w) { const r = o.w(x, y, w); let s = 0; for (let t = 0; t < 4; t++) { SI.push(r[t] ? id[r[t][0]] : 0); s += r[t]?.[1] ?? 0; } for (let t = 0; t < 4; t++) SW.push((r[t]?.[1] ?? 0) / s); continue; }
        let m = 9; for (const i of L) { const s = S[i]; let d = IK.cp(x, y, w, s.a, s.b, s.r); if (s.sd && s.sd * x < 0) d += -s.sd * x * 3 + .02; ds[i] = d; if (d < m) m = d; } w9.fill(0); i9.fill(0); for (const i of L) { const v = Math.exp(-(ds[i] - m) / k), bi = S[i].i; if (v < .02) continue; let t = i9.findIndex((q9, j9) => w9[j9] > 0 && q9 === bi); if (t >= 0) { w9[t] = Math.max(w9[t], v); continue; } t = 0; for (let j9 = 1; j9 < 4; j9++) if (w9[j9] < w9[t]) t = j9; if (v > w9[t]) { w9[t] = v; i9[t] = bi; } } const s = w9[0] + w9[1] + w9[2] + w9[3]; for (let t = 0; t < 4; t++) { SI.push(i9[t]); SW.push(w9[t] / s); } }
      if (o.cut || o.clip) { const ix = G.index?.array, n9 = ix ? ix.length : p.count, C9 = !o.cut ? [] : typeof o.cut[0] === "number" ? [o.cut] : o.cut, inn = (i, c9) => { const x = p.getX(i), y = p.getY(i), w = p.getZ(i); return x > c9[0] && y > c9[1] && w > c9[2] && x < c9[3] && y < c9[4] && w < c9[5]; }; for (let i = 0; i < n9; i += 3) { const u = ix ? [ix[i], ix[i + 1], ix[i + 2]] : [i, i + 1, i + 2]; if (!(o.clip && u.every((i9) => !inn(i9, o.clip))) && !C9.some((c9) => u.every((i9) => inn(i9, c9)))) I.push(b + u[0], b + u[1], b + u[2]); } } else if (G.index) for (const i of G.index.array) I.push(b + i); else for (let i = 0; i < p.count; i++) I.push(b + i); };
    const tmp = new J(); for (const q of D.parts) { const e = Math.max(q.B[3] - q.B[0], q.B[4] - q.B[1], q.B[5] - q.B[2]) / q.n * 2.2; put(IK.b(tmp, q.f, q.B.map((v, i) => v + (i < 3 ? -e : e)), q.col, { n: Math.round(q.n * 1.05) + 4 }).geometry, null, q); } for (const q of D.ex ?? []) { const G = q.m ? q.g.clone().applyMatrix4(q.m) : q.g; put(G, q.col, q); }
    const g = new qe(); g.setAttribute("position", new Fe(P, 3)); g.setAttribute("normal", new Fe(N, 3)); g.setAttribute("color", new Fe(C, 3)); g.setAttribute("aK", new Fe(A, 2)); g.setAttribute("aF", new Fe(F, 3)); g.setAttribute("skinIndex", new Je(new Uint16Array(SI), 4)); g.setAttribute("skinWeight", new Je(new Float32Array(SW), 4)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.25; return (CRT.g[key] = { g, bones });
  }
  // ตัวหนึ่งตัว: โครงกระดูก + ผิว (รูปทรงใช้ร่วมกันทุกตัวของพันธุ์เดียวกัน)
  function crtRig(key, D, mat, s = 1) {
    const { g, bones } = crtGeo(key, D), root = new J(), B = {}, L = bones.map(([n, p, at]) => { const b = new Ja(); b.name = n; B[n] = b; const q = p ? bones.find((e) => e[0] === p)[2] : [0, 0, 0]; b.position.set(at[0] - q[0], at[1] - q[1], at[2] - q[2]); b.userData.p = b.position.clone(); (p ? B[p] : root).add(b); return b; }), body = new J(); root.updateMatrixWorld(!0);
    const m = new mc(g, mat), sk = new gc(L); m.bind(sk, new Oe()); m.bindMode = "attached"; m.boundingSphere = g.boundingSphere; m.castShadow = m.receiveShadow = !0; root.add(m); root.scale.setScalar(s); root.traverse((o) => { o.userData.noMerge = o.userData.noOcc = !0; }); return { root, m, B, L, s };
  }
  const crtE = (dt, k) => 1 - Math.exp(-dt * k);
