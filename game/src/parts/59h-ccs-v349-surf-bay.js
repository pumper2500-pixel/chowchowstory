  // ===== v349: 🌊 อ่าวคลื่นใหญ่ — น้องโต้คลื่นม้วน มีภูเขาเขียว หาดทราย ต้นมะพร้าว และเมฆก้อนเป็นฉากหลัง =====
  //   ฉากแยกจากเมือง (ใช้กรอบเกมเต็มจอ ccsArcStart) · แกน: น้องแล่นไป +x · หาดอยู่ +z · กำแพงคลื่นอยู่ -z
  //   คลื่นเป็นผิวเดียวต่อเนื่องกับทะเล อยู่นิ่งในกรอบของ "หัวม้วน" (s = ระยะนำหน้าหัวม้วน) แล้วเลื่อนโลกผ่านไป
  //   ตารางรูปตัดคลื่นชุดเดียวกันใช้ทั้งวาดและวางตัวน้อง เท้ากับผิวน้ำจึงตรงกันเสมอ
  const BAY_SUN = new H(.62, .42, -.66).normalize(), BAY_SHORE = 74, BAY_HILL = [480, 110, 2400, 437.5];

  // ---------- รูปตัดคลื่น ----------
  const BAY_AZ = [1800, 1000, 520, 280, 160, 100, 70, 52, 40, 31, 24, 19, 15, 12, 9.5, 7.5, 5.8, 4.4, 3.2, 2.2, 1.4, .7],
    BAY_DZ = [0, .05, .13, .23, .36, .55, .8, 1.15, 1.6, 2.2, 3, 4.2, 6, 9, 13, 19, 27, 36, 46, 56, 64, 70, 76, 84],
    BAY_NB = 18, BAY_NC = 26, BAY_ND = 34;
  function bayBez(p, t) {
    const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]];
  }
  // k: c=[z,y] ยอด, w ความกว้างหลังคลื่น, B/C1/C2 = เส้นโค้ง (ยอด→ปลายปาก→เพดาน→ผนัง→ร่องน้ำ) · f = ฟองพื้นฐาน
  function bayKey(k) {
    const o = [];   // [z, y, บาง(แสงทะลุ), ฟอง]
    const [zc, yc] = k.c, hi = Math.min(1, yc / 4.2);
    for (const d of BAY_AZ) o.push([zc - d, yc * Math.exp(-Math.pow(d / k.w, 1.6)) - .0 , hi * .55 * Math.exp(-d / 3.5), (k.f ?? 0) * Math.exp(-Math.pow(d / 9, 2))]);
    if (k.B) {
      for (let i = 0; i < BAY_NB; i++) { const t = i / (BAY_NB - 1), p = bayBez(k.B, t); o.push([p[0], p[1], hi * (.62 + .35 * t), Math.max(k.f ?? 0, .12 + .8 * Math.pow(t, 1.6) * (k.lip ?? 1))]); }
      for (let i = 0; i < BAY_NC; i++) { const t = i / (BAY_NC - 1), p = bayBez(k.C1, t); o.push([p[0], p[1], hi * (.97 - .17 * t), Math.max(k.f ?? 0, .95 * Math.pow(1 - t, 2.4) * (k.lip ?? 1))]); }
      for (let i = 1; i <= BAY_ND; i++) { const t = i / BAY_ND, p = bayBez(k.C2, t); o.push([p[0], p[1], hi * .8 * Math.pow(1 - t, 1.15), k.f ?? 0]); }
    } else {
      const seg = (a, b, n, s0) => { for (let i = s0; i < n + s0; i++) { const t = a + (b - a) * (s0 ? i / n : i / (n - 1)), p = bayBez(k.F, t); o.push([p[0], p[1], hi * .92 * Math.pow(1 - t, 1.5), Math.max(k.f ?? 0, (k.lip ?? 0) * Math.exp(-t * 14))]); } };
      seg(0, .10, BAY_NB, 0); seg(.10, .36, BAY_NC, 0); seg(.36, 1, BAY_ND, 1);
    }
    const zt = o[o.length - 1][0];
    for (const d of BAY_DZ) { const q = d / 84; o.push([zt + .06 + d * (84 + 8 - zt) / 84, 0, 0, (k.f ?? 0) * Math.exp(-Math.pow(d / 12, 2))]); }
    return o;
  }
  const bayHump = (zc, yc, zt, w, f, lip) => ({ c: [zc, yc], w, F: [zc, yc, zc + 1.5 + yc * .12, yc, zc + .28 * (zt - zc) + .3, 0, zt, 0], f, lip });
  var bayShape = null;
  function bayShapes() {
    if (bayShape) return bayShape;
    const K = [
      [-900, bayHump(-10, .12, 9, 16, 0)], [-200, bayHump(-10, .3, 9, 14, .25)], [-60, bayHump(-7, .85, 8, 10, .75)], [-26, bayHump(-4.6, 1.7, 7, 7, 1)], [-15, bayHump(-3.2, 2.7, 5.2, 6.2, 1)],
      [-8.5, { c: [-1.2, 3.5], w: 6.5, B: [-1.2, 3.5, .7, 3.65, 2.5, 2.7, 2.55, -.2], C1: [2.4, -.2, 2.3, 2.3, 1.1, 3.05, -.2, 2.95], C2: [-.2, 2.95, -2.6, 2.75, -2.9, 0, 1.1, 0], f: .42 }],
      [2.5, { c: [-1.3, 4.95], w: 7.5, B: [-1.3, 4.95, 1.4, 5.15, 3.45, 3.7, 3.5, -.25], C1: [3.36, -.25, 3.2, 3.3, 1.5, 4.55, -.3, 4.42], C2: [-.3, 4.42, -4.2, 4.1, -4.3, 0, 1.1, 0] }],
      [8.5, { c: [-2, 4.9], w: 8, B: [-2, 4.9, -.1, 5.2, 1.7, 4.7, 2.35, 2.5], C1: [2.27, 2.45, 1.5, 4.2, .5, 4.5, -.9, 4.3], C2: [-.9, 4.3, -4.3, 3.9, -4.2, 0, 1.3, 0] }],
      [14, { c: [-2.7, 4.75], w: 8.5, B: [-2.7, 4.75, -1.8, 4.95, -.7, 4.85, -.2, 4.05], C1: [-.28, 4, -.7, 4.4, -1.5, 4.3, -2.2, 3.75], C2: [-2.2, 3.75, -3.9, 2.4, -3.6, 0, 1.6, 0], lip: .8 }],
      [23, bayHump(-3.9, 4.25, 2.6, 9, 0, .45)], [40, bayHump(-5, 3.35, 4.2, 10.5, 0, .12)], [75, bayHump(-7, 2.2, 7, 13, 0)], [150, bayHump(-9, 1.1, 10, 15, 0)], [320, bayHump(-10, .35, 12, 17, 0)], [900, bayHump(-10, .05, 12, 17, 0)],
    ].map(([s, k]) => ({ s, p: bayKey(k) }));
    const rows = K[0].p.length, near = BAY_AZ.length, cEnd = near + BAY_NB + BAY_NC + BAY_ND;
    // เส้นโค้งเรียบผ่านทุกรูปตัด (Hermite) · คืนค่า [z,y,บาง,ฟอง]
    const seg = (s) => { let i = 0; while (i < K.length - 2 && s > K[i + 1].s) i++; return i; };
    const at = (s, r, out) => {
      s = Math.max(K[0].s, Math.min(K[K.length - 1].s, s));
      const i = seg(s), a = K[i], b = K[i + 1], h = b.s - a.s, t = (s - a.s) / h, t2 = t * t, t3 = t2 * t;
      const h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 3 * t2 - 2 * t3, h4 = t3 - t2, pr = K[i - 1], nx = K[i + 2];
      for (let c = 0; c < 4; c++) {
        const A = a.p[r][c], B = b.p[r][c], d = (B - A) / h;
        const lim = (e) => (d * e <= 0 ? 0 : 2 * d * e / (d + e));
        const m0 = pr ? lim((A - pr.p[r][c]) / (a.s - pr.s)) : 0, m1 = nx ? lim((nx.p[r][c] - B) / (nx.s - b.s)) : 0;
        out[c] = h1 * A + h2 * h * m0 + h3 * B + h4 * h * m1;
      }
      return out;
    };
    return bayShape = { rows, near, cEnd, at };
  }
  // จุดบนผนังคลื่นที่ระยะ q เมตรตามผิว วัดจากร่องน้ำขึ้นไป (ติดลบ = น้ำเรียบฝั่งหาด)
  const bayTmp = [0, 0, 0, 0];
  function bayPoint(s, q, out) {
    const S = bayShapes();
    let r = S.cEnd - 1; S.at(s, r, bayTmp); let z0 = bayTmp[0], y0 = bayTmp[1];
    if (q <= 0) return out.set(s, 0, z0 - q);
    let l = 0;
    for (r--; r > S.near + BAY_NB; r--) {
      S.at(s, r, bayTmp); const d = Math.hypot(bayTmp[0] - z0, bayTmp[1] - y0);
      if (l + d >= q) { const t = (q - l) / (d || 1); return out.set(s, y0 + (bayTmp[1] - y0) * t, z0 + (bayTmp[0] - z0) * t); }
      l += d; z0 = bayTmp[0]; y0 = bayTmp[1];
    }
    return out.set(s, y0, z0);
  }
  // ความยาวผนังจากร่องน้ำถึงจุดที่น้องไต่ได้สูงสุด (หยุดก่อนถึงส่วนที่ผนังงุ้มลงมา)
  function bayFace(s) {
    const S = bayShapes(); let l = 0, z0, y0;
    for (let r = S.cEnd - 1; r > S.near + BAY_NB + (s < 16 ? 12 : 1); r--) { S.at(s, r, bayTmp); if (z0 !== undefined) { const d = Math.hypot(bayTmp[0] - z0, bayTmp[1] - y0); if (d > 1e-4 && bayTmp[0] - z0 > .22 * d) break; l += d; } z0 = bayTmp[0]; y0 = bayTmp[1]; }
    return l;
  }
  function bayWaveGeo() {
    const S = bayShapes(), xs = [-1800, -1100, -700, -430, -270, -180, -125, -90, -68, -53, -43, -36, -31, -27, -24, -21.5, -19.3, -17.5];
    for (let s = -16.4; s < 21; s += .42) xs.push(s);
    for (let s = 21, d = .5; s < 1800; s += d, d *= 1.115) xs.push(s);
    xs.push(1800);
    const C = xs.length, N = S.rows, P = new Float32Array(C * N * 3), Q = new Float32Array(C * N), T = new Float32Array(C * N * 3), v = [0, 0, 0, 0], ix = [];
    for (let i = 0; i < C; i++) {
      const base = i * N;
      for (let r = 0; r < N; r++) {
        S.at(xs[i], r, v); const k = base + r;
        P[k * 3] = xs[i]; P[k * 3 + 1] = v[1]; P[k * 3 + 2] = v[0];
        T[k * 3] = v[2]; T[k * 3 + 1] = v[3];
        // ในอุโมงค์ (ฝั่งในของปากคลื่น + พื้นน้ำใต้ปาก) สะท้อนผนังน้ำแทนท้องฟ้า
        const s = xs[i], tube = Math.max(0, Math.min(1, (11 - s) / 5)) * Math.max(0, Math.min(1, (s + 20) / 7));
        T[k * 3 + 2] = r >= S.near + BAY_NB && r < S.cEnd ? tube : r >= S.cEnd ? tube * Math.max(0, Math.min(1, (4 - v[0]) / 2.2)) : 0;
      }
      const tr = base + S.cEnd - 1; Q[tr] = P[tr * 3 + 2];
      for (let r = S.cEnd; r < N; r++) Q[base + r] = P[(base + r) * 3 + 2];
      for (let r = S.cEnd - 2; r >= 0; r--) { const a = (base + r) * 3, b = a + 3; Q[base + r] = Q[base + r + 1] - Math.hypot(P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]); }
      // ผิวด้านนอก (ปากคลื่น–หลังคลื่น): พิกัดลายไม่ขึ้นกับ s ริ้วน้ำจึงไม่หยักเป็นฟันปลา
      for (let r = 0; r < S.near + BAY_NB; r++) Q[base + r] = r < S.near ? -17 - BAY_AZ[r] : -17 + (r - S.near) * .3;
      if (i) for (let r = 0; r < N - 1; r++) { const a = base - N + r, b = base + r; ix.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    const g = new qe();
    g.setAttribute("position", new Je(P, 3)); g.setAttribute("aQ", new Je(Q, 1)); g.setAttribute("aT", new Je(T, 3));
    g.setIndex(ix); g.computeVertexNormals();
    return g;
  }

  // ---------- เชดเดอร์ ----------
  const BAY_COMMON = `
    precision highp float;
    uniform float uT,uX; uniform vec3 uS; uniform sampler2D uW;
    const vec3 HAZE=vec3(.50,.70,.90);
    vec3 bayOut(vec3 c){c=c/(1.+c*.16);return pow(clamp(c,0.,1.),vec3(1./2.2));}
    float shoreZ(float x){return ${BAY_SHORE}.+5.*sin(x*.0131)+3.*sin(x*.0367+1.7)+1.2*sin(x*.092+.4);}
  `, BAY_SAND_Y = `float sandY(float d){return d<0.?d*.05:d*.062+.0009*d*d;}`;
  const BAY_WAVE_V = `
    attribute float aQ; attribute vec3 aT; uniform float uX,uT; varying vec3 vP,vN,vT; varying float vQ;
    void main(){
      vec3 p=position; float x=p.x+uX,z=p.z;
      float far=smoothstep(3.,14.,abs(z-1.))*(1.-smoothstep(40.,66.,z))*(1.-smoothstep(300.,900.,length(p)));
      float w=sin(x*.21-z*.33+uT*1.1)*.07+sin(x*.47+z*.24+uT*1.7)*.04+sin(z*.13+uT*.8+x*.04)*.12;
      p.y+=w*far;
      vN=normal; vT=aT; vQ=aQ; vP=p;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`;
  const BAY_WAVE_F = BAY_COMMON + `
    uniform vec3 uC; uniform sampler2D uSky; varying vec3 vP,vN,vT; varying float vQ;
    vec2 nz(vec2 u){return texture2D(uW,u).rg-.5;}
    vec3 sky(vec3 d){float e=clamp(degrees(asin(clamp(d.y,0.,1.)))/75.,0.,1.);vec3 c=textureLod(uSky,vec2(atan(d.z,d.x)/6.2831853+.5,pow(e,.8)),0.).rgb;return pow(c,vec3(2.2));}
    void main(){
      float x=vP.x+uX, dist=length(vP-uC); vec3 V=(uC-vP)/dist;
      float shore=shoreZ(x)-vP.z;
      float swash=1.6*sin(uT*.55+x*.031)+1.1*sin(uT*.83-x*.057)+1.5*(texture2D(uW,vec2(x*.021,.3)).b-.4);
      if(shore<-3.+swash) discard;
      vec3 N0=normalize(vN);
      float wall=smoothstep(.0,.5,vT.x);
      vec2 p=vec2(x,vQ+uT*1.7);
      // ผิวน้ำหลายขนาด · บนผนังคลื่นยืดเป็นริ้วตามทางที่น้ำไหลขึ้น
      vec2 a=nz(p/21.)*.55+nz(p.yx/8.3+.37)*.50+nz(p/2.9+vec2(uT*.02,0.))*.42;
      vec2 st=nz(vec2(x/2.3,p.y/19.))*vec2(1.5,.3)+nz(vec2(x/.83+.3,p.y/8.))*vec2(.9,.25);
      vec2 n=mix(a,st*.55+a*.42,wall);
      n*=mix(mix(.62,1.,wall),.42,smoothstep(60.,700.,dist));
      vec3 Tx=normalize(vec3(1.,0.,0.)-N0*N0.x), Tq=cross(Tx,N0); // Tq ชี้ไปทาง +z บนน้ำเรียบ
      vec3 N=normalize(N0-Tx*n.x*.9-Tq*n.y*.9);
      float NV=max(dot(N,V),0.), fr=.025+.975*pow(1.-max(NV,.04),5.);
      fr*=mix(.62,.5,wall);
      vec3 R=reflect(-V,N); R.y=abs(R.y)*.96+.03;
      vec3 rf=sky(normalize(R)); rf=mix(rf,vec3(.10,.30,.52)+vec3(.22,.27,.27)*pow(1.-clamp(R.y,0.,1.),4.),.66);
      float tube=vT.z;
      // เนื้อน้ำ: ลึก = เขียวน้ำเงินเข้ม · บางใกล้ยอด/ปากคลื่น = แสงแดดทะลุเป็นเทอร์ควอยซ์
      float toSun=max(dot(-V,uS),0.);
      float bg=texture2D(uW,vec2(x/9.,p.y/60.)).b+texture2D(uW,vec2(x/31.,p.y/47.+.4)).b;
      float th=clamp(vT.x*(.62+.42*bg+n.x*1.0+n.y*.4),0.,1.);
      vec3 deep=vec3(.002,.060,.098), mid=vec3(.000,.170,.250), teal=vec3(.002,.430,.430), lite=vec3(.085,.80,.68);
      vec3 body=mix(deep,mid,smoothstep(.02,.28,th));
      body=mix(body,teal,smoothstep(.20,.66,th));
      body=mix(body,lite*(.72+.85*toSun),smoothstep(.60,1.,th)*(.45+.55*toSun)); body+=vec3(.55,.62,.50)*pow(toSun,7.)*smoothstep(.45,1.,th)*.55;
      body+=vec3(.0,.10,.09)*max(dot(N,normalize(uS+vec3(0.,.8,0.))),0.)*(1.-wall)*.35;
      float sh=1.-smoothstep(4.,66.,shore); fr*=1.-.62*sh;
      body=mix(body,vec3(.012,.36,.39),sh*.95); body=mix(body,vec3(.42,.55,.42),pow(1.-smoothstep(-2.,15.,shore),2.)*.8);
      vec3 col=mix(body,rf,fr*(1.-tube*.86));
      col=mix(col,vec3(.02,.42,.42),fr*tube*.55);
      // ประกายแดด
      vec2 g=nz(p/1.15+vec2(0.,uT*.05))+nz(p.yx/.63-uT*.03);
      vec3 Ng=normalize(N0-Tx*(n.x*.8+g.x*.55)-Tq*(n.y*.8+g.y*.55)); vec3 Hh=normalize(V+uS);
      float sp=pow(max(dot(Ng,Hh),0.),420.)*7.+pow(max(dot(N,Hh),0.),60.)*.20;
      col+=vec3(1.,.95,.84)*sp*(1.-tube*.8)*smoothstep(1500.,60.,dist);
      // ---------- ฟอง ----------
      float lace=texture2D(uW,p/6.3).b, lace2=texture2D(uW,p.yx/2.1+.21).b, streak=texture2D(uW,vec2(x/1.7,p.y/17.)).b, big=texture2D(uW,p/27.).b;
      float lc=lace*.62+lace2*.38;
      float s=vP.x, F=vT.y;
      float land=smoothstep(9.5,4.5,s)*smoothstep(-26.,-4.,s);
      F=max(F,land*(1.-wall)*1.08*exp(-pow((vP.z-4.1)/(1.0+.09*max(0.,9.-s)),2.)));
      float tr=smoothstep(2.,-10.,s)*exp(min(0.,s+10.)/95.), wd=smoothstep(-26.,-3.,vP.z)*smoothstep(10.+max(0.,-s)*.34,5.,vP.z);
      F=max(F,tr*wd*(.42+.5*big));
      F=max(F,.20*wall*smoothstep(.45,.95,vT.x)+.10*wall*tube);
      float lcw=mix(lc,streak*.72+lace2*.28,clamp(wall*1.3,0.,1.));
      float fm=smoothstep(1.02-F,1.30-F*.72,lcw+.36*F);
      // เส้นคลื่นเล็กเข้าหาด + ฟองขอบน้ำ
      float ph=(vP.z+uT*1.9)/15.+.55*texture2D(uW,vec2(x/160.,.6)).b+.10*sin(x*.05), fp=fract(-ph);
      float ln=smoothstep(.82,.99,fp)+ (1.-smoothstep(0.,.34,fp))*.55;
      float nearS=smoothstep(46.,14.,shore);
      float fs=smoothstep(.62,.98,lc*.95+ln*nearS*.86)*nearS;
      fs=max(fs,smoothstep(9.,0.,shore+(lc-.5)*9.-swash*.6)*.95);
      // หมวกคลื่นขาวเล็ก ๆ กลางทะเล
      float cap=smoothstep(.80,.98,texture2D(uW,p/vec2(31.,19.)).b)*smoothstep(.5,.85,lace)*(1.-wall)*smoothstep(12.,45.,abs(vP.z))*.65;
      fm=max(max(fm,fs),cap);
      float lit=.60+.42*max(dot(N,uS),0.)+.16*N0.y;
      vec3 white=mix(vec3(.62,.84,.90),vec3(1.12,1.09,1.03),clamp(lit*.72+lace2*.28,0.,1.));
      white*=mix(.74+.42*lc,1.,wall); float ribs=texture2D(uW,vec2(x/.75+.1,p.y/11.)).b*.6+streak*.4; white*=mix(1.,.58+.72*ribs,clamp(wall*1.4,0.,1.)); white=mix(white,mix(vec3(.10,.62,.60),vec3(.86,1.06,1.),smoothstep(.12,.62,ribs))*(.74+.6*toSun),max(tube*.7,wall*.45));
      col=mix(col,white,clamp(fm,0.,1.)*.96);
      col=mix(HAZE,col,exp(-dist/2100.));
      col=mix(col,vec3(.72,.86,.95),smoothstep(700.,1750.,dist)*.55);
      gl_FragColor=vec4(bayOut(col),1.);
    }`;

  // ---------- โหลดภาพ ----------
  var bayAssets = null;
  function bayLoad() {
    return bayAssets ??= Promise.all([
      ...["bay-sky", "bay-hill", "bay-water"].map((n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("surf/" + n)); i.src = "surf/" + n + ".webp"; })),
      fetch("surf/bay-hill.bin").then((r) => { if (!r.ok) throw new Error("surf/bay-hill.bin"); return r.arrayBuffer(); }).then((b) => new Uint16Array(b)),
    ]).catch((e) => { bayAssets = null; throw e; });
  }
  function bayTex(src, mip, wrapY) {
    const t = new ut(src); t.wrapS = 1e3; t.wrapT = wrapY ? 1e3 : 1001; t.generateMipmaps = mip; t.minFilter = mip ? 1008 : 1006; t.magFilter = 1006; t.anisotropy = mip ? 8 : 1; t.colorSpace = ""; return t;
  }
  function bayMat(U, vs, fs, o = {}) { return new Qt({ uniforms: U, vertexShader: vs, fragmentShader: fs, ...o }); }
  function bayAdd(A, geo, mat, order = 0) { const m = new R(geo, mat); m.frustumCulled = !1; m.renderOrder = order; A.scene.add(m); return m; }

  function bayScenery(A, img) {
    const [sky, hill, water, hts] = img, U0 = A.U = { uT: { value: 0 }, uX: { value: 0 }, uS: { value: BAY_SUN }, uC: { value: A.cam.position }, uW: { value: bayTex(water, !0, !0) } };
    const small = document.createElement("canvas"); small.width = 256; small.height = 64; { const g = small.getContext("2d"); g.filter = "blur(1.5px)"; g.drawImage(sky, 0, 0, 256, 64); }
    A.tex = [U0.uW.value];
    const T = (s, m) => { const t = bayTex(s, m); A.tex.push(t); return t; };
    // ท้องฟ้า
    bayAdd(A, new we(2500, 48, 24), bayMat({ ...U0, uSky: { value: T(sky, !1) } },
      `varying vec3 vD; void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
      BAY_COMMON + `uniform sampler2D uSky;varying vec3 vD;void main(){vec3 d=normalize(vD);float e=clamp(degrees(asin(clamp(d.y,0.,1.)))/75.,0.,1.);
        vec3 c=texture2D(uSky,vec2(atan(d.z,d.x)/6.2831853+.5,pow(e,.8))).rgb;float m=max(dot(d,uS),0.);
        c+=vec3(1.,.93,.78)*(pow(m,1400.)*.8+pow(m,90.)*.16);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`,
      { side: Ke, depthWrite: !1, depthTest: !0 }), -10);
    // ภูเขา: ความสูงจริงจากการกัดเซาะ + สี/เงาอบไว้แล้ว ต่อกันได้ทุก 2.4 กม.
    const [gx, gy, LX, LZ] = BAY_HILL, P = [], ix = [];
    for (let j = 0; j < gy; j++) for (let i = 0; i <= gx; i++) P.push(i / gx * LX, hts[j * gx + i % gx] / 50 + (j ? 0 : -2), j / (gy - 1) * LZ);
    for (let j = 0; j < gy - 1; j++) for (let i = 0; i < gx; i++) { const a = j * (gx + 1) + i, b = a + gx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    const hg = new qe(); hg.setAttribute("position", new Je(new Float32Array(P), 3)); hg.setIndex(ix);
    const uH = { value: T(hill, !0) };
    const hillF = BAY_COMMON + `uniform vec3 uC;uniform sampler2D uH;varying vec3 vP;varying vec2 vU;
      void main(){vec3 c=pow(texture2D(uH,vU).rgb,vec3(2.2));float d=length(vP-uC);vec3 w=vP;w.x+=uX;
        float a=texture2D(uW,vec2(w.x+w.z*.4,w.y*1.15+w.z*.5)/23.).b,b=texture2D(uW,vec2(w.x-w.z*.3,w.y*1.3+w.z*.3)/7.).b;
        c*=mix(1.,.62+.95*a,.62*exp(-d/900.))*mix(1.,.72+.7*b,.55*exp(-d/420.));
        float cl=smoothstep(.38,.62,texture2D(uW,vec2(w.x-uT*3.,w.z)/1500.).b);c*=mix(1.12,.62,cl*.8);
        c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.80);c=pow(c,vec3(1.22))*1.24*vec3(1.,.95,.97);float fog=1.-exp(-d/3000.);c=mix(c,vec3(.46,.66,.88),fog*.92);c+=vec3(.07,.10,.12)*exp(-vP.y/26.)*(1.-exp(-d/900.));gl_FragColor=vec4(bayOut(c),1.);}`;
    const hillV = `varying vec3 vP;varying vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vU=vec2(position.x/${LX}.,1.-position.z/${LZ});gl_Position=projectionMatrix*viewMatrix*w;}`;
    const hm = bayMat({ ...U0, uH }, hillV, hillF);
    A.hills = [0, 1, 2].map((k) => { const m = bayAdd(A, hg, hm); m.frustumCulled = !0; m.position.set(0, 1.5, BAY_SHORE + 78); m.userData.k = k; return m; });
    // เกาะยอดแหลมไกล ๆ ด้านหน้า
    const cg = new qe(), cp = [], ci = [], cn = 64, cm = 20;
    for (let j = 0; j <= cm; j++) for (let i = 0; i <= cn; i++) { const a = i / cn * Math.PI * 2, t = j / cm, r = t * (210 + 26 * Math.sin(a * 3) + 14 * Math.sin(a * 7 + 1)), rg = Math.abs(Math.sin(a * 9 + t * 2)) * 9 * t * (1 - t) * 4; const hx = Math.cos(a) * r, hz = Math.sin(a) * r, pk = (x, w, h) => h * Math.exp(-Math.pow(Math.hypot(hx - x, hz * 1.1) / w, 1.5)); cp.push(hx * 1.25, Math.max(pk(-24, 74, 96), pk(66, 62, 58), pk(-118, 56, 34)) * (1 + .10 * Math.sin(a * 11 + r * .05)) + rg * .45 - 8 * t * t * t, hz); }
    for (let j = 0; j < cm; j++) for (let i = 0; i < cn; i++) { const a = j * (cn + 1) + i, b = a + cn + 1; ci.push(a, a + 1, b, a + 1, b + 1, b); }
    cg.setAttribute("position", new Je(new Float32Array(cp), 3)); cg.setIndex(ci); cg.computeVertexNormals();
    A.isle = bayAdd(A, cg, bayMat({ ...U0 }, `varying vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
      BAY_COMMON + `uniform vec3 uC;varying vec3 vP,vN;void main(){float n=texture2D(uW,vP.xy/60.).b;vec3 c=mix(vec3(.05,.13,.035),vec3(.15,.22,.06),n)*(.45+1.5*max(dot(normalize(vN),uS),0.));float d=length(vP-uC);c=mix(c,vec3(.46,.66,.88),1.-exp(-d/2000.));gl_FragColor=vec4(bayOut(c),1.);}`));
    // หาดทราย
    const sg = new Te(3600, 1, 300, 24), sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setXYZ(i, sp.getX(i), 0, (sp.getY(i) + .5) * 112 - 12);
    A.sand = bayAdd(A, sg, bayMat({ ...U0 }, BAY_COMMON.replace("precision highp float;", "") + BAY_SAND_Y + `varying vec3 vP;varying float vD;void main(){vec3 p=position;vD=p.z;p.z+=shoreZ(p.x+uX);p.y=sandY(vD)+(vD>18.?.35*sin(p.x*.11+uX*.11+vD*.3):0.);vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      BAY_COMMON + `uniform vec3 uC;varying vec3 vP;varying float vD;void main(){vec2 w=vec2(vP.x+uX,vP.z);float a=texture2D(uW,w/13.).b,b=texture2D(uW,w/3.1).r;
        vec3 c=mix(vec3(.60,.46,.29),vec3(.80,.66,.45),a*.7+b*.4);float wet=1.-smoothstep(1.5,6.5,vD+(a-.4)*4.);c*=mix(1.,.50,wet);c=mix(c,vec3(.45,.62,.74),wet*.22);
        float gr=smoothstep(26.,36.,vD+(a-.4)*22.);c=mix(c,mix(vec3(.07,.14,.03),vec3(.16,.23,.06),b),gr);float d=length(vP-uC);c=mix(HAZE,c*1.06,exp(-d/2100.));gl_FragColor=vec4(bayOut(c),1.);}`, { side: Ke }));
    // พืชริมหาด · ต้นมะพร้าว · พุ่มไม้ · โขดหิน (วนซ้ำตามแนวหาดในเชดเดอร์ ไม่ต้องย้ายทีละต้น)
    const L = 1500, wrap = `float wx(float x){return mod(x-uX+${L / 2 - 420}.,${L}.)-${L / 2 - 420}.;}`;
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const is4 = new di(new Te(1, 1), null, 1).instanceMatrix.constructor;   // InstancedBufferAttribute
    const inst = (geo, n, make, vs, fs, tex) => {
      const m = new di(geo, bayMat({ ...U0, ...(tex ? { uL: { value: tex } } : {}) }, BAY_COMMON.replace("precision highp float;", "") + BAY_SAND_Y + wrap + vs, BAY_COMMON + fs, { side: Ke }), n);
      const a = new Float32Array(n * 4), id = new Oe();
      for (let i = 0; i < n; i++) { a.set(make(i), i * 4); m.setMatrixAt(i, id); }
      geo.setAttribute("aO", new is4(a, 4)); m.frustumCulled = !1; A.scene.add(m); return m;
    };
    // ใบมะพร้าววาดครั้งเดียว ใช้ทุกต้น
    const leaf = ccsArcTex(512, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 74; i++) for (const sd of [-1, 1]) {
        const t = i / 74, x = 6 + t * (w - 40), len = (h * .47) * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .86)), .55), e = 160 + Math.random() * 60;
        g.strokeStyle = `rgb(${70 + e * .33 | 0},${60 + e * .55 | 0},${30 + e * .1 | 0})`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 12, h / 2 + sd * len * .6, x + 30, h / 2 + sd * len); g.stroke();
      }
      g.strokeStyle = "#b9b765"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 8, h / 2); g.stroke();
    });
    leaf.colorSpace = ""; A.tex.push(leaf);
    const pg = new qe(), pp = [], pu = [], pi = [];
    const push = (x, y, z, u, v) => (pp.push(x, y, z), pu.push(u, v), pp.length / 3 - 1);
    for (let k = 0; k <= 7; k++) for (let i = 0; i <= 6; i++) { const t = k / 7, a = i / 6 * Math.PI * 2, r = .20 * (1 - t * .5) + .10 * Math.exp(-t * 14); push(Math.cos(a) * r + 1.5 * t * t, t * 8.6, Math.sin(a) * r, -1, t); if (k < 7 && i < 6) { const q = k * 7 + i; pi.push(q, q + 7, q + 1, q + 1, q + 7, q + 8); } }
    for (let f = 0; f < 15; f++) {
      const a = f / 15 * Math.PI * 2 * 2.618, up = .72 - f / 15 * 1.05, len = 3.5 + (f % 3) * .28, dx = Math.cos(a), dz = Math.sin(a);
      for (let k = 0; k <= 6; k++) { const t = k / 6, r = len * (t - .13 * t * t), y = 8.6 + len * (up * t - (.62 + .12 * up) * t * t), wd = .62; for (const sd of [-1, 0, 1]) push(1.5 + dx * r - dz * sd * wd, y - Math.abs(sd) * .22 * (1 - .3 * t), dz * r + dx * sd * wd, t * .985 + .005, .5 + sd * .49); if (k < 6) { const q = pp.length / 3 - 3; pi.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); } }
    }
    pg.setAttribute("position", new Je(new Float32Array(pp), 3)); pg.setAttribute("uv", new Je(new Float32Array(pu), 2)); pg.setIndex(pi); pg.computeVertexNormals();
    inst(pg, 380, (i) => [i / 380 * L + rnd() * 9, 19 + Math.pow(rnd(), 1.4) * 38, .95 + rnd() * .75, rnd() * 6.283],
      `attribute vec4 aO;varying vec3 vP,vN;varying vec2 vUv2;varying float vS;void main(){vec3 p=position*aO.z;float c=cos(aO.w),s=sin(aO.w);mat2 r=mat2(c,s,-s,c);p.xz=r*p.xz;vN=normal;vN.xz=r*vN.xz;
        float h=position.y/8.6;p.x+=h*h*(.35*sin(uT*1.1+aO.x)+.5);p.y+=uv.x>0.?.16*uv.x*sin(uT*2.3+aO.x+uv.x*4.+aO.w):0.;p.x+=wx(aO.x);p.y+=sandY(aO.y);p.z+=shoreZ(p.x+uX)+aO.y;vP=p;vUv2=uv;vS=fract(aO.w*3.7);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `uniform vec3 uC;uniform sampler2D uL;varying vec3 vP,vN;varying vec2 vUv2;varying float vS;void main(){vec3 N=normalize(vN);vec3 c;float d=length(vP-uC);
        if(vUv2.x<0.){float b=.7+.3*sin(vUv2.y*95.);c=vec3(.26,.20,.145)*b*(.45+1.1*max(dot(N,uS),0.));}
        else{vec4 t=texture2D(uL,vUv2);if(t.a<.35)discard;float l=dot(N,uS);c=pow(t.rgb,vec3(2.2))*mix(vec3(.50,.68,.42),vec3(.86,.84,.42),vS)*(.36+.80*abs(l)+.35*max(-l,0.));}
        c=mix(vec3(.46,.66,.88),c,exp(-d/2100.));gl_FragColor=vec4(bayOut(c*1.15),1.);}`, leaf);
    const bg = new we(1, 11, 7), bp = bg.attributes.position;
    for (let i = 0; i < bp.count; i++) { const v = new H().fromBufferAttribute(bp, i), k = 1 + .17 * Math.sin(v.x * 7 + v.y * 3) + .14 * Math.sin(v.z * 9 - v.x * 4) + .10 * Math.sin(v.y * 13 + v.z * 5); bp.setXYZ(i, v.x * k, Math.max(-.2, v.y * k), v.z * k); }
    bg.computeVertexNormals();
    inst(bg, 620, (i) => { const b = rnd(); return [i / 620 * L + rnd() * 6, 31 + b * 48, 2.0 + b * 3.6 + rnd() * 1.4, rnd() * 6.283]; },
      `attribute vec4 aO;varying vec3 vP,vN;varying float vS,vH;void main(){vec3 p=position*aO.z;p.y*=.92+.3*sin(aO.w*5.);float c=cos(aO.w),s=sin(aO.w);mat2 r=mat2(c,s,-s,c);p.xz=r*p.xz*1.15;vN=normal;vN.xz=r*vN.xz;p.x+=wx(aO.x);p.y+=sandY(aO.y)*.8;p.z+=shoreZ(p.x+uX)+aO.y;vP=p;vS=fract(aO.w*7.1);vH=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `uniform vec3 uC;varying vec3 vP,vN;varying float vS,vH;void main(){vec3 w=vP;w.x+=uX;float a=texture2D(uW,vec2(w.x+w.z*.6,w.y*1.2-w.z*.3)/6.).b,b=texture2D(uW,vec2(w.x-w.z*.4,w.y*1.1)/1.9).b;vec3 N=normalize(vN+vec3(a-.4,b-.4,b-a)*1.1);
        vec3 c=mix(vec3(.030,.085,.018),vec3(.115,.185,.035),vS*.6+b*.5);c*=(.30+1.75*max(dot(N,uS),0.))*(.45+.75*smoothstep(-.2,.8,vH))*(.55+.95*a);float d=length(vP-uC);c=mix(vec3(.46,.66,.88),c,exp(-d/2100.));gl_FragColor=vec4(bayOut(c*1.35),1.);}`);
    const rk = new we(1, 12, 8), rp = rk.attributes.position;
    for (let i = 0; i < rp.count; i++) { const v = new H().fromBufferAttribute(rp, i), k = 1 + .22 * Math.sin(v.x * 5 + v.y * 4 + 1) + .20 * Math.sin(v.z * 6 - v.y * 5); rp.setXYZ(i, v.x * k * 1.3, v.y * k * .72, v.z * k); }
    const rk2 = rk.toNonIndexed(); rk2.computeVertexNormals();
    const spots = [90, 104, 330, 610, 880, 905, 1190, 1400];
    inst(rk2, 88, (i) => { const c = spots[i % 8], n = (rnd() + rnd() - 1); return [c + n * 26, -7 + rnd() * 9 + Math.abs(n) * 4, .7 + rnd() * rnd() * 3.0, rnd() * 6.283]; },
      `attribute vec4 aO;varying vec3 vP,vN;void main(){float c=cos(aO.w),s=sin(aO.w);mat2 r=mat2(c,s,-s,c);vec3 p=position*aO.z;p.xz=r*p.xz;vN=normal;vN.xz=r*vN.xz;p.x+=wx(aO.x);p.y+=sandY(aO.y)*.5+.1;p.z+=shoreZ(p.x+uX)+aO.y;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      `uniform vec3 uC;varying vec3 vP,vN;void main(){vec3 N=normalize(vN);float a=texture2D(uW,vec2(vP.x+uX+vP.z,vP.y*1.5)/3.).b;vec3 c=mix(vec3(.018,.015,.014),vec3(.075,.062,.052),a)*(.5+2.*max(dot(N,uS),0.));c=mix(c,vec3(.75,.88,.92),smoothstep(.5,-.1,vP.y+(a-.4)*.8)*.75);float d=length(vP-uC);c=mix(HAZE,c,exp(-d/2100.));gl_FragColor=vec4(bayOut(c),1.);}`);
    // ทะเล + คลื่น (ผิวเดียว)
    A.wave = bayAdd(A, bayWaveGeo(), bayMat({ ...U0, uSky: { value: T(small, !1) } }, BAY_WAVE_V, BAY_WAVE_F), 1);
    baySpray(A);
  }
  // ละอองน้ำ: ปากคลื่นตกกระแทก · ลมพัดยอดคลื่น · ไอน้ำในฟองขาว (คำนวณบนการ์ดจอทั้งหมด)
  const BAY_PT_F = BAY_COMMON + `varying float vA;varying float vB;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float n=texture2D(uW,gl_PointCoord*.35+vB).b;float a=smoothstep(1.,.15,r+(n-.4)*.9)*vA;if(a<.01)discard;gl_FragColor=vec4(bayOut(mix(vec3(.74,.90,.95),vec3(1.1,1.08,1.04),n+.35)),a);}`;
  function baySpray(A) {
    const n = 1500, p = new Float32Array(n * 3), v = new Float32Array(n * 4), S = bayShapes(), t = [0, 0, 0, 0], r = Math.random;
    for (let i = 0; i < n; i++) {
      const k = i / n;
      if (k < .52) { const s = -11 + 18.5 * Math.pow(r(), .8); p.set([s, .1, s < -9 ? 3 : 3.5 + r() * .7], i * 3); v.set([1.6 + r() * 3.6, .8 + r() * 3.4, .35 + r() * .9, r()], i * 4); }
      else if (k < .72) { const s = -4 + 34 * r(); S.at(s, S.near + 1, t); p.set([s, t[1] - .05, t[0]], i * 3); v.set([.5 + r() * 1.3, -2.2 - r() * 4, .16 + r() * .4, r()], i * 4); }
      else { const s = -8 - 46 * Math.pow(r(), 1.5); S.at(s, S.near + (r() * 40 | 0), t); p.set([s, t[1], t[0] + r() * 4], i * 3); v.set([1 + r() * 2.6, r() * 2 - .6, .5 + r() * 1.5, r()], i * 4); }
    }
    const g = new qe(); g.setAttribute("position", new Je(p, 3)); g.setAttribute("aV", new Je(v, 4));
    const m = new bs(g, bayMat({ ...A.U, uPx: A.uPx = { value: 700 } }, `attribute vec4 aV;uniform float uT,uPx;varying float vA,vB;void main(){float l=fract(uT*(.55+.4*aV.w)+aV.w*17.3),t=l*1.35;vec3 p=position+vec3(-4.2*t+sin(aV.w*90.)*t,aV.x*t-3.6*t*t,aV.y*t);
      vA=smoothstep(0.,.10,l)*(1.-l)*(1.-l)*.62;vB=aV.w;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(uPx*aV.z*(.45+1.5*l)/max(.6,-q.z),260.);vA*=smoothstep(.8,3.2,-q.z);}`, BAY_PT_F, { transparent: !0, depthWrite: !1 }));
    m.frustumCulled = !1; m.renderOrder = 5; A.scene.add(m);
    // ละอองจากบอร์ด/ท่ากระโดด
    const N = 240, dp = new Float32Array(N * 3), da = new Float32Array(N * 3), dg = new qe(); dg.setAttribute("position", new Je(dp, 3)); dg.setAttribute("aA", new Je(da, 3));
    const dm = new bs(dg, bayMat({ ...A.U, uPx: A.uPx }, `attribute vec3 aA;uniform float uPx;varying float vA,vB;void main(){vA=aA.x;vB=aA.z;vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(uPx*aA.y/max(.5,-q.z),220.);vA*=smoothstep(.5,2.,-q.z);}`, BAY_PT_F, { transparent: !0, depthWrite: !1 }));
    dm.frustumCulled = !1; dm.renderOrder = 6; A.scene.add(dm);
    A.dr = { N, dp, da, dg, i: 0, v: Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, t: 1, l: 1, s: 0 })) };
    // รอยฟองหลังบอร์ด
    const W = A.wk = { n: 46, h: [], next: 0 }, wp = new Float32Array(W.n * 9), wa = new Float32Array(W.n * 9), wi2 = [];
    for (let i = 0; i < W.n - 1; i++) for (const k of [0, 1]) { const a = i * 3 + k; wi2.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    const wg = new qe(); wg.setAttribute("position", new Je(wp, 3)); wg.setAttribute("aW", new Je(wa, 3)); wg.setIndex(wi2);
    W.p = wp; W.a = wa; W.g = wg;
    W.m = bayAdd(A, wg, bayMat(A.U, `attribute vec3 aW;varying vec3 vW;void main(){vW=aW;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z-=.0006*gl_Position.w;}`,
      BAY_COMMON + `varying vec3 vW;void main(){float e=1.-abs(vW.y);float f=texture2D(uW,vec2(vW.z/3.1,vW.y*.33)).b*.65+texture2D(uW,vec2(vW.z/.9,vW.y*.9+.3)).b*.45;float a=smoothstep(.95-vW.x*.75,1.15-vW.x*.55,f*.75+e*.55)*vW.x;if(a<.01)discard;gl_FragColor=vec4(bayOut(vec3(.92,1.02,1.03)),a*.95);}`, { transparent: !0, depthWrite: !1, side: Ke }), 3);
  }
  function bayDrop(A, p, vx, vy, vz, life, size) {
    const D = A.dr, i = D.i = (D.i + 1) % D.N, v = D.v[i];
    D.dp[i * 3] = p.x; D.dp[i * 3 + 1] = p.y; D.dp[i * 3 + 2] = p.z; v.x = vx; v.y = vy; v.z = vz; v.t = 0; v.l = life; v.s = size * (.3 + .4 * Math.random()); D.da[i * 3 + 2] = Math.random();
  }
  function bayDrops(A, dt) {
    const D = A.dr;
    for (let i = 0; i < D.N; i++) {
      const v = D.v[i]; if (v.t >= v.l) { D.da[i * 3] = 0; continue; }
      v.t += dt; v.y -= 7 * dt; D.dp[i * 3] += v.x * dt; D.dp[i * 3 + 1] += v.y * dt; D.dp[i * 3 + 2] += v.z * dt;
      const t = Math.min(1, v.t / v.l); D.da[i * 3] = (1 - t) * .8; D.da[i * 3 + 1] = v.s * (.5 + 1.4 * t);
    }
    D.dg.attributes.position.needsUpdate = D.dg.attributes.aA.needsUpdate = !0;
  }

  // ---------- เสียงคลื่น (ใช้ไฟล์เสียงทะเลชุดเดิมของเกม) ----------
  function bayAudio(A, on) {
    const ctx = zh; if (!ctx || ctx.state !== "running") return;
    if (!on) { for (const t of A.snd ?? []) { t.closed = !0; t.gain.gain.setTargetAtTime(0, ctx.currentTime, .12); if (t.src.buffer) t.src.stop(ctx.currentTime + .7); } A.snd = null; return; }
    A.snd ??= ["shore", "swell"].map((k) => surfTrack(ctx, k));
    const tube = A.r.tube, near = Math.max(0, 1 - Math.max(0, A.r.s) / 45);
    A.snd.forEach((t, i) => t.gain.gain.setTargetAtTime((i ? .10 + .34 * near + .28 * tube : .10 + .12 * near) * (t.fallback ? .05 : 1) * (A.done ? .5 : 1), ctx.currentTime, .15));
  }

  // ---------- ตัวเกม ----------
  const BAY_TIME = 75, BAY_GOAL = 2500;
  function baySurfGame() {
    const dog = Le[0]?.rig; if (!dog) return;
    ccsArcStart({
      title: "🌊 อ่าวคลื่นใหญ่", fov: 60, aimSpeed: 0, help: "",
      init(A) {
        A.cam.near = .12; A.cam.far = 5000; A.cam.position.set(-6, 3, 3); A.aim.style.display = "none"; A.wrap.style.cursor = "default";
        A.scene.background = new ae(0x8fc3ea);
        A.wrap.classList.add("bay"); A.status.textContent = "กำลังพาน้องออกทะเล…";
        A.wrap.insertAdjacentHTML("beforeend", '<div class="bayFade"><b>🌊</b><span>กำลังพาน้องออกทะเล…</span></div><div class="bayPops"></div>');
        const cb = document.createElement("button"); cb.className = "mgX bayCam"; cb.textContent = "📷"; cb.setAttribute("aria-label", "สลับมุมกล้อง"); cb.onclick = () => A.flip();
        A.wrap.querySelector(".mgX").before(cb);
        A.flip = () => { A.front = !A.front; A.cut = !0; ke("pop"); };
        // ปุ่มตามตำแหน่งบนแป้น ใช้ได้แม้เปิดแป้นภาษาไทยอยู่
        A.onC = (e) => {
          const k = { KeyW: "w", KeyA: "a", KeyS: "s", KeyD: "d" }[e.code];
          if (k) { e.preventDefault(); e.stopImmediatePropagation(); e.type === "keydown" ? A.keys.add(k) : A.keys.delete(k); if (e.type === "keydown") A.usePtr = !1; }
          else if (e.code === "KeyC") { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === "keydown" && !e.repeat) A.flip(); }
        };
        addEventListener("keydown", A.onC, !0); addEventListener("keyup", A.onC, !0);
        A.r = { s: 66, q: 1.2, vs: 0, vq: 0, V: 11.5, x: 0, tube: 0, tubeT: 0, best: 0, air: 0, spin: 0, th: 0, lean: 0, dead: 0, safe: 2.5, pump: 0, load: 0 };
        A.score = 0; A.lives = 3; A.left = BAY_TIME; A.clock = 0; A.tricks = 0; A.ready = !1;
        const h = new Tc(0xcfeaff, 0x1f7f86, 2.1), d = new hr(0xfff0d6, 3.4); d.position.copy(BAY_SUN).multiplyScalar(30); A.scene.add(h, d, d.target);
        const f = new hr(0xc4eee6, 1.5); f.position.set(-7, 3, 5); A.scene.add(f, f.target);
        bayLoad().then((img) => {
          if (ccsArc !== A) return;
          bayScenery(A, img);
          A.board = new J(); surfDeck343(A.board); A.board.visible = !0; A.scene.add(A.board);
          const root = dog.root; A.dog = dog; A.home = { parent: root.parent, vis: root.visible, pos: root.position.clone(), quat: root.quaternion.clone(), surfing: dog.surfing343 };
          root.visible = !0; A.scene.add(root);
          A.ready = !0; A.warm = 3; A.cut = !0;
          bayTip(A, matchMedia("(pointer:coarse)").matches ? "<b>แตะค้างแล้วลาก</b> บังคับทิศ · ลากซ้าย = เบรกรออุโมงค์ · <b>แตะสั้น ๆ</b> = กระโดด" : "<b>↑↓</b> ไต่ขึ้น–ลงผนังคลื่น · <b>→</b> เร่ง · <b>←</b> เบรกรออุโมงค์ · <b>Space</b> กระโดด · <b>C</b> สลับกล้อง<br>จอย: ก้านซ้าย · Ⓐ กระโดด · Ⓨ กล้อง", 7500);
        }).catch(() => { if (ccsArc !== A) return; ccsArcEnd(); De("🌊 โหลดฉากทะเลไม่สำเร็จ ลองใหม่อีกครั้งนะ", 2600); });
      },
      step: bayStep,
      cleanup(A) {
        removeEventListener("keydown", A.onC, !0); removeEventListener("keyup", A.onC, !0); clearTimeout(A.tipT); bayAudio(A, !1);
        if (A.home) {
          const { parent, vis, pos, quat, surfing } = A.home, root = A.dog.root;
          (parent ?? K).add(root); root.visible = vis; root.position.copy(pos); root.quaternion.copy(quat); A.dog.surfing343 = surfing;
          A.dog.uni.uDeck343.value.set(0, 0); A.dog.uni.uHeadX.value = A.dog.uni.uHeadY.value = A.dog.uni.uHeadZ.value = 0;
        }
        for (const t of A.tex ?? []) t.dispose();
      },
    });
    if (ccsArc) { const A = ccsArc; A.onDown = () => { A.tap = A.usePtr ? performance.now() : 0; if (!A.usePtr) bayJump(A); }; A.onUp = () => { if (A.tap && performance.now() - A.tap < 220) bayJump(A); A.tap = 0; }; }
  }
  function bayTip(A, html, ms) { const h = A.wrap.querySelector(".mgHelp"); h.innerHTML = '<div class="mgTip">' + html + "</div>"; clearTimeout(A.tipT); A.tipT = setTimeout(() => h.querySelector(".mgTip")?.classList.add("fade"), ms); }
  // ป้ายคะแนนลอย — ทีละอัน อันใหม่แทนอันเก่า ไม่ซ้อนกัน
  function bayPop(A, txt, big) { A.wrap.querySelector(".bayPops").innerHTML = '<div class="bayPop' + (big ? " big" : "") + '">' + txt + "</div>"; }
  function bayJump(A) {
    const r = A.r; if (!A.ready || A.done || r.dead || r.air) return;
    if (r.tube > .5) return void bayPop(A, "อยู่ในอุโมงค์ ก้มไว้ก่อน!");
    const f = bayFace(r.s), h = Math.max(0, Math.min(1, r.q / Math.max(1, f)));   // ยิ่งไต่สูงยิ่งลอยสูง
    r.airMax = .75 + .95 * h; r.air = r.airMax; r.big = h > .5; r.airH = .7 + 1.9 * h; r.q0 = r.q; r.q1 = Math.max(.6, r.q * .45); r.turn = 0; r.dir = 0;
    r.p0 = A.pos.clone(); ke("pop");
    for (let i = 0; i < 44; i++) bayDrop(A, A.pos, -4 - Math.random() * 4, 1.5 + Math.random() * 3, (Math.random() - .3) * 3, .7 + Math.random() * .4, .3);
  }
  function bayFall(A) {
    const r = A.r; r.dead = 2.1; r.air = 0; A.lives--; r.tubeT = 0; ke("nope");
    bayPop(A, A.lives > 0 ? "💦 คลื่นกลบแล้ว! เหลือ " + "❤️".repeat(A.lives) : "💦 หมดแรงแล้ว", !0);
    for (let i = 0; i < 170; i++) bayDrop(A, A.pos, -7 + Math.random() * 9, 1 + Math.random() * 5.5, (Math.random() - .4) * 6, .8 + Math.random() * .9, .5 + Math.random() * .8);
  }
  function bayInput(A) {
    let x = (A.keys.has("arrowright") || A.keys.has("d") ? 1 : 0) - (A.keys.has("arrowleft") || A.keys.has("a") ? 1 : 0), y = (A.keys.has("arrowup") || A.keys.has("w") ? 1 : 0) - (A.keys.has("arrowdown") || A.keys.has("s") ? 1 : 0);
    const gp = Array.from(navigator.getGamepads?.() ?? []).find((p) => p && p.connected);
    if (gp) {
      const ax = gp.axes[0] ?? 0, ay = gp.axes[1] ?? 0, b = (i) => !!gp.buttons[i]?.pressed;
      if (Math.abs(ax) > .16) x += ax; if (Math.abs(ay) > .16) y -= ay;
      if (b(14)) x--; if (b(15)) x++; if (b(12)) y++; if (b(13)) y--;
      if (b(3) && !A.padY) A.flip(); A.padY = b(3);
    }
    if (A.usePtr && A.down && performance.now() - (A.tap || 0) > 120) { x += Math.max(-1, Math.min(1, (A.cur.x - .05) * 1.7)); y += Math.max(-1, Math.min(1, (A.cur.y + .15) * 2)); }
    if (A.front) x = -x;   // กล้องหน้า: ซ้ายขวาตามที่ตาเห็น
    return [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
  }
  function bayStep(A, dt) {
    const r = A.r; if (!A.ready) return;
    if (A.warm > 0) { if (--A.warm === 0) { A.wrap.querySelector(".bayFade")?.classList.add("off"); A.clock = 0; } dt = Math.min(dt, .016); }
    A.clock += dt;
    let [ix, iy] = A.done ? [0, 0] : bayInput(A);
    r.V = 11.6 + 1.1 * Math.sin(A.clock * .33);   // หัวม้วนเร่ง–ผ่อนเป็นช่วง
    r.x += r.V * dt; A.U.uX.value = r.x; A.U.uT.value += dt;
    // ----- ตำแหน่งบนคลื่น -----
    if (r.dead) {
      r.dead -= dt; r.s = Math.max(-16, r.s - 5 * dt);
      if (r.dead <= 0) { r.dead = 0; if (A.lives > 0) { r.s = 34; r.q = 1.4; r.vs = r.vq = 0; r.safe = 2; A.cut = !0; } else r.dead = 9; }
    } else {
      const steep = Math.max(0, Math.min(1, (60 - r.s) / 40)), rest = 13.5 + 3 * Math.sin(A.clock * .21);
      let want = ix > .05 ? ix * 4.4 : ix < -.05 ? ix * (r.s > 24 ? 8 : 4.6) : (rest - r.s) * (r.s > 24 ? .26 : .22);
      want = Math.max(-9, Math.min(5, want)) - r.vq * .45;   // พุ่งลงคลื่น = ได้ความเร็ว
      if (r.s > 48) want = Math.min(want, 0);
      if (A.done) want = (22 - r.s) * .6;
      r.vs += (want - r.vs) * (1 - Math.exp(-dt * 2.6)); r.s += r.vs * dt;
      if (r.air) {
        r.air -= dt; if (Math.abs(ix) > .2) r.dir ||= Math.sign(ix) * (A.front ? -1 : 1);
        if (r.air <= 0) {
          r.air = 0; r.q = r.q1; r.vq = -1.5; r.load = 1; r.turn = 0;
          const pts = (r.big ? 250 : 80) + (r.dir ? (r.big ? 250 : 100) : 0); A.score += pts; A.tricks++; ke(r.big ? "coin" : "pop");
          bayPop(A, (r.dir ? (r.big ? "🌀 Air Reverse 360" : "🌀 หมุนตัว") : r.big ? "🚀 ลอยเหนือยอดคลื่น" : "🐾 กระโดด") + " +" + pts, r.big);
          for (let i = 0; i < 60; i++) bayDrop(A, bayPoint(r.s, r.q, new H()), -6 + Math.random() * 5, 1 + Math.random() * 3.5, (Math.random() - .3) * 4, .7 + Math.random() * .5, .35);
        }
      } else {
        const top = bayFace(r.s), g = -(1.1 + 1.6 * steep) * Math.max(0, r.q - 1.5) * .34;
        r.vq += (iy * 5.4 * (.55 + .45 * steep) + g - r.vq) * (1 - Math.exp(-dt * 5)); r.q += r.vq * dt;
        const hi = top * .90; if (r.q > hi) { r.q = hi; r.vq = Math.min(0, r.vq); } if (r.q < -3.2) { r.q = -3.2; r.vq = Math.max(0, r.vq); }
      }
      r.safe = Math.max(0, r.safe - dt);
      if (!A.done && r.s < -4.6) { if (r.safe) r.s = -4.6; else bayFall(A); }
      // ใต้ปากคลื่น: ยืนนอกแนวม่านน้ำก็โดนฟาด
      if (!A.done && !r.dead && !r.air && !r.safe && r.s < 4 && r.q < -1.9) bayFall(A);
    }
    const inTube = !r.dead && !r.air && r.s < 6.2 && r.q > -1.6 ? 1 : 0;
    r.tube += (inTube - r.tube) * (1 - Math.exp(-dt * 6));
    if (inTube && !A.done) {
      r.tubeT += dt; r.best = Math.max(r.best, r.tubeT); A.score += dt * (90 + 30 * Math.min(4, r.tubeT));
      if (r.tubeT > .35 && !r.said) { r.said = !0; bayPop(A, "🌀 เข้าอุโมงค์คลื่นแล้ว!", !0); ke("heart"); }
    } else if (r.tubeT) {
      if (!r.dead && r.tubeT > 1 && r.s > 6) { const b = Math.round(r.tubeT * 60); A.score += b; bayPop(A, "✨ พุ่งออกจากอุโมงค์ " + r.tubeT.toFixed(1) + " วิ +" + b, !0); ke("coin"); r.tubeT = 0; r.said = !1; }
      else if (r.dead || r.s > 7.5) { r.tubeT = 0; r.said = !1; }
    }
    if (!A.done && !r.dead) A.score += dt * 8;
    // ----- วางบอร์ดกับน้อง -----
    const v = bayStep.v ??= { p: new H(), a: new H(), b: new H(), t: new H(), n: new H(), f: new H(), u: new H(), x: new H(), m: new Oe(), q: new At(), c: new H(), l: new H(), e: new H() };
    A.pos ??= new H();
    let u = 0, q = r.q;
    if (r.air) { u = 1 - r.air / r.airMax; q = r.q0 + (r.q1 - r.q0) * u; }
    bayPoint(r.s, q, v.p); bayPoint(r.s, q + .35, v.a); bayPoint(r.s, q - .35, v.b);
    v.t.subVectors(v.a, v.b).normalize();                      // ทิศขึ้นผนัง
    v.n.set(0, -v.t.z, v.t.y);   // ตั้งฉากผิวน้ำ หันออกจากผนังเสมอ
    const climb = Math.max(-1, Math.min(1, r.vq / 5.2)), th = r.air ? .5 * Math.cos(u * Math.PI) : climb * .72;
    r.th += (th - r.th) * (1 - Math.exp(-dt * 8)); r.lean += ((r.air ? 0 : climb) - r.lean) * (1 - Math.exp(-dt * 7)); r.load *= Math.exp(-dt * 6);
    v.f.set(Math.cos(r.th), 0, 0).addScaledVector(v.t, Math.sin(r.th));
    if (r.air) {   // วิถีลอย: พุ่งออกหน้าคลื่นแล้วกลับลงผนัง
      const arc = 4 * u * (1 - u); v.p.y += arc * r.airH; v.p.z += arc * (r.big ? 1.5 : .5);
      v.n.lerp(v.e.set(0, 1, 0), Math.min(1, arc * 1.4)).normalize(); v.f.y += .55 * Math.cos(u * Math.PI);
    } else v.p.y += .03 * Math.sin(A.clock * 7) * (1 + r.tube);
    v.f.normalize();
    v.u.copy(v.n).multiplyScalar(.8).addScaledVector(v.e.set(0, 1, 0), .55 - .25 * r.tube).addScaledVector(v.t, -.10 * r.lean); v.u.addScaledVector(v.f, -v.u.dot(v.f)).normalize();
    if (r.air && r.dir) { const e = u * u * (3 - 2 * u); v.f.applyAxisAngle(v.u, -r.dir * e * Math.PI * 2); }
    v.x.crossVectors(v.u, v.f).normalize(); v.m.makeBasis(v.x, v.u, v.f); v.q.setFromRotationMatrix(v.m);
    A.pos.copy(v.p);
    const B = A.board, root = A.dog.root, uni = A.dog.uni, show = !r.dead;
    B.visible = show; root.visible = show;
    B.position.copy(v.p).addScaledVector(v.u, .10).addScaledVector(v.n, .16 * Math.max(0, 1 - Math.max(0, v.n.y))); B.quaternion.slerp(v.q, r.air ? 1 : 1 - Math.exp(-dt * 14)); if (A.cut) B.quaternion.copy(v.q);
    root.position.copy(B.position); root.quaternion.copy(B.quaternion);
    A.dog.surfing343 = !0; A.dog.body.position.set(0, 0, 0); A.dog.body.rotation.set(0, 0, 0); A.dog.body.scale.set(1, 1, 1);
    uni.uSeat345.value = 0; for (const k of ["uAmp", "uFootOn", "uGal", "uFlop", "uPawF", "uGreeting"]) if (uni[k]) uni[k].value = 0;
    uni.uPawLift.value.set(0, 0, 0, 0); uni.uHindLift.value.set(0, 0, 0, 0); uni.uGnd.value.set(0, A.dog.poseMesh.scale.y, 0, 0);
    uni.uHeadX.value = -.08 + .10 * r.tube - .25 * r.th; uni.uHeadY.value = .28 * r.lean + (A.front ? -.18 : 0); uni.uHeadZ.value = .12 * r.lean;
    uni.uDeck343.value.set(r.lean, .04 + .09 * r.tube + .08 * r.load + .06 * Math.abs(r.lean) + (r.air ? .06 : 0));
    // ----- รอยฟอง + ละอองจากบอร์ด -----
    bayWake(A, dt, q); bayDrops(A, dt);
    if (show && !r.air && (r.tr = (r.tr ?? 0) - dt) <= 0) {
      r.tr = .012; const k = .35 + Math.abs(r.lean) * .9;
      v.c.copy(v.p).addScaledVector(v.f, -.85);
      bayDrop(A, v.c, -r.V * .55 + Math.random() * 1.5, .5 + Math.random() * 1.9 * k, .3 + (Math.random() - .3) * 2.2 * k - r.lean * 1.4, .45 + Math.random() * .4, .13 + .2 * k * Math.random());
    }
    // ----- กล้อง -----
    const tb = r.tube, C = A.cam, base = v.p.y;
    if (r.dead) { v.c.set(Math.max(-3, r.s + 1) + 5, 4.4, 11.5); v.l.set(r.s + 5, 1.6, 1); }
    else if (A.front) { v.c.set(r.s + 5.9 - .9 * tb, 1.15 + base * .42 + (r.air ? .7 : 0), v.p.z + 2.9 - 1.5 * tb); v.l.set(r.s - 2.2, base * .78 + .95 + .15 * tb, v.p.z - .35 + .55 * tb); }
    else { v.c.set(Math.max(-7, r.s - 5.7 + .7 * tb), 1.85 + base * .55 - .35 * tb + (r.air ? .5 : 0), v.p.z + 2.9 - 2.2 * tb); v.l.set(r.s + 6, base * .5 + 1.15 + .30 * tb, v.p.z + .15 + .75 * tb); }
    // เปิดฉาก: กล้องอยู่ฝั่งทะเล เห็นน้อง หาด ต้นมะพร้าว และภูเขาทั้งแนว แล้วค่อยวนมาหลังน้อง
    const it = A.clock < 5.2 && !A.done ? A.clock / 5.2 : 1;
    if (it < 1) { const e = Math.max(0, (it - .55) / .45), k = e * e * (3 - 2 * e); v.e.set(r.s + 3.6 - 5.5 * it, 3.7 + base * .4, v.p.z - 8.8); v.c.lerpVectors(v.e, v.c, k); v.c.y += 1.6 * Math.sin(Math.PI * k); v.e.set(r.s + 1.2, 4.1, v.p.z + 6); v.l.lerpVectors(v.e, v.l, k).lerp(v.e.copy(v.p).setY(v.p.y + 1), .72 * Math.sin(Math.PI * k)); }
    if (tb > .05 && !r.dead) v.c.z = Math.max(-.6, Math.min(3 - .9 * tb, v.c.z));
    if (C.aspect < 1 && !r.dead) { v.l.lerp(v.e.set(v.p.x, v.p.y + 1.1, v.p.z), .62); if (!A.front) v.c.z = v.p.z + (v.c.z - v.p.z) * .55; }   // จอแนวตั้ง: ให้น้องอยู่กลางจอ
    const ck = A.cut || it < 1 ? 1 : 1 - Math.exp(-dt * 4.2);
    A.look ??= v.l.clone(); C.position.lerp(v.c, ck); A.look.lerp(v.l, ck); A.cut = !1;
    if (C.aspect < 1) C.position.addScaledVector(v.e.subVectors(C.position, A.look).setY(.35).normalize(), 1.5 * ck);
    // กล้องอยู่ใต้ปากคลื่นเสมอ ไม่ทะลุม่านน้ำ
    if (!r.dead && it === 1 && C.position.x < 13) {
      const w = Math.min(1, (13 - C.position.x) / 4.5), e = w * w * (3 - 2 * w), n = Math.max(0, Math.min(1, (-2 - C.position.x) / 5)), zm = 5 + (1.9 - .3 * n - 5) * e, ym = 7 + (2.6 - .5 * n - 7) * e;
      C.position.z = Math.min(C.position.z, zm); C.position.y = Math.min(C.position.y, ym);
    }
    C.lookAt(A.look); C.rotateZ((A.front ? -1 : 1) * r.lean * -.045 + Math.sin(A.clock * .9) * .006);
    const fov = (C.aspect < 1 ? 74 : 58) + 15 * tb + (A.front ? 2 : 0); if (Math.abs(C.fov - fov) > .05) { C.fov += (fov - C.fov) * Math.min(1, dt * 4); C.updateProjectionMatrix(); }
    C.updateMatrixWorld();
    A.uPx.value = dn.domElement.height / (2 * Math.tan(C.fov * Math.PI / 360));
    // ฉากไกลเลื่อนผ่าน
    const L = BAY_HILL[2], k0 = Math.floor((r.x - 900) / L); for (const m of A.hills) m.position.x = (k0 + m.userData.k) * L - r.x;
    A.isle.position.set(C.position.x + 1900 - (r.x * .12) % 200, -6, -330);
    bayAudio(A, !0);
    // ----- เวลา คะแนน -----
    if (!A.done) A.left -= dt;
    if (!A.hint && !r.best && A.clock > 16 && !A.done) { A.hint = !0; bayTip(A, "💡 กด <b>←</b> ค้างไว้ รอให้คลื่นม้วนคลุมตัวน้อง แล้วปล่อยเมื่ออยู่ในอุโมงค์", 5000); }
    A.status.textContent = "⭐ " + Math.floor(A.score) + " · " + "❤️".repeat(Math.max(0, A.lives)) + "🖤".repeat(3 - Math.max(0, A.lives)) + " · ⏱ " + Math.max(0, Math.ceil(A.left)) + " วิ" + (r.tubeT > .3 ? " · 🌀 " + r.tubeT.toFixed(1) + " วิ" : "");
    if (!A.done && ((A.left <= 0 && !r.air) || (A.lives <= 0 && r.dead < 8 && r.dead > 0 && r.dead < 1))) bayFinish(A);
  }
  function bayWake(A, dt, q) {
    const W = A.wk, r = A.r, h = W.h;
    if (!r.dead && !r.air && (W.next -= dt) <= 0) { W.next = .055; h.unshift({ x: r.x + r.s - .75, q, t: 0, l: r.lean }); if (h.length > W.n - 1) h.pop(); }
    const a = bayWake.a ??= new H(), b = bayWake.b ??= new H();
    for (let i = 0; i < W.n; i++) {
      const e = i ? h[Math.min(i - 1, h.length - 1)] : { x: r.x + r.s - .55, q, t: 0 }; const o = i * 9;
      if (!e) { W.a[o] = W.a[o + 3] = W.a[o + 6] = 0; continue; }
      if (i) e.t += dt / Math.max(1, i > h.length ? 1e9 : 1);
      const s = e.x - r.x, w = .16 + Math.min(1.25, e.t * .85);
      const al = r.dead || r.air && i < 2 || (i > h.length) ? 0 : Math.max(0, 1 - e.t / 2.3) * (i ? 1 : .8);
      for (let k = 0; k < 3; k++) {
        const qq = e.q + (k - 1) * w; bayPoint(s, qq, a); bayPoint(s, qq + .1, b); const ny = -(b.z - a.z), nz = b.y - a.y, l = Math.hypot(ny, nz) || 1;
        W.p[o + k * 3] = s; W.p[o + k * 3 + 1] = a.y + .035 * Math.abs(ny / l) + .01; W.p[o + k * 3 + 2] = a.z + .035 * nz / l;
        W.a[o + k * 3] = al; W.a[o + k * 3 + 1] = k - 1; W.a[o + k * 3 + 2] = e.x;
      }
    }
    W.g.attributes.position.needsUpdate = W.g.attributes.aW.needsUpdate = !0;
  }
  function bayFinish(A) {
    const r = A.r, sc = Math.floor(A.score), rec = z.surfBay ??= { best: 0, day: -1 }, nb = sc > rec.best;
    if (nb) rec.best = sc;
    const ok = sc >= BAY_GOAL, pay = ok && rec.day !== z.day;
    if (pay) { rec.day = z.day; z.money += 150; Ei(); ke("coin"); }
    _t(z);
    if (A.lives <= 0) { r.dead = 0; r.s = 30; r.q = 1.2; A.cut = !0; }
    ccsArcFinish(A, ok ? "🏄 เจ้าแห่งคลื่นม้วน!" : "🌊 คลื่นลูกนี้สวยมาก!", [
      "คะแนน <em>" + sc + "</em>" + (nb ? " · 🏆 สถิติใหม่!" : " · สถิติ " + rec.best),
      "🌀 อยู่ในอุโมงค์นานสุด " + r.best.toFixed(1) + " วิ · 🚀 " + A.tricks + " ท่า",
      pay ? "ได้รางวัลวันนี้ 150💰" : ok ? "วันนี้รับรางวัลไปแล้ว เล่นเอาสนุกได้" : "ทำให้ได้ " + BAY_GOAL + " คะแนนเพื่อรับ 150💰 (วันละครั้ง)"],
      ["เล่นอีกรอบ", baySurfGame]);
  }

  // ---------- 🏄 ราวกระดานโต้คลื่นบนหาด (ทางเข้า) ----------
  const BAY_RACK = { x: 5.0, z: Rt - 5.5 };
  function bayRack() {
    if (bayRack.g) return;
    const g = bayRack.g = new J(), wood = ccsArcMat(0x8a5c36, .78), dark = ccsArcMat(0x5d3a22, .8);
    const bar = (w, h, d, x, y, zz, rx = 0, rz = 0, m = wood) => { const b = ccsArcMesh(g, new ee(w, h, d), m, x, y, zz); b.rotation.set(rx, 0, rz); return b; };
    for (const x of [-1.15, 1.15]) { bar(.11, 2.5, .11, x, 1.2, 0, 0, 0, dark); bar(.07, .95, .07, x, .42, .28, -.62); }
    bar(2.5, .08, .09, 0, 1.12, .07); bar(2.5, .08, .16, 0, .30, .12);
    // กระดานสามแบบ ลายวาดเอง
    const paint = [["#fff2d2", "#ff6a4a", "#0ba7aa"], ["#19b5b8", "#fff4d6", "#0a6f86"], ["#ffd34f", "#ff7f50", "#fff6df"]];
    paint.forEach((c, k) => {
      const tx = ccsArcTex(256, 512, (q, w, h) => {
        q.fillStyle = c[0]; q.fillRect(0, 0, w, h); q.fillStyle = c[1];
        if (k === 0) { q.fillRect(w * .30, 0, w * .11, h); q.fillStyle = c[2]; q.fillRect(w * .59, 0, w * .11, h); }
        else if (k === 1) { q.beginPath(); q.moveTo(0, h * .62); for (let x = 0; x <= w; x += 4) q.lineTo(x, h * .60 + Math.sin(x / w * Math.PI * 3) * 20); q.lineTo(w, h * .74); for (let x = w; x >= 0; x -= 4) q.lineTo(x, h * .70 + Math.sin(x / w * Math.PI * 3 + .4) * 20); q.fill(); q.fillStyle = c[2]; q.fillRect(0, h * .80, w, h * .2); }
        else { q.beginPath(); q.arc(w / 2, h * .36, w * .24, 0, 7); q.fill(); q.fillStyle = c[2]; for (let i = 0; i < 4; i++) q.fillRect(0, h * (.60 + i * .055), w, h * .022); }
      });
      const geo = new we(1, 24, 32), ps = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), zz = ps.getZ(i); uv.setXY(i, x * .5 + .5, y * .5 + .5); ps.setXYZ(i, x * .27 * (1 - .10 * y), y * 1.02, zz * .045); }
      geo.computeVertexNormals();
      const b = ccsArcMesh(g, geo, new X({ map: tx, roughness: .35 }), -.72 + k * .72, 1.06, .19); b.rotation.x = -.10;
    });
    // ป้ายไม้วาดคลื่น (อ่านได้ทั้งสองด้าน)
    const sg = ccsArcTex(768, 256, (q, w, h) => {
      const sk = q.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, "#3f8fdc"); sk.addColorStop(1, "#d3effa"); q.fillStyle = sk; q.fillRect(0, 0, w, h);
      q.fillStyle = "#3f7d3a"; q.beginPath(); q.moveTo(w * .62, h * .72); q.lineTo(w * .74, h * .30); q.lineTo(w * .80, h * .46); q.lineTo(w * .88, h * .22); q.lineTo(w * 1.02, h * .72); q.fill();
      q.fillStyle = "#12a7ab"; q.beginPath(); q.moveTo(0, h); q.lineTo(0, h * .34); q.bezierCurveTo(w * .10, h * .08, w * .24, h * .12, w * .27, h * .42); q.bezierCurveTo(w * .22, h * .30, w * .15, h * .34, w * .16, h * .52); q.bezierCurveTo(w * .18, h * .76, w * .42, h * .74, w, h * .70); q.lineTo(w, h); q.fill();
      q.strokeStyle = "#fff"; q.lineWidth = 9; q.lineCap = "round"; q.beginPath(); q.moveTo(2, h * .33); q.bezierCurveTo(w * .10, h * .08, w * .24, h * .12, w * .27, h * .42); q.stroke();
      q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 88px Mitr,sans-serif"; q.lineWidth = 16; q.lineJoin = "round"; q.strokeStyle = "#0c4a58"; q.strokeText("อ่าวคลื่นใหญ่", w * .60, h * .50); q.fillStyle = "#fff"; q.fillText("อ่าวคลื่นใหญ่", w * .60, h * .50);
    });
    const sm = new X({ map: sg, roughness: .6, emissiveMap: sg, emissive: 0xffffff, emissiveIntensity: .22 });
    bar(2.62, .92, .07, 0, 2.62, 0, 0, 0, dark);
    for (const sd of [1, -1]) { const p = ccsArcMesh(g, new Te(2.5, .82), sm, 0, 2.62, sd * .04); p.rotation.y = sd > 0 ? 0 : Math.PI; }
    g.position.set(BAY_RACK.x, .02, BAY_RACK.z); g.rotation.y = .10; g.traverse((o) => { o.isMesh && (o.castShadow = o.receiveShadow = !0); });
    K.add(g); pt.push({ x: BAY_RACK.x, z: BAY_RACK.z, hw: 1.3, hd: .34 });
  }
  function bayAction(p) {
    if (Se || j.sleeping || ho || ccsLookout) return !1;
    if (Math.hypot(p.x - BAY_RACK.x, p.z - BAY_RACK.z) < 2.3) { bayLoad().catch(() => {}); nt("🏄 โต้คลื่นที่อ่าวคลื่นใหญ่", baySurfGame); return !0; }
    if (surf343.active && surfReady343(p)) { nt("🌊 ไปอ่าวคลื่นใหญ่", baySurfGame); return !0; }
    return !1;
  }
