  // ===== v267: ทะเล FFT 3 ชั้น (พอร์ตจาก bottle-sea ของ StarKnightt, MIT) =====
  // สเปกตรัม JONSWAP + คลื่นยาว → IFFT บน GPU ทุกเฟรม → ได้ความสูง/การเลื่อน/ความชัน/Jacobian (ฟองหัวคลื่น)
  // ใช้เป็นคลื่นเล็กซ้อนบนคลื่นใหญ่เดิม (ccsOceanWaves) ซึ่งยังเป็นตัวกำหนดการลอยตัวของของในเกม
  var ccsFFT = null;
  const CCS_FFT_CASCADES = [
    { size: 233, lo: 0.0001, hi: 0.55 },
    { size: 47, lo: 0.55, hi: 2.4 },
    { size: 11.3, lo: 2.4, hi: 80 },
  ];
  function ccsFFTHash(a, b, c) {
    let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function ccsFFTSpread(s) {
    let sum = 0;
    for (let i = 0; i < 64; i++) sum += Math.pow(Math.abs(Math.cos((-Math.PI + ((i + .5) / 64) * Math.PI * 2) / 2)), 2 * s);
    return 1 / ((sum * Math.PI * 2) / 64);
  }
  function ccsFFTSpectrum() {
    // ลมพัดเข้าหาฝั่ง (-z) เฉียงเล็กน้อย, คลื่นยาวจากทะเลลึกเข้าหาดตรง ๆ
    const G = 9.81, U = 7.2, F = 90000, windDir = Math.atan2(-.94, .34);
    const swell = { wavelength: 64, height: .7, dir: Math.atan2(-1, -.12), spread: 26 };
    const alpha = .076 * Math.pow((U * U) / (F * G), .22), wp = 22 * Math.pow((G * G) / (U * F), 1 / 3);
    const norms = new Map(), norm = (s) => { const k = Math.round(s * 4); if (!norms.has(k)) norms.set(k, ccsFFTSpread(k / 4)); return norms.get(k); };
    const ws = Math.sqrt(G * 2 * Math.PI / swell.wavelength), sigS = ws * .08;
    const swellNorm = ((swell.height / 4) ** 2) / (sigS * Math.sqrt(2 * Math.PI)), swellD = ccsFFTSpread(swell.spread);
    return (kx, kz) => {
      const k = Math.hypot(kx, kz), w = Math.sqrt(G * k), th = Math.atan2(kz, kx), dwdk = G / (2 * w);
      const sigma = w <= wp ? .07 : .09, r = Math.exp(-((w - wp) ** 2) / (2 * sigma * sigma * wp * wp));
      const S = (alpha * G * G / w ** 5) * Math.exp(-1.25 * (wp / w) ** 4) * Math.pow(3.3, r);
      const ratio = w / wp, s = Math.max(.7, Math.min(16, ratio < 1 ? 10 * ratio ** 4 : 10 * ratio ** -2.2));
      let d = th - windDir; d = Math.atan2(Math.sin(d), Math.cos(d));
      let E = S * norm(s) * Math.pow(Math.abs(Math.cos(d / 2)), 2 * s) * Math.exp(-((k * .018) ** 2));
      // Short bands start isotropic. Directional energy is applied during evolution.
      if(k>=.55) E=S/(2*Math.PI)*Math.exp(-((k*.018)**2));
      let ds = th - swell.dir; ds = Math.atan2(Math.sin(ds), Math.cos(ds));
      E += swellNorm * Math.exp(-((w - ws) ** 2) / (2 * sigS ** 2)) * swellD * Math.pow(Math.abs(Math.cos(ds / 2)), 2 * swell.spread);
      return (E * dwdk) / k;
    };
  }
  function ccsFFTSpectrumTex(N) {
    const spectrum = ccsFFTSpectrum(), data = new Float32Array(3 * N * N * 4);
    CCS_FFT_CASCADES.forEach((c, ci) => {
      const dk = Math.PI * 2 / c.size, re = new Float32Array(N * N), im = new Float32Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const nx = x - N / 2, ny = y - N / 2, kx = nx * dk, kz = ny * dk, k = Math.hypot(kx, kz);
        if (k < c.lo || k >= c.hi || x === 0 || y === 0) continue;
        const u1 = Math.max(1e-7, ccsFFTHash(nx, ny, ci * 2 + 1)), u2 = ccsFFTHash(ny, nx, ci * 2 + 2);
        const mag = Math.sqrt(-2 * Math.log(u1)), amp = .5 * Math.sqrt(spectrum(kx, kz)) * dk;
        re[y * N + x] = mag * Math.cos(Math.PI * 2 * u2) * amp;
        im[y * N + x] = mag * Math.sin(Math.PI * 2 * u2) * amp;
      }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x, j = ((N - y) % N) * N + ((N - x) % N), o = (y * 3 * N + ci * N + x) * 4;
        data[o] = re[i]; data[o + 1] = im[i]; data[o + 2] = re[j]; data[o + 3] = -im[j];
      }
    });
    const t = new Hs(data, 3 * N, N, 1023, 1015);
    t.minFilter = t.magFilter = 1003;
    t.needsUpdate = true;
    return t;
  }
  const CCS_FFT_VS = "void main(){gl_Position=vec4(position.xy,0.,1.);}";
  const CCS_FFT_EVOLVE = `
    uniform vec3 heading; uniform sampler2D h0; uniform float t, N; uniform vec3 L;
    void main(){
      int n=int(N); ivec2 px=ivec2(gl_FragCoord.xy);
      int c=px.x/n, pack=px.y/n, x=px.x-c*n, y=px.y-pack*n;
      float len=c==0?L.x:(c==1?L.y:L.z);
      vec2 k=vec2(float(x-n/2),float(y-n/2))*6.28318530718/len;
      float km=length(k);
      if(km<1e-6){gl_FragColor=vec4(0.);return;}
      float w=sqrt(9.81*km);
      vec4 s=texelFetch(h0,ivec2(c*n+x,y),0);
      if(c>0){
        float aligned=clamp(dot(k/km,heading.xz),-1.,1.);
        // RMS-normalized opposing weights preserve conjugate symmetry.
        vec2 lobes=1.+vec2(aligned,-aligned);
        vec2 gain=lobes*lobes*.47809144;
        s*=gain.xxyy;
      }
      float ph=mod(w*t,6.28318530718), cw=cos(ph), sw=sin(ph);
      vec2 h=vec2(s.x*cw+s.y*sw,s.y*cw-s.x*sw)+vec2(s.z*cw-s.w*sw,s.w*cw+s.z*sw);
      vec2 ih=vec2(-h.y,h.x), kn=k/km;
      if(pack==0){
        vec2 dx=ih*kn.x, dz=ih*kn.y, dzdx=-h*(k.x*k.y/km);
        gl_FragColor=vec4(dx.x-dz.y,dx.y+dz.x,h.x-dzdx.y,h.y+dzdx.x);
      } else {
        vec2 sx=ih*k.x, sz=ih*k.y, dxdx=-h*(k.x*k.x/km), dzdz=-h*(k.y*k.y/km);
        gl_FragColor=vec4(sx.x-sz.y,sx.y+sz.x,dxdx.x-dzdz.y,dxdx.y+dzdz.x);
      }
    }`;
  const CCS_FFT_BUTTERFLY = `
    uniform sampler2D src; uniform float N, Ns, vertical;
    void main(){
      int n=int(N), ns=int(Ns); ivec2 px=ivec2(gl_FragCoord.xy);
      ivec2 tile=px/n, loc=px-tile*n;
      bool vert=vertical>.5;
      int j=vert?loc.y:loc.x;
      int m=j%(2*ns), k=m%ns;
      int i0=(j/(2*ns))*ns+k, i1=i0+n/2;
      ivec2 a0=tile*n+(vert?ivec2(loc.x,i0):ivec2(i0,loc.y));
      ivec2 a1=tile*n+(vert?ivec2(loc.x,i1):ivec2(i1,loc.y));
      vec4 u=texelFetch(src,a0,0), v=texelFetch(src,a1,0);
      float ang=3.14159265359*float(k)/float(ns);
      vec2 w=vec2(cos(ang),sin(ang));
      vec2 t0=vec2(v.x*w.x-v.y*w.y,v.x*w.y+v.y*w.x), t1=vec2(v.z*w.x-v.w*w.y,v.z*w.y+v.w*w.x);
      float sgn=m<ns?1.:-1.;
      gl_FragColor=vec4(u.xy+sgn*t0,u.zw+sgn*t1);
    }`;
  const CCS_FFT_UNPACK = `
    uniform vec3 heading; uniform sampler2D src; uniform float N, c, chop, amp, slopeMode;
    void main(){
      int n=int(N); ivec2 px=ivec2(gl_FragCoord.xy);
      float sgn=((px.x+px.y)&1)==1?-1.:1.;
      vec4 a=texelFetch(src,ivec2(int(c)*n+px.x,px.y),0)*sgn;
      vec4 b=texelFetch(src,ivec2(int(c)*n+px.x,n+px.y),0)*sgn;
      if(slopeMode>.5){gl_FragColor=vec4(b.x*amp,b.y*amp,b.z*chop*amp,b.w*chop*amp);return;}
      float jxx=1.+b.z*chop*amp, jzz=1.+b.w*chop*amp, jxz=a.w*chop*amp;
      // Maximum principal compression, biased towards the downwind face.
      float pinch=1.-.5*(jxx+jzz-length(vec2(jxx-jzz,2.*jxz)));
      float front=pinch-.4*amp*dot(b.xy,c<.5?vec2(.34,-.94):heading.xz);
      gl_FragColor=vec4(a.x*chop*amp,a.z*amp,a.y*chop*amp,front);
    }`;
  const CCS_FFT_FOAM = `
    uniform vec3 heading; uniform sampler2D d0,d1,prev;
    uniform float dt,reset,wind;
    uniform vec3 L;
    void main(){
      ivec2 px=ivec2(gl_FragCoord.xy);
      vec2 uv=gl_FragCoord.xy/vec2(textureSize(d0,0));
      vec2 front=vec2(texelFetch(d0,px,0).a,texelFetch(d1,px,0).a);
      vec2 fresh=smoothstep(vec2(.067,.084),vec2(.123,.160),front);
      vec2 drift=heading.xz*dt*wind;
      vec2 old=vec2(0.);
      if(reset<.5){
        old.x=textureLod(prev,uv-drift*1.7/L.x,0.).b;
        old.y=textureLod(prev,uv-drift*.84/L.y,0.).a;
      }
      vec2 spawn=fresh*vec2(3.,5.);
      vec2 rate=spawn+vec2(.67,1.62)/(1.+.19*wind);
      gl_FragColor=vec4(fresh,mix(old,spawn/rate,1.-exp(-rate*dt)));
    }`;
  function ccsFFTInit(renderer, N) {
    const ext = renderer.extensions;
    if (!renderer.capabilities.isWebGL2 || !(ext.has("EXT_color_buffer_float") || ext.get("EXT_color_buffer_float"))) return null;
    const work = () => new qn(3 * N, 2 * N, { type: 1015, format: 1023, minFilter: 1003, magFilter: 1003, depthBuffer: !1, generateMipmaps: !1 });
    const surf = () => {
      const rt = new qn(N, N, { type: 1016, format: 1023, minFilter: 1008, magFilter: 1006, wrapS: 1e3, wrapT: 1e3, depthBuffer: !1, generateMipmaps: !0, anisotropy: 4 });
      rt.texture.wrapS = rt.texture.wrapT = 1e3;
      return rt;
    };
    const scene = new pc(), cam = new Ro(-1, 1, 1, -1, 0, 1), quad = new R(new Te(2, 2), void 0);
    quad.frustumCulled = !1; scene.add(quad);
    const mat = (fs, uniforms) => new Qt({ vertexShader: CCS_FFT_VS, fragmentShader: fs, uniforms, depthTest: !1, depthWrite: !1 });
    const L = new H(...CCS_FFT_CASCADES.map((c) => c.size));
    const W = [work(), work()];
    const windScale={value:1}, chops=[1.65,1.24,.86].map(value=>({value}));
    const amps = [{ value: .3 }, { value: .62 }, { value: .7 }];
    const time = { value: 0 }, dt = { value: 1 / 60 }, reset = { value: 1 };
    const passes = [[mat(CCS_FFT_EVOLVE, { heading:ccsSeaHeading, h0: { value: ccsFFTSpectrumTex(N) }, t: time, N: { value: N }, L: { value: L } }), W[0]]];
    let read = 0;
    for (const vertical of [0, 1]) for (let Ns = 1; Ns < N; Ns *= 2) {
      passes.push([mat(CCS_FFT_BUTTERFLY, { src: { value: W[read].texture }, N: { value: N }, Ns: { value: Ns }, vertical: { value: vertical } }), W[1 - read]]);
      read = 1 - read;
    }
    const result = W[read].texture, disp = [], slope = [];
    for (let c = 0; c < 3; c++) {
      const d = surf(), s = surf();
      passes.push([mat(CCS_FFT_UNPACK, { heading:ccsSeaHeading, src: { value: result }, N: { value: N }, c: { value: c }, chop: chops[c], amp: amps[c], slopeMode: { value: 0 } }), d]);
      passes.push([mat(CCS_FFT_UNPACK, { heading:ccsSeaHeading, src: { value: result }, N: { value: N }, c: { value: c }, chop: chops[c], amp: amps[c], slopeMode: { value: 1 } }), s]);
      disp.push(d.texture); slope.push(s.texture);
    }
    const foamRT = [surf(), surf()];
    const foamMats = [0, 1].map((i) => mat(CCS_FFT_FOAM, { heading:ccsSeaHeading, d0: { value: disp[0] }, d1: { value: disp[1] }, wind: windScale, L: {value:L}, prev: { value: foamRT[1 - i].texture }, dt, reset }));
    const out = { N, L, amps, disp, slope, foam: { value: foamRT[0].texture }, last: null, idx: 0 };
    const run = (m, rt) => { quad.material = m; renderer.setRenderTarget(rt); renderer.render(scene, cam); };
    out.step = (t, d, rs) => {
      time.value = t; dt.value = d; reset.value = rs ? 1 : 0;
      const prevRT = renderer.getRenderTarget(), autoClear = renderer.autoClear, shadows = renderer.shadowMap.autoUpdate;
      renderer.autoClear = !1; renderer.shadowMap.autoUpdate = !1;
      for (const [m, rt] of passes) run(m, rt);
      out.idx = 1 - out.idx;
      run(foamMats[out.idx], foamRT[out.idx]);
      out.foam.value = foamRT[out.idx].texture;
      renderer.setRenderTarget(prevRT); renderer.autoClear = autoClear; renderer.shadowMap.autoUpdate = shadows;
    };
    out.update = (t, wind, swell=wind) => {
      // ลมแรง → คลื่นเล็กสูงขึ้น ฟองหัวคลื่นมากขึ้น
      const w = Math.max(.35, Math.min(1.7, wind));
      const energy=Math.max(.35,Math.min(1.7,swell));
      windScale.value=w;
      amps[0].value=.17+.22*energy;
      amps[1].value=.15+.46*w;
      amps[2].value=.38+.22*w;
      chops[0].value=1.35+.28*energy;
      chops[1].value=1.02+.21*w;
      const gap = out.last === null ? Infinity : t - out.last;
      // Seed foam at the current crest after a pause instead of replaying 17 FFT frames.
      if (gap < -.001 || gap > .5) out.step(t,.22,true);
      else out.step(t, Math.max(0, gap), !1);
      out.last = t;
    };
    return out;
  }
  // ===== v267: แผนที่ชายฝั่ง (ความลึกพื้นทะเล, ระยะถึงหิน/เกาะ, พื้นหิน/หญ้าทะเล, ที่กำบังคลื่น) =====
  // r = ความสูงพื้นทะเล (-30..+2 m), g = ระยะถึงสิ่งที่โผล่พ้นน้ำ (0..64 m), b = พื้นหิน, a = ที่กำบังคลื่น
  var ccsCoast = null;
  // v268: โขดหินกลางทะเล (v269: เหลือจุดเดียว อีกจุดย้ายไปเป็นคลื่นกระแทกฐานประภาคาร) (คลื่นซัดแตกเป็นฟอง/ละออง มีเสียง) — x, z, รัศมี, ความสูง
  const CCS_SEA_ROCKS = [
    { x: -36, z: Rt + 46, r: 3.7, h: 4.8, seed: 1.7, rot: .4 },
  ];
  function ccsCoastNoise(x, z) {
    const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
    return (h(xi, zi) * (1 - u) + h(xi + 1, zi) * u) * (1 - v) + (h(xi, zi + 1) * (1 - u) + h(xi + 1, zi + 1) * u) * v;
  }
  function ccsCoastBuild(island) {
    const W = 460, D = 420, x0 = -230, z0 = Rt - 8, n = W * D;
    if (!ccsCoast) {
      const data = new Uint8Array(n * 4), tex = new Hs(data, W, D, 1023, 1009);
      tex.minFilter = tex.magFilter = 1006; tex.wrapS = tex.wrapT = 1001;
      ccsCoast = { tex, data, box: new Kt(x0, z0, W, D) };
    }
    const land = new Uint8Array(n), under = new Float32Array(n).fill(-99), dist = new Float32Array(n);
    const mark = (x, z, r) => {
      for (let gz = Math.floor(z - r - z0); gz <= Math.ceil(z + r - z0); gz++) for (let gx = Math.floor(x - r - x0); gx <= Math.ceil(x + r - x0); gx++)
        if (gx >= 0 && gz >= 0 && gx < W && gz < D && Math.hypot(gx + .5 + x0 - x, gz + .5 + z0 - z) <= r + .5) land[gz * W + gx] = 1;
    };
    // หินกลางทะเลที่รู้ตำแหน่ง: เกาะประภาคาร + เสาสะพาน
    mark(41.05, 166, 9.6);
    for (const r of CCS_SEA_ROCKS) mark(r.x, r.z, r.r * .92);
    for (let z = Rt + 6; z < Rt + 23.5; z += 3.6) { mark(-1.55, z, .1); mark(1.55, z, .1); }
    if (island) {
      const { pos, ox, oz, rocks } = island;
      for (let i = 0; i < pos.length; i += 3) {
        const gx = Math.floor(pos[i] + ox - x0), gz = Math.floor(pos[i + 2] + oz - z0), y = pos[i + 1];
        if (gx < 0 || gz < 0 || gx >= W || gz >= D) continue;
        const c = gz * W + gx;
        if (y > .05) land[c] = 1; else if (y > under[c]) under[c] = y;
      }
      for (const [x, z, r] of rocks) mark(x + ox, z + oz, r * .8);
    }
    // ระยะถึงแผ่นดิน (chamfer สองรอบ)
    for (let i = 0; i < n; i++) dist[i] = land[i] ? 0 : 1e4;
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const i = z * W + x; let d = dist[i];
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (z > 0) { d = Math.min(d, dist[i - W] + 1); if (x > 0) d = Math.min(d, dist[i - W - 1] + 1.414); if (x < W - 1) d = Math.min(d, dist[i - W + 1] + 1.414); }
      dist[i] = d;
    }
    for (let z = D - 1; z >= 0; z--) for (let x = W - 1; x >= 0; x--) {
      const i = z * W + x; let d = dist[i];
      if (x < W - 1) d = Math.min(d, dist[i + 1] + 1);
      if (z < D - 1) { d = Math.min(d, dist[i + W] + 1); if (x < W - 1) d = Math.min(d, dist[i + W + 1] + 1.414); if (x > 0) d = Math.min(d, dist[i + W - 1] + 1.414); }
      dist[i] = d;
    }
    const out = ccsCoast.data;
    for (let gz = 0; gz < D; gz++) for (let gx = 0; gx < W; gx++) {
      const i = gz * W + gx, x = gx + .5 + x0, z = gz + .5 + z0, d = Math.max(0, z - (Rt - 1.35));
      const patch = ccsCoastNoise(x * .045, z * .045), patch2 = ccsCoastNoise(x * .16 + 7, z * .16 - 3);
      // หาดลาดลงช้า ๆ แล้วเป็นไหล่ทวีปตื้น มีสันทราย/แอ่ง ก่อนลึกลงเป็นทะเลเปิด
      let bed = d < 20 ? -Math.min(3, .085 * d + .004 * d * d) : -3 - (d - 20) * .09 - (d - 20) * (d - 20) * .00025;
      bed += (patch - .5) * 2.2 * Math.min(1, d / 30);
      const dl = dist[i];
      if (dl < 70) bed = Math.max(bed, -(.5 + dl * .16 + dl * dl * .006) + (patch2 - .5) * .9);
      if (under[i] > -99) bed = Math.max(bed, under[i]);
      bed = Math.max(-30, Math.min(2, bed));
      let rocky = Math.max(0, Math.min(1, (patch * .75 + patch2 * .25 - .52) * 5));
      rocky = Math.max(rocky, Math.max(0, Math.min(1, (patch2 - .45) * 3)) * Math.max(0, 1 - dl / 22));
      out[i * 4] = Math.round((bed + 30) / 32 * 255);
      out[i * 4 + 1] = Math.round(Math.min(dl, 64) / 64 * 255);
      out[i * 4 + 2] = Math.round(rocky * 255);
      out[i * 4 + 3] = Math.round((.35 + .65 * Math.min(1, dl / 45)) * 255);
    }
    ccsCoast.tex.needsUpdate = true;
    return ccsCoast;
  }
  // GLSL ที่ใช้ร่วม: อ่านแผนที่ชายฝั่ง + คลื่น FFT
  var ccsFFTGL = `
    uniform sampler2D uFd0, uFd1, uFd2, uFs0, uFs1, uFs2, uFfoam, uCoast;
    uniform vec3 uFL; uniform vec4 uCoastBox; uniform float uFFTon;
    vec4 coastAt(vec2 p){
      vec2 uv=(p-uCoastBox.xy)/uCoastBox.zw;
      vec4 c=texture2D(uCoast,uv);
      c=vec4(c.r*32.-30.,c.g*64.,c.b,c.a);
      float e=max(max(-uv.x,uv.x-1.),max(-uv.y,uv.y-1.));
      return mix(c,vec4(-24.,64.,0.,1.),smoothstep(-.03,0.,e));
    }`;

  // ===== v272: ดวงจันทร์ข้างขึ้นข้างแรมตามจันทรคติจริง + แสงจันทร์บนผิวน้ำ =====
  var ccsMoonU = { dir: { value: new H(0, .5, .86) }, k: { value: 0 } };
  // เฟส 0 = เดือนดับ · 0.5 = เต็มดวง (อ้างอิงเดือนดับ 6 ม.ค. 2000 18:14 UTC, รอบ 29.53 วัน)
  function ccsMoonPhase(t = Date.now()) {
    if (typeof window.__moonP === "number") return window.__moonP;
    const x = (t / 864e5 - 10962.76) / 29.530588853;
    return x - Math.floor(x);
  }
  function ccsMoonLit(p) { return (1 - Math.cos(p * Math.PI * 2)) / 2; }
  function ccsMoonPhaseName(p) {
    const n = ["🌑 เดือนดับ", "🌒 ข้างขึ้น (เสี้ยว)", "🌓 ข้างขึ้น 8 ค่ำ (ครึ่งดวง)", "🌔 ข้างขึ้น (เกือบเต็ม)", "🌕 จันทร์เต็มดวง (ขึ้น 15 ค่ำ)", "🌖 ข้างแรม (เกือบเต็ม)", "🌗 ข้างแรม 8 ค่ำ (ครึ่งดวง)", "🌘 ข้างแรม (เสี้ยว)"];
    return n[Math.round(p * 8) % 8];
  }
  // วาดดวงจันทร์ตามเฟส: ด้านสว่าง/ด้านมืดแบ่งด้วยเส้นแบ่งแสง (terminator) · ด้านมืดเห็นจาง ๆ (earthshine)
  var ccsMoonTexCache = { p: -1, tex: null };
  function ccsMoonTexture(base, p) {
    if (ccsMoonTexCache.tex && Math.abs(p - ccsMoonTexCache.p) < .004) return ccsMoonTexCache.tex;
    const S = 256, c = document.createElement("canvas"); c.width = c.height = S;
    const ctx = c.getContext("2d"); ctx.drawImage(base, 0, 0, S, S);
    const img = ctx.getImageData(0, 0, S, S), d = img.data, th = p * Math.PI * 2, ct = Math.cos(th), wax = p < .5;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const nx = (x - 128) / 120, ny = (y - 128) / 120, r2 = nx * nx + ny * ny, i = (y * S + x) * 4;
      if (r2 >= 1) continue;
      const sw = Math.sqrt(1 - ny * ny), edge = ct * sw;
      const lit = wax ? (nx - edge) : (-ct * sw - nx);
      const k = Math.min(1, Math.max(0, lit / .05 + .5));
      const a = .07 + .93 * k;
      d[i] *= .55 + .45 * k; d[i + 1] *= .58 + .42 * k; d[i + 2] *= .7 + .3 * k; d[i + 3] = 255 * a * Math.min(1, (1 - Math.sqrt(r2)) * 120);   // v272: ภาพฐานเดิมโปร่ง 35% → ทำให้ทึบ (จันทร์สว่างจริง)
    }
    ctx.putImageData(img, 0, 0);
    ccsMoonTexCache.tex?.dispose();
    const tex = new ut(c); tex.colorSpace = "srgb";
    return (ccsMoonTexCache = { p, tex }).tex;
  }
