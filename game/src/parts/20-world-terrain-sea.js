  var Rt = 72,
    Ph = -0.12;
  function Lc(i) {
    let e = i - (Rt - 1.35);
    return e <= 0 ? 0 : -Math.min(3, e * 0.085 + e * e * 0.004);
  }
  var oM = `
float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hsh(i),hsh(i+vec2(1,0)),u.x), mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.03; a*=0.5; } return s; }
// ความสูงคลื่นเล็ก ๆ ใช้ทำ normal
float rip(vec2 p, float t){ return sin(p.x*1.7+t*1.9)*0.35 + sin(p.y*2.3-t*1.4+p.x*0.6)*0.3 + fbm(p*0.9+vec2(t*0.25,-t*0.18))*0.9; }
// v128: คลื่นจริงรอบตัวน้อง — จำลองสมการคลื่น (heightfield) บน CPU แล้วส่งมาเป็น texture: x=ความชันแกน x, y=ความชันแกน z, z=ความสูง, w=ความแรงจาง
uniform sampler2D uRipT; uniform vec3 uRipC;
vec4 ripS(vec2 xz){
  vec2 u = (xz - uRipC.xy) / uRipC.z + 0.5;
  float ed = smoothstep(0.0, 0.12, u.x) * (1.0 - smoothstep(0.88, 1.0, u.x)) * smoothstep(0.0, 0.12, u.y) * (1.0 - smoothstep(0.88, 1.0, u.y));
  if (ed <= 0.0) return vec4(0.0);
  float px = 1.0 / 160.0, dx = uRipC.z / 160.0;
  float hl = texture2D(uRipT, u - vec2(px, 0.0)).r, hr = texture2D(uRipT, u + vec2(px, 0.0)).r;
  float hd = texture2D(uRipT, u - vec2(0.0, px)).r, hu = texture2D(uRipT, u + vec2(0.0, px)).r;
  float h = texture2D(uRipT, u).r;
  return vec4((hr - hl) / (2.0*dx), (hu - hd) / (2.0*dx), h, ed);
}
`,
    rM = [];
  // Each travelling crest keeps its weather-weighted draw for its lifetime.
  const ccsWaveSizes = [.48,.68,.87,1.05,1.26,1.49];
  function ccsWaveBank(size) {
    return { values:new Float32Array(size).fill(1), newest:-Infinity };
  }
  const ccsSwellBank = ccsWaveBank(64);
  function ccsDrawWave(wind) {
    const center = 5 * ccsOceanSmooth(.32,1.84,wind);
    const weights = ccsWaveSizes.map((_,i)=>Math.exp(-.34*(i-center)**2));
    let roll = Math.random()*weights.reduce((a,b)=>a+b,0);
    for(let i=0;i<weights.length-1;i++){
      roll-=weights[i];
      if(roll<=0)return ccsWaveSizes[i];
    }
    return ccsWaveSizes[5];
  }
  function ccsFillWaveBank(bank,last,wind) {
    const size=bank.values.length;
    for(let id=Math.max(bank.newest+1,last-size+1);id<=last;id++){
      bank.values[((id%size)+size)%size]=ccsDrawWave(wind);
    }
    bank.newest=last;
  }
  // Keep the long swell shoreward. Turn the short spectrum without rotating
  // any existing wave phases or scrolling the whole sea around the origin.
  const ccsSeaHeading = {value:new H(.34,0,-.94).normalize()};
  const ccsWindTravel={value:new H(0,0,0)};
  let ccsSeaAngle=Math.atan2(-.94,.34), ccsWashSound=null;
  document.addEventListener("visibilitychange",()=>{if(document.hidden && ccsWashSound)ccsWashAudio()});
  function ccsWindWaves(dt){
    const wind=h0.windHeading.value;
    const delta=Math.atan2(wind.z,wind.x)-ccsSeaAngle;
    ccsSeaAngle+=Math.atan2(Math.sin(delta),Math.cos(delta))*(-Math.expm1(-dt/6));
    ccsSeaHeading.value.set(Math.cos(ccsSeaAngle),0,Math.sin(ccsSeaAngle));
    ccsWindTravel.value.addScaledVector(ccsSeaHeading.value,dt*(.16+.24*Math.min(1.8,ccsWindSea)));
  }
  // Two independent loops with different periods. Keep decoded data across beach visits.
  const surfBuffers=new Map();
  function surfTrack(ctx,key){
    const gain=ctx.createGain(), src=ctx.createBufferSource();
    gain.gain.value=0;src.loop=true;
    src.connect(gain).connect(ctx.destination);
    const track={gain,src,closed:false};
    if(!surfBuffers.has(key))surfBuffers.set(key,fetch("surf/"+key+".mp3").then(r=>{
      if(!r.ok)throw Error(r.status);
      return r.arrayBuffer();
    }).then(bytes=>ctx.decodeAudioData(bytes)));
    surfBuffers.get(key).then(buf=>{
      if(track.closed)return;
      src.buffer=buf;src.start(0,Math.random()*buf.duration);
    }).catch(err=>{
      surfBuffers.delete(key);
      if(!track.closed){src.buffer=kM(ctx);src.start();track.fallback=true;}
      console.warn("Surf sample unavailable",key,err);
    });
    return track;
  }
  // Use the incoming set for the impact and the outgoing one for the hiss.
  function surfMix(x,phase,wind,distance){
    const {u,big,k}=ccsReach(x,phase),next=ccsSwellBank.values[((k+1)%64+64)%64];
    const pulse=(center,width)=>Math.exp(-Math.pow(((u-center+1.5)%1-.5)/width,2));
    const impact=pulse(.855,.064)*next, wash=pulse(.08,.155)*(u>.5?next:big);
    const level=1-ccsOceanSmooth(3,48,distance);
    return [level*(.18+.21*wash+.11*impact)*(1-.42*wind),
            level*(.052+.19*wind+.30*impact+.06*wash)];
  }
  function ccsWashAudio(){
    const pos=Le[0]?.pos,ctx=zh;
    if(!ctx)return;
    const distance=pos?Math.abs(pos.z-Rt):Infinity,t=ctx.currentTime;
    if(!j.started||Se||document.hidden||distance>=48){
      if(ccsWashSound)for(const track of ccsWashSound.layers){
        track.closed=true;
        track.gain.gain.setTargetAtTime(0,t,.07);
        if(track.src.buffer)track.src.stop(t+.42);
      }
      ccsWashSound=null;return;
    }
    if(ctx.state!=="running")return;
    const audio=ccsWashSound??={layers:["shore","swell"].map(key=>surfTrack(ctx,key)),next:0};
    if(t<audio.next)return;
    audio.next=t+.05;
    const mix=surfMix(pos.x,ccsSwPh,ccsOceanSmooth(.35,1.75,ccsWindSea),distance);
    audio.layers.forEach((track,i)=>track.gain.gain.setTargetAtTime(
      mix[i]*(track.fallback?.045:1),t,i?.085:.17));
  }
  const coastalStrike = {value:new H(0,0,0)};
  let squallEnergy=0;
  // Two high tides per game day. Ph is the shared reference for floating objects.
  const clubTide={value:0};
  function clubTideHeight(time){return -.115*Math.cos(4*Math.PI*time)}
  function aM(i, e, t, n, s, o) {
    if (ccsOceanOrder) { const O = ccsOceanOrder, ix = e.z > Rt + 7 ? O.sea : O.shore; O.surface.index !== ix && O.surface.setIndex(ix); }
    clubTide.value=clubTideHeight(j.time);
    Ph=-.12+clubTide.value;
    // v183: เฟสคลื่นซัดหาดสะสมทีละเฟรม (คาบ 10 วิ ตอนทะเลสงบ → 7.5 วิ ตอนคลื่นลมแรง แบบหาดจริง)
    let dt = Math.max(0, Math.min(0.1, i - ccsSeaT));
    ccsSeaT = i;
    let ss = ccsSeaState(i, dt);
    const waveWeather = .65*ccsWindSea+.35*ss;
    const lead = ccsOceanWaves[0];
    ccsSwPh = .25 + (lead[2]*i-lead[1]*(Rt+1)-lead[4])/(2*Math.PI);
    // Include the entire mesh offshore and both ends of the beach.
    const newest = Math.ceil((lead[2]*i-lead[4]-lead[1]*(Rt+408)+Math.abs(lead[0])*450)/(2*Math.PI))+2;
    ccsFillWaveBank(ccsSwellBank,newest,waveWeather);
    if (ccsBzCover()) return;   // v350: หน้าร้านเต็มจอ ไม่ต้องคำนวณผิวน้ำบนการ์ดจอ
    ccsNightS += (o - ccsNightS) * Math.min(1, dt * 0.6);   // v183: กลางวัน↔กลางคืนของผิวน้ำเปลี่ยนนุ่ม ๆ ไม่กระพริบ
    for (let r of rM) ((r.uWindSea.value = ccsWindSea), (r.uSea.value = ss), (r.uSwPh.value = ccsSwPh));
    ccsWindWaves(dt);
    // Crossfade directional bands without changing their phase. Keep swash timing.
    const dir=ccsSeaHeading.value, ratio=ccsWindSea/Math.max(.45,ss);
    for(let n=0;n<ccsOceanWaves.length;n++){
      const [kx,kz,,,,k,short]=ccsOceanWaves[n];
      const alignment=(kx*dir.x+kz*dir.z)/k;
      const exposure=n===0?0:Math.min(.6,k*.48);
      ccsBandGain[n]=(1+(ratio-1)*short)*(1+exposure*alignment)
        *(1+squallEnergy*(n===0?.14:n===1?.07:-.16));
    }
    const swimmer=Le[0]?.pos;
    if(swimmer && !Se && j.wade>.15)ccsWaterContact.copy(swimmer);
    else ccsWaterContact.set(0,0,-1000);
    ccsWashAudio();
    ccsFFT && ccsFFT.update(i, ccsWindSea, ss);
    ccsBedCaustK.value = Math.max(0, Math.min(1, (t.y + .02) / .12)) * (h0.daylight?.value ?? 1) * (1 - .8 * (h0.storm?.value ?? 0));
    for (let r of rM)
      ((r.uT.value = i),
        r.uCam.value.copy(e),
        r.uSun.value.copy(t),
        r.uSky.value.copy(n),
        r.uFog.value.copy(s),
        (r.uNight.value = ccsNightS));
  }
  function cM() {
    let i = Y7();
    return (rM.push(i), i);
  }
  function Y7() {
    return {
      uT: { value: 0 },
      uSun: { value: new H(0.4, 0.8, 0.3).normalize() },
      uSky: { value: new ae(12576501) },
      uFog: { value: new ae(14676471) },
      uNight: { value: 0 },
      uCam: { value: new H() },
      uSea: { value: 1 },
      uWindSea: { value: 1 },
      uBandGain:{value:ccsBandGain}, uContact:{value:ccsWaterContact},
      uSeaDir: ccsSeaHeading, uTravel:ccsWindTravel,
      uTide:clubTide, uSwellSizes: { value: ccsSwellBank.values },
      uShoreK: { value: ccsOceanWaves[0][0]/(2*Math.PI) },
      uSwPh: { value: 0 },
      uRipT: { value: ccsRipGet().tex },
      uRipC: { value: ccsRip.c },
    };
  }
  // ===== v128: ทะเลมีชีวิต — สภาพทะเลแรง/เบาสลับกันตามเวลา + ฝน, และคลื่นรอบตัวแบบจำลองฟิสิกส์ =====
  var ccsSeaT = 0,
    ccsSwPh = 0,
    ccsNightS = 0,
    ccsSeaV = 1,
    ccsWindSea = 1,
    ccsRip = null;
  function ccsSeaState(time, dt) {
    const weather = typeof co !== "undefined" ? co?.cur : null;
    const breeze = 0.5 + 0.28*Math.sin(time/48) + 0.16*Math.sin(time/17 + 1.1);
    const gust = 0.5 + 0.5*Math.sin(time/5.3 + Math.sin(time/13));
    const wind = 0.20 + breeze*0.62 + gust*0.16 + (weather?.o ?? 0)*0.33 + (weather?.r ?? 0)*0.99 + ((typeof ccsWxNow !== "undefined" && ccsWxNow?.wind) ? (ccsWxNow.wind - 1) * .75 : 0);
    const squall=ccsOceanSmooth(.56,.96,weather?.o??0)*ccsOceanSmooth(.32,.9,weather?.r??0);
    squallEnergy+=((window.__seaOv?0:squall)-squallEnergy)*-Math.expm1(-dt/(squall>squallEnergy?5:19));
    const target = window.__seaOv || wind;
    // Wind chop builds first. Long swell retains energy after the squall passes.
    ccsWindSea += (target - ccsWindSea) * -Math.expm1(-dt / 3);
    ccsSeaV += (target - ccsSeaV) * -Math.expm1(-dt / (target > ccsSeaV ? 12 : 32));
    return ccsSeaV;
  }
  function ccsRipGet() {
    if (ccsRip) return ccsRip;
    let i = 160,
      e = 18,
      t = new Uint16Array(i * i),
      n = new Hs(t, i, i, Ku, Zi);
    ((n.magFilter = n.minFilter = Bn), (n.wrapS = n.wrapT = Fi), (n.needsUpdate = !0));
    return (ccsRip = { N: i, S: e, dx: e / i, h: new Float32Array(i * i), p: new Float32Array(i * i), d: t, tex: n, c: new H(0, 0, e), acc: 0, live: 0, ph: 0 });
  }
  function ccsRipPoke(i, e, t, n) {
    // ดัน/ยกผิวน้ำเป็นก้อนเกาส์ รัศมี t เมตร สูง n เมตร (ลบ = กดลง)
    let s = ccsRipGet(),
      o = (i - s.c.x) / s.dx + s.N / 2,
      r = (e - s.c.y) / s.dx + s.N / 2,
      a = Math.ceil((t * 2) / s.dx);
    if (o < -a || r < -a || o > s.N + a || r > s.N + a) return !1;
    let c = 1 / ((t / s.dx) * (t / s.dx));
    for (let l = Math.max(1, Math.floor(r - a)); l <= Math.min(s.N - 2, Math.ceil(r + a)); l++)
      for (let h = Math.max(1, Math.floor(o - a)); h <= Math.min(s.N - 2, Math.ceil(o + a)); h++) {
        let f = (h - o) * (h - o) + (l - r) * (l - r);
        f < a * a && (s.h[l * s.N + h] += n * Math.exp(-f * c));
      }
    return ((s.live = 8), !0);
  }
  function ccsRipCenter(i, e) {
    // เลื่อนกริดตามตัวน้อง (ขยับทีละช่อง ข้อมูลคลื่นเดิมยังอยู่)
    let t = ccsRipGet(),
      n = Math.round((i - t.c.x) / t.dx),
      s = Math.round((e - t.c.y) / t.dx);
    if (Math.abs(n) < 12 && Math.abs(s) < 12) return;
    let o = t.N,
      r = new Float32Array(o * o),
      a = new Float32Array(o * o);
    for (let c = 0; c < o; c++) {
      let l = c + s;
      if (l < 0 || l >= o) continue;
      for (let h = 0; h < o; h++) {
        let f = h + n;
        f < 0 || f >= o || ((r[c * o + h] = t.h[l * o + f]), (a[c * o + h] = t.p[l * o + f]));
      }
    }
    ((t.h = r), (t.p = a), (t.c.x += n * t.dx), (t.c.y += s * t.dx));
  }
  var ccsRipDrops = [];
  function ccsRipDrop(i, e, t, n) {
    // หยดน้ำ/ของตกน้ำ: แกว่งขึ้นลงหน่วงลง → ได้คลื่นเป็นชุดวงซ้อนแบบธรรมชาติ (ไม่ใช่วงแหวนแบน)
    let s = ccsRipGet();
    if (Math.abs(i - s.c.x) > s.S * 0.44 || Math.abs(e - s.c.y) > s.S * 0.44) return !1;
    return (ccsRipPoke(i, e, t, -n * 0.6), ccsRipDrops.length < 24 && ccsRipDrops.push({ x: i, z: e, r: t, a: n, t: 0 }), !0);
  }
  function ccsRipFeed(i, e) {
    // ป้อนแรงจากตัวน้อง/ตัวอื่นที่อยู่ในน้ำ: ว่ายแล้วดันน้ำหน้าตัวขึ้น ท้ายตัวยุบ (เกิดคลื่นหัวเรือ+รอยคลื่นท้ายเป็นรูปตัว V เอง) + ตีขาพายน้ำเป็นจังหวะ
    let t = ccsRipGet(),
      n = Le[0];
    if (!n || Se) return;
    if (!Number.isFinite(n.pos.x + n.pos.z)) return;
    let s = go(n.pos.x, n.pos.z);
    (s > 0.06 || ccsRipDrops.length) && ccsRipCenter(n.pos.x, n.pos.z);
    let o = Math.min(2, i * 60),
      r = [n, ...(typeof ml != "undefined" ? ml : [])];
    for (let a of r) {
      if (!a?.pos) continue;
      let c = a === n ? s : go(a.pos.x, a.pos.z);
      if (c < 0.06) continue;
      let l = Math.min(1, (c - 0.04) * 3),
        h = Math.min(4, a.spd ?? 0),
        f = a.dir ?? a.rig?.yaw ?? 0,
        d = Math.sin(f),
        u = Math.cos(f),
        p = Math.sin(e * 15.5 + (a === n ? 0 : 1.7));
      (a.rp = (a.rp ?? 0) + i * (2.4 + h * 0.8));
      let m = Math.sin(a.rp * 6.2832);
      // หัว: ดันน้ำขึ้น, ลำตัว/ท้าย: ยุบ (สัดส่วนกับความเร็ว)
      h > 0.15 && (ccsRipPoke(a.pos.x + d * 0.42, a.pos.z + u * 0.42, 0.28, 0.0009 * Math.min(h, 2.2) * l * o), ccsRipPoke(a.pos.x - d * 0.25, a.pos.z - u * 0.25, 0.3, -0.0009 * Math.min(h, 2.2) * l * o));
      // ตีขาพายน้ำ (สองข้างสลับ) + ตัวลอยขึ้นลงเบา ๆ
      (ccsRipPoke(a.pos.x + u * 0.22, a.pos.z - d * 0.22, 0.16, 0.00035 * m * l * o * (0.6 + h * 0.3)),
        ccsRipPoke(a.pos.x - u * 0.22, a.pos.z + d * 0.22, 0.16, -0.00035 * m * l * o * (0.6 + h * 0.3)),
        ccsRipPoke(a.pos.x, a.pos.z, 0.3, 0.00028 * p * l * o));
    }
    for (let a = ccsRipDrops.length - 1; a >= 0; a--) {
      let c = ccsRipDrops[a];
      ((c.t += i), ccsRipPoke(c.x, c.z, c.r, c.a * Math.sin(c.t * 17) * Math.exp(-c.t * 3.2) * 0.2 * o), c.t > 1.2 && ccsRipDrops.splice(a, 1));
    }
    ccsRipTick(i, e);
  }
  function ccsRipTick(i, e) {
    let t = ccsRipGet();
    if (t.live <= 0) return;
    if ((t.live -= i) <= 0) return void (t.h.fill(0), t.p.fill(0), t.d.fill(0), (t.tex.needsUpdate = !0));
    t.acc = Math.min(t.acc + i, 0.06);
    let n = t.N,
      s = (1.15 / 60 / t.dx) ** 2,
      o = 0.9955;
    for (; t.acc >= 1 / 60; ) {
      t.acc -= 1 / 60;
      let r = t.h,
        a = t.p;
      for (let c = 1; c < n - 1; c++) {
        let l = c * n;
        for (let h = 1; h < n - 1; h++) {
          let f = l + h;
          let v = (2 * r[f] - a[f] + s * (r[f - 1] + r[f + 1] + r[f - n] + r[f + n] - 4 * r[f])) * o;
          a[f] = v > 0.06 ? 0.06 + (v - 0.06) * 0.3 : v < -0.06 ? -0.06 + (v + 0.06) * 0.3 : v; // คลื่นสูงเกินจะแตกตัว (จำกัดความสูง)
        }
      }
      // ขอบกริดดูดซับคลื่น (ไม่สะท้อนกลับ)
      for (let c = 0; c < n; c++)
        for (let l = 0; l < 6; l++) {
          let h = 0.82 + l * 0.03;
          ((a[c * n + l] *= h), (a[c * n + n - 1 - l] *= h), (a[l * n + c] *= h), (a[(n - 1 - l) * n + c] *= h));
        }
      ((t.h = a), (t.p = r));
    }
    let r = t.h,
      a = t.d;
    for (let c = 0; c < r.length; c++) a[c] = as(r[c]);
    ((t.c.z = t.S), (t.tex.needsUpdate = !0));
  }
  var Z7 = (i) => 0.9 * Math.sin(i * 0.11) + 0.5 * Math.sin(i * 0.29 + 1.3) + 0.25 * Math.sin(i * 0.83 + 0.4);
  function lM(i, e, t, n, s) {
    let o = e - Rt + Z7(i),
      r = Math.max(0, Math.min(1, (o + 2.5) / 8.5)),
      a = r * r * (3 - 2 * r);
    return o < 6 ? t.clone().lerp(n, a) : n.clone().lerp(s, Math.min(1, (o - 6) / 25));
  }
  var ccsOceanSwashGL = `
      
      float hs2(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      float vn2(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(hs2(i),hs2(i+vec2(1,0)),u.x), mix(hs2(i+vec2(0,1)),hs2(i+vec2(1,1)),u.x), u.y); }
      float fb2(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<3;i++){ s+=a*vn2(p); p*=2.03; a*=0.5; } return s; }
      // ระยะซัดขึ้นหาดของคลื่นลูกหนึ่ง ณ ตำแหน่ง x (แต่ละลูกแรงไม่เท่ากัน, ตามแนวหาดไม่เท่ากัน = ขอบเป็นแฉก)
      float reach(float x, float t, out float u, out float big){
        float storm = clamp((uSea - 0.75) / 1.1, 0.0, 1.0);
        // v183: t = เฟสสะสม (รอบ) จาก CPU — เดิมใช้ t/คาบ ทำให้ตอนคาบเปลี่ยนตามความแรงทะเล เฟสกระโดด → คลื่นวิ่งเร็วผิดธรรมชาติเป็นบางจังหวะ
        float ph = t - x*uShoreK + .042*sin(x*.143)+.012*sin(x*.39+.8);
        float k = floor(ph); u = fract(ph);
        big = uSwellSizes[int(mod(k,64.0))];
        float lobe = .84 + .22*sin(x*.54+k*1.3) + .13*sin(x*.91-k*.7);
        float R = (3.18+1.25*storm)*big*mix(1.,big,.52)*lobe;
        // ซัดขึ้นเร็ว (เบรกด้วยแรงเสียดทาน/แรงโน้มถ่วง) แล้วไหลลงช้า ๆ
        float run = u < 0.32 ? 1.0 - pow(1.0 - u/0.32, 2.05) : 1.0 - smoothstep(.32,1.,u);
        return R * max(run, 0.0);
      }
      // v351: ฟองร่างแหจริง (ภาพ foam351: R = ลำดับการปกคลุม) — ความหนาแน่นสูงเป็นแพฟอง ต่ำเป็นเส้นใยขาด ๆ
      uniform sampler2D uFm; uniform float uFmOn;
      vec2 foamTex(vec2 p,float dens,float px){
        dens=clamp(dens,0.,.995);
        vec3 a=texture2D(uFm,p/2.9).rgb; float b=texture2D(uFm,mat2(.8,-.6,.6,.8)*p/9.7+.37).b;
        dens=clamp(dens+(b-.5)*1.5*dens*(1.-dens),0.,1.);
        float th=1.-dens, w=.05+min(.4,px*7.);
        float f=smoothstep(th-w,th+.08+w,a.r)*smoothstep(0.,.03,dens);
        f=mix(f,dens*.92,smoothstep(.03,.16,px));
        return vec2(f,clamp(.30+.75*smoothstep(th,th+.55,a.r)+.30*(a.g-.5),0.,1.));
      }
      float swThick;
      float swEdge(float x,float n){ return (vn2(vec2(x*.64,n))-.5)*.78+(vn2(vec2(x*1.7,n+7.))-.5)*.26+(vn2(vec2(x*3.9,n+19.))-.5)*.09; }
      // คืนค่า: x=อยู่ใต้แผ่นน้ำ y=ฟองบนน้ำ z=ทรายเปียกเงา w=คราบฟองค้างบนทราย
      vec4 oceanSwash(vec2 p, float line) {
        float u, big;
        float run = reach(p.x, uSwPh, u, big);
        float px=max(length(dFdx(p)),length(dFdy(p)));
        // v352: รูปขอบน้ำของลูกหนึ่งนิ่งตลอดขาถอย แล้วค่อยเปลี่ยนเป็นของลูกถัดไปตอนซัดขึ้น (เดิมขอบกระโดดตอนเปลี่ยนลูก และลายละเอียดเกินจนเป็นซี่หวี)
        float k=floor(uSwPh - p.x*uShoreK + .042*sin(p.x*.143)+.012*sin(p.x*.39+.8)), storm=clamp((uSea-.75)/1.1,0.,1.);
        float front = line-run + swEdge(p.x, k+smoothstep(0.,.32,u));
        float behind = p.y-front;
        float ebb = smoothstep(.30,.52,u), fade=smoothstep(0.,.05,u)*(1.-smoothstep(.86,1.,u));
        float inWater = smoothstep(-.03-px,mix(.05,.34,ebb)+px,behind);   // ขาถอย: แผ่นน้ำบางลงจนกลืนกับทราย ไม่มีขอบคม
        // แผ่นฟองไหลขึ้นไปกับหัวน้ำ แล้วถูกดึงยืดกลับลงทะเล (วัดจากแนวน้ำ ลายจึงไหลไปกับน้ำจริง ไม่วิ่งเลื่อน)
        vec2 q=vec2(p.x+.10*sin(p.y*1.7+uT*.5),(p.y-line+run*.80)*mix(1.,.86,ebb)+k*3.7);
        float rush=1.-smoothstep(.16,.46,u);
        float back=max(behind,0.);
        float dens=.92*exp(-back*mix(1.15,2.6,ebb))*(.42+.58*rush)
          +(.52*rush+.30*(1.-rush))*exp(-back*mix(.36,.30,ebb))*(1.-.75*smoothstep(.55,.98,u))
          +.30*exp(-pow((behind-1.7-.5*big)*1.1,2.))*(1.-smoothstep(.5,.9,u));
        dens*=mix(.72,1.12,clamp(big,.3,1.3)-.3);
        dens*=smoothstep(0.,mix(.01,.30,ebb),back);
        vec2 f=foamTex(q,dens*fade+.0001,px);
        // ขอบหน้าน้ำ: เส้นฟองหนาเป็นเม็ด ๆ ตอนซัดขึ้น · ขาถอยเหลือขอบนุ่มจาง ๆ ต่อเนื่อง
        float beadN=texture2D(uFm,q/1.9).g;
        float bw=mix(.13,.10,ebb)*(.6+.8*beadN);
        float bead=smoothstep(bw+px,bw*.25,abs(behind-bw*.7))*bw/(bw+px*.6)*mix(1.,.26*(.5+.5*beadN),ebb)*fade;
        float foam=max(f.x*inWater,bead); swThick=mix(f.y,.95,bead);
        // คราบบนทรายหลังน้ำถอย: ของลูกนี้ และของลูกก่อนที่ค่อย ๆ แห้งจนหมดก่อนถูกลบ
        float wet=0., res=0.;
        for(int n=0;n<2;n++){
          float kk=k-float(n),bg=uSwellSizes[int(mod(kk,64.))],age=u+float(n)-.32;
          if(age<0.)continue;
          float lobe=.84+.22*sin(p.x*.54+kk*1.3)+.13*sin(p.x*.91-kk*.7);
          float top=line-(3.18+1.25*storm)*bg*mix(1.,bg,.52)*lobe+swEdge(p.x,kk+1.);   // จุดสูงสุดที่น้ำขึ้นถึงจริง ๆ
          float ins=p.y-top, dry=1.-smoothstep(1.0,1.66,age);
          wet=max(wet,smoothstep(-.06-px,.42+px,ins)*exp(-age*.85)*dry);
          float d1=(.30*smoothstep(0.,.5,ins)*(1.-smoothstep(1.2,3.8,ins))*exp(-age*2.7)+.34*exp(-pow((ins-.16)/.14,2.))*exp(-age*2.))*dry;
          vec2 g=foamTex(p+vec2(kk*3.7,kk*1.9),d1,px);
          res=max(res,g.x*(1.-smoothstep(.8,1.5,age))*.8);
        }
        return vec4(inWater,foam,wet,res*(1.-inWater));
      }`;
  // Gravity waves travel towards the coast at dispersion-dependent speeds.
  // The same terms drive the GPU surface and the CPU buoyancy samples.
  var ccsOceanWaves = [
    // Long shoreward sets, then increasingly dispersed wind ripples.
    [0.15, -1, 36, .43, .6],
    [.034, -1, 23.7, .185, 2.3],
    [.29, -1, 16.4, .104, 1.7],
    [-.18, -1, 12.3, .061, 5.1],
    [.36, -1, 8.9, .045, 4.6],
    [-.52, -1, 6.5, .029, .2],
    [.73, -1, 4.2, .016, 3.5],
  ].map(([x, z, length, amplitude, phase]) => {
    const magnitude = Math.hypot(x, z), k = 2 * Math.PI / length;
    return [x / magnitude * k, z / magnitude * k, Math.sqrt(9.81 * k), amplitude, phase, k, ccsOceanSmooth(.25,1.3,k)];
  });
  const ccsBandGain=new Float32Array(ccsOceanWaves.length).fill(1);
  const ccsWaterContact=new H(0,0,-1000);
  var ccsOceanSurfaceGL = `
  uniform float uT, uSea, uWindSea;
  uniform vec3 uSeaDir, uTravel;
  uniform float uBandGain[${ccsOceanWaves.length}];
  uniform vec3 uContact;
  uniform float uTide, uSwellSizes[64];
  uniform float uShoreK, uSwPh;
  // Parametric cross-section. The crest overtakes its foot, tips down and spreads.
  vec4 shoreRoll(vec2 p){
    float d=p.y-${Rt.toFixed(1)};
    if(d>14. || d< -1.5)return vec4(0.);
    float x=p.x, ph=uSwPh-x*uShoreK+.042*sin(x*.143)+.012*sin(x*.39+.8);
    float u=fract(ph), size=uSwellSizes[int(mod(floor(ph)+1.,64.))];
    float q=d-.85+9.*uTide-15.*(1.-u);
    float fold=smoothstep(.58,.79,u)*(1.-smoothstep(.84,.955,u));
    float crash=smoothstep(.782,.893,u);
    float env=smoothstep(.18,.56,u)*(1.-smoothstep(.865,1.,u));
    float power=env*clamp(.32+.53*size,.45,1.30)*clamp(.38+.66*uSea,.60,1.95)   // v350: วันลมแรง/พายุ คลื่นริมหาดสูงขึ้นชัด วันสงบยังเตี้ย
               *mix(.21,1.,smoothstep(2.,7.,abs(x)))*(.91+.09*sin(.52*x+floor(ph)));
    power=min(power,2.1);
    float front=q/mix(mix(1.65,.72,fold),2.4,smoothstep(-.15,1.45,q));
    float body=exp(-front*front), lip=exp(-2.15*q*q);
    float h=power*(body*(.59+.43*fold-.47*crash)-.21*exp(-1.4*(q+1.15)*(q+1.15))-.28*lip*crash*fold);
    float push=-min(power,1.55)*(.36*body+1.28*fold*lip);
    float froth=smoothstep(.735,.906,u)*(1.-smoothstep(.94,1.,u))*exp(-q*q/(.34+2.9*crash));
    return vec4(h,push,froth,body*power);
  }
  float oceanScale(vec2 p) {
    float d = p.y - ${Rt.toFixed(1)};
    float shoal = smoothstep(-0.6, 4.7, d) * (0.52 + 0.48*smoothstep(6.0, 23.0, d));
    float breakZone = smoothstep(0.0, 3.0, d) * (1.0 - smoothstep(6.0, 18.0, d));
    float groups = 0.90 + 0.10*sin(p.x*0.039 - p.y*0.062 - uT*0.51);
    float pier = 1.0 - 0.53*(1.0 - smoothstep(1.9, 6.8, abs(p.x)))*(1.0 - smoothstep(23.0, 29.0, d));
    float depthLimit = mix(.26,1.0,smoothstep(.4,10.0,d));
    return depthLimit * (shoal + 0.23*breakZone) * groups * pier * clamp(uSea, 0.45, 1.85);
  }
  vec3 oceanWave(vec2 p) {
    vec3 wave = vec3(0.0);
    float size = 1.0;
      float sharp=mix(.14,.29,smoothstep(.4,1.75,uWindSea))*smoothstep(0.,9.,p.y-${Rt.toFixed(1)});
      sharp=mix(.19,sharp,smoothstep(3.,12.,p.y-${Rt.toFixed(1)}));
    vec2 sizeGradient = vec2(0.0);
    ${ccsOceanWaves.map(([x, z, omega, amplitude, offset], index) => `{
      vec2 k = vec2(${x.toFixed(9)}, ${z.toFixed(9)});
      float phase = dot(k,p) - ${omega.toFixed(9)}*uT + ${offset.toFixed(2)};
      ${index===0 ? `float cycle = .25-phase/6.283185307;
      float id = floor(cycle), f = fract(cycle);
      float left = uSwellSizes[int(mod(id,64.0))], right = uSwellSizes[int(mod(id+1.0,64.0))];
      size = mix(left,right,f*f*(3.0-2.0*f));
      sizeGradient = -(right-left)*6.0*f*(1.0-f)*k/6.283185307;` : ""}
      float s = sin(phase), c = cos(phase), a = ${amplitude.toFixed(3)};
      float response=uBandGain[${index}];
      ${index===0?`// Asymmetric leading face, with the same phase in the buoyancy sampler.
      float steep=.14*smoothstep(4.,19.,p.y-${Rt.toFixed(1)})*smoothstep(.6,1.6,uSea);
      wave+=a*response*steep*vec3(2.*s*c,k*(2.*(c*c-s*s)));`:""}
      wave += a * response * vec3(s + sharp*(s*s - 0.5), k * c*(1.0 + 2.*sharp*s));
    }`).join("\n")}
    float offshore=smoothstep(6.,26.,p.y-${Rt.toFixed(1)});
    float weight=1.-.62*offshore;
    sizeGradient*=weight;
    size=mix(1.,size,weight);
    return vec3(size*wave.x, size*wave.yz+wave.x*sizeGradient)*oceanScale(p);
  }
  float oceanBed(float z) {
    float d = max(0.0, z - ${(Rt - 1.35).toFixed(2)});
    return -min(3.0, 0.085*d + 0.004*d*d);
  }
  float oceanBank(float z) {
    return oceanBed(z) + 0.035*(1.0 - smoothstep(${(Rt - 3).toFixed(1)}, ${(Rt - 0.9).toFixed(1)}, z));
  }`;

  // v350: ความแรงคลื่นม้วนริมหาด (สูตรเดียวกับ shoreRoll ใน shader) — ใช้ทั้งของลอยน้ำและละอองคลื่น
  function ccsRollPower(x,u,k,next,sea) {
    const smooth=ccsOceanSmooth;
    return Math.min(2.1,smooth(.18,.56,u)*(1-smooth(.865,1,u))*Math.min(1.30,Math.max(.45,.32+.53*next))*
      Math.min(1.95,Math.max(.60,.38+.66*sea))*(.21+.79*smooth(2,7,Math.abs(x)))*(.91+.09*Math.sin(.52*x+k)));
  }
  function ccsSeaH(x, z) {
    const uniforms = rM[0];
    if (!uniforms) return Ph;
    const time = uniforms.uT.value, d = z - Rt;
    const smooth = ccsOceanSmooth;
    const shoal = smooth(-0.6, 4.7, d) * (0.52 + 0.48 * smooth(6, 23, d));
    const breakZone = smooth(0, 3, d) * (1 - smooth(6, 18, d));
    const groups = 0.90 + 0.10 * Math.sin(x * 0.039 - z * 0.062 - time * 0.51);
    const pier = 1 - 0.53 * (1 - smooth(1.9, 6.8, Math.abs(x))) * (1 - smooth(23, 29, d));
    const depthLimit = .26 + .74 * smooth(.4,10,d);
    const scale = depthLimit * (shoal + 0.23 * breakZone) * groups * pier * Math.max(0.45, Math.min(1.85, uniforms.uSea.value));
    const sharp=.19+((.14+.15*smooth(.4,1.75,uniforms.uWindSea.value))*smooth(0,9,d)-.19)*smooth(3,12,d);
    let height = 0;
    for(let n=0;n<ccsOceanWaves.length;n++){
      const [kx,kz,omega,amplitude,offset]=ccsOceanWaves[n];
      const crest = Math.sin(kx * x + kz * z - omega * time + offset);
      const response=ccsBandGain[n];
      if(n===0)height+=amplitude*response*.14*smooth(4,19,d)*smooth(.6,1.6,uniforms.uSea.value)*Math.sin(2*(kx*x+kz*z-omega*time+offset));
      height += amplitude * response * (crest + sharp * (crest * crest - 0.5));
    }
    const [kx,kz,omega,,offset]=ccsOceanWaves[0];
    const cycle=.25-(kx*x+kz*z-omega*time+offset)/(2*Math.PI);
    const id=Math.floor(cycle), slot=((id%64)+64)%64;
    const sizes=ccsSwellBank.values;
    const size=sizes[slot]+(sizes[(slot+1)%64]-sizes[slot])*smooth(0,1,cycle-id);
    let lift=0;
    if(d>=-1.5 && d<=14){
      const {u,k}=ccsReach(x,ccsSwPh),next=sizes[((k+1)%64+64)%64];
      const q=d-.85+9*clubTide.value-15*(1-u);
      const fold=smooth(.58,.79,u)*(1-smooth(.84,.955,u)),crash=smooth(.782,.893,u);
      const power=ccsRollPower(x,u,k,next,uniforms.uSea.value);
      const width=1.65-.93*fold,front=q/(width+(2.4-width)*smooth(-.15,1.45,q));
      lift=power*(Math.exp(-front*front)*(.59+.43*fold-.47*crash)-.21*Math.exp(-1.4*(q+1.15)*(q+1.15))-.28*Math.exp(-2.15*q*q)*crash*fold);
    }
    return Ph + lift + height * scale * (1+(size-1)*(1-.62*smooth(6,26,d)));
  }

  function ccsOceanSmooth(start, end, value) {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }

  // Match the player to the triangles drawn offshore, including their diagonal.
  var ccsSurfaceGrid;
  function ccsFloatHeight(x,z) {
    if(!ccsSurfaceGrid || z<Rt+1)return ccsSeaH(x,z);
    const {positions,cols,rows}=ccsSurfaceGrid;
    let left=0,right=cols,back=0,front=rows;
    while(right-left>1){
      const mid=(left+right)>>1;
      if(positions.getX(mid)<x)left=mid;
      else right=mid;
    }
    while(front-back>1){
      const mid=(front+back)>>1;
      // After rotateX(-PI/2), row zero is shoreward and Z increases.
      if(positions.getZ(mid*(cols+1))<z)back=mid;
      else front=mid;
    }
    const x0=positions.getX(left), x1=positions.getX(right);
    const z0=positions.getZ(back*(cols+1)), z1=positions.getZ(front*(cols+1));
    // Never extrapolate a distant triangle at a boundary or on a degenerate grid.
    if(!(x0<=x && x<=x1 && z0<=z && z<=z1 && x1>x0 && z1>z0))return ccsSeaH(x,z);
    const u=(x-x0)/(x1-x0), v=(z-z0)/(z1-z0);
    const cross=ccsSeaH(x1,z0), side=ccsSeaH(x0,z1);
    const y=u+v<=1 ? (1-u-v)*ccsSeaH(x0,z0)+u*cross+v*side
                    : (u+v-1)*ccsSeaH(x1,z1)+(1-v)*cross+(1-u)*side;
    if(z>=Rt+4)return y;
    return y*ccsOceanSmooth(1,4,z-Rt)+ccsSeaH(x,z)*(1-ccsOceanSmooth(1,4,z-Rt));
  }
  function ccsFoam351() {
    const on = { value: 0 }, im = new Image(), t = new ut(im); t.wrapS = t.wrapT = 1000; t.anisotropy = 16;
    im.onload = () => { t.needsUpdate = !0; on.value = 1; }; im.src = "/farm/tex/foam351.webp";
    return { uFm: { value: t }, uFmOn: on };
  }
  var ccsBedCaustK = { value: 1 }, ccsOceanOrder = null;
  function hM(scene, highQuality) {
    const uniforms = cM();
    for(const key of ["cloudDensity","cloudOffset","sunCol","storm","rain","daylight","cloudCover"])
      uniforms[key]=h0[key];
    uniforms.uStrike=coastalStrike;
    const material = new Qt({
      uniforms,
      transparent: true,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 world;
        varying vec2 vBase;
        varying float vH; varying vec2 vRoll;
        uniform vec3 uCam;
        ${ccsOceanSurfaceGL}
        ${ccsFFTGL}
        void main() {
          world = (modelMatrix * vec4(position,1.0)).xyz;
          vBase = world.xz;
          vec3 w = oceanWave(world.xz);
          float bank = oceanBank(world.z);
          // v267: คลื่น FFT ซ้อนบนคลื่นใหญ่ (หดลงในน้ำตื้นริมหาด/ข้างเกาะ)
          if (uFFTon > .5) {
            vec4 cst = coastAt(world.xz);
            float damp = smoothstep(.8,12.0,world.z-${Rt.toFixed(1)}) * mix(.3,1.0,smoothstep(0.0,40.0,cst.g));
            float dist = length(uCam.xz-world.xz);
            float lod = clamp(log2(max(dist,1.0)/18.0),0.0,5.0);
            vec3 f = textureLod(uFd0,world.xz/uFL.x,lod*.5).xyz
              + textureLod(uFd1,world.xz/uFL.y,lod).xyz*(1.0-smoothstep(40.0,160.0,dist));
            // At contact the triangle heights must match the CPU sampler.
            // Retain the finer FFT shading while fading out sub-grid displacement.
            float cell=mix(2.4,10.5,smoothstep(51.,62.,world.z-${Rt.toFixed(1)}));
            damp*=smoothstep(cell,cell+5.,length(world.xz-uContact.xz));
            world.xz += f.xz*damp;
            w.x += f.y*damp;
          }
          vec4 roll=shoreRoll(vBase);
          world.z+=roll.y;
          w.x+=roll.x;
          vRoll=roll.zw;
          vH = w.x;
          // Keep the swash sheet above the sloping sand through every trough.
          // Its visible edge is set by coverage, not by triangles crossing the bed.
          world.y = max(world.y + uTide + w.x, bank + 0.065);
          gl_Position = projectionMatrix * viewMatrix * vec4(world,1.0);
        }`,
      fragmentShader: `
        varying vec3 world;
        varying vec2 vBase;
        varying float vH; varying vec2 vRoll;
        uniform float uLowQ, uMoonK;
        uniform vec3 uStrike;
        uniform vec3 uMoon;
        uniform float uNight, storm, rain, daylight, cloudCover;
        uniform sampler2D cloudDensity;
        uniform vec3 cloudOffset,sunCol;
        uniform sampler2D uCl,uCs,uFo; uniform float uV350,uClk;
        // v350: เงาสะท้อนเมฆก้อนชุดเดียวกับบนฟ้า (แสงเช้า/เที่ยง/เย็นตรงกัน)
        vec3 cloudMirror(vec3 d,vec3 sky,vec3 sun,float soft){
          float drift=uClk*.00022,el=max(d.y,.004);
          vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5+drift+.30,pow(clamp(degrees(asin(min(el,1.)))/75.,0.,1.),.8));
          vec4 s=textureLod(uCs,uv,0.); vec3 l=textureLod(uCl,uv,0.).rgb; l=l*l*2.6;
          float wA=.5+.5*cos(atan(sun.z,sun.x)+(drift+.30)*6.2831853+1.5708);
          float L=mix(mix(l.b,l.r,wA),l.g,smoothstep(.12,.62,sun.y));
          vec3 lit=mix(vec3(.86,.90,.97)*(.50+.52*L),sunCol*(.35+.75*L),1.-smoothstep(.06,.34,sun.y))*mix(.10,1.,daylight);
          return mix(sky,lit,s.r*(1.-storm)*(1.-.7*rain)*soft*smoothstep(-.10,.06,sun.y));
        }
        float seaCloud(vec3 dir){
          // v262: ไม่มีชั้นเมฆปื้นแล้ว เหลือเฉพาะฟ้าครึ้มทั้งผืนตอนพายุ
          return clamp(storm*1.1,0.,1.)*smoothstep(.006,.095,dir.y);
        }
        ${ccsOceanSurfaceGL}
        uniform vec3 uSun, uSky, uFog, uCam;
        ${oM}
        ${ccsOceanSwashGL}
        ${ccsFFTGL}
        ${RAIN_RINGS}
        vec2 windSlopes(vec2 p, float t) {
          // Advect two scales of irregular wind chop. Fade unresolved detail per pixel.
          vec2 drift = -uTravel.xz;
          vec2 q = p*1.23 + drift;
          q += vec2(vn(q*.32),vn(q*.37+8.4))*.95;
          vec2 fine = vec2(dot(p,vec2(1.7,2.1)),dot(p,vec2(-2.1,1.7))) - drift*1.4;
          float footprint = max(length(dFdx(p)),length(dFdy(p)));
          return vec2(vn(q+6.3)-vn(q-6.3),vn(q+18.1)-vn(q-18.1))*.13
            + vec2(vn(fine)-.5,vn(fine+22.6)-.5)*.085*(1.0-smoothstep(.08,.35,footprint));
        }
        void main() {
          vec2 p = world.xz;
          float d = p.y - ${Rt.toFixed(1)};
          float line = ${(Rt + 0.85).toFixed(2)} - 9.*uTide;
          float swashWeight = 1.0 - smoothstep(0.4,4.7,d);
          vec4 sheet = vec4(0.0); swThick=.6;
          if (swashWeight > 0.0) {
            sheet = oceanSwash(p,line);
          }
          vec3 swell = oceanWave(p);
          float coverage = mix(smoothstep(-.025,.13,-.12 + uTide + swell.x - oceanBank(p.y)), 1.0, smoothstep(.45,2.7,d));
          coverage = max(coverage, sheet.x*swashWeight);
          if (coverage < .008 && sheet.z < .01 && sheet.w < .01) discard;

          vec3 V = normalize(uCam-world);
          float distanceToEye = length(uCam-world);
          vec4 ripple = ripS(p);
          float windFade = 1.0 - smoothstep(35.0,150.0,distanceToEye);
          vec2 slope = windSlopes(p,uT)*windFade*clamp(uWindSea,.22,1.8) * mix(.48,1.10, smoothstep(0.0,10.0,d));
          vec4 cst = coastAt(vBase);
          float nearF = 1.0 - smoothstep(60.0,320.0,distanceToEye);
          if (uFFTon > .5) {
            // v267: ความชันจากคลื่น FFT ทั้งสามชั้น (mip กรองตามระยะเอง)
            float fdamp = smoothstep(.8,12.0,d) * mix(.35,1.0,smoothstep(0.0,40.0,cst.g));
            vec4 g0 = texture2D(uFs0,vBase/uFL.x), g1 = texture2D(uFs1,vBase/uFL.y), g2 = texture2D(uFs2,vBase/uFL.z);
            if(uLowQ<.5){
              vec2 fine=texture2D(uFs2,mat2(.8,.6,-.6,.8)*vBase*(3.7/uFL.z)+(-.047*uTravel.xz)).xy;
              g2.xy+=mat2(.8,-.6,.6,.8)*fine*.52*(1.-smoothstep(6.,37.,distanceToEye));
            }
            vec2 fsl = (g0.xy+g1.xy+g2.xy)*fdamp;
            vec2 fst = (g0.zw+g1.zw+g2.zw)*fdamp;
            slope = slope*mix(1.0,.3,smoothstep(1.0,10.0,d)) + fsl/max(vec2(1.0)+fst,vec2(.35));
          }
          vec3 N = normalize(vec3(-swell.y,1.0,-swell.z) + vec3(-slope.x-.93*ripple.x*ripple.w,0.0,-slope.y-.93*ripple.y*ripple.w));
          float rainHit=0.,rainLit=0.;
          if(rain>.02&&distanceToEye<46.){   // v351: เม็ดฝนตกเป็นวงบนผิวทะเล
            vec3 rr=wzRing(vBase,uT*1.15,min(1.,rain*1.15))+.8*wzRing(vBase*.62+31.,uT*1.0,min(1.,rain*1.1));float rf=1.-smoothstep(14.,46.,distanceToEye);
            N=normalize(N+vec3(rr.x,0.,rr.y)*.62*rf);rainHit=min(1.,rr.z)*rf;rainLit=clamp(dot(rr.xy,vec2(.55,-.83)),-1.,1.)*rf;
          }
          N=normalize(N+vec3(wzN(vBase*7.+uT*3.)-.5,0.,wzN(vBase*7.3-uT*2.6)-.5)*.22*rain*(1.-smoothstep(30.,90.,distanceToEye)));
          vec3 face=cross(dFdx(world),dFdy(world));
          face*=inversesqrt(max(dot(face,face),1.e-16));
          N=normalize(mix(N,face+.32*vec3(-slope.x,0.,-slope.y),.87*smoothstep(.01,.48,vRoll.y)));
          float viewCos = clamp(dot(N,V),.0,1.0);
          float fresnel = .022 + .94*pow(1.0-viewCos,5.0);
          float depth = max(0.0, -.12 + uTide + vH - oceanBank(p.y));
          float offshore = smoothstep(10.0,45.0,d);
          vec3 sea = mix(vec3(.065,.39,.265),vec3(.008,.076,.15),offshore);
          float crest = smoothstep(.06,.88,swell.x/max(.55,uSea));
          float transmission = crest * (.30 + .70*pow(max(dot(-V,uSun),0.0),2.0));
          sea *= .78 + .27*max(dot(N,uSun),0.0);
          sea += vec3(.025,.43,.26)*transmission*(1.0-uNight);
          // v267: น้ำทะเลแบบดูดกลืนแสง — เห็นทรายฟ้าอมเขียวในที่ตื้น หญ้าทะเล/หินเป็นปื้นเข้ม ทะเลลึกน้ำเงินเขียว
          float sunVis = smoothstep(-.02,.1,uSun.y)*daylight*(1.0-.8*storm)*(1.0-.4*rain);
          vec3 skyAmb = mix(uFog,uSky,.55)*.62;
          float column = max(-cst.r + vH, .3);
          vec3 Tr = refract(-V,N,.75);
          float wPath = min(column/max(-Tr.y,.4),60.0);
          vec2 bp = vBase + Tr.xz*wPath;
          vec4 cb = uLowQ > .5 ? cst : coastAt(bp);
          float bdepth = max(-cb.r,.3);
          // v270: พื้นทะเลกลับเป็นแบบ v267 — ปื้นเงาเข้มเรียบ ๆ (หญ้าทะเล/หิน) บนทราย
          float nb = vn(bp*.11), nb2 = vn(bp*.63+3.1), nb3 = vn(bp*2.3-7.7);
          float rocky = 0.0;
          vec3 bed = vec3(.78,.66,.42)*(.82+.36*nb2);
          // แสงระยิบบนพื้นทราย (caustics) แบบเส้นใยบาง ๆ สว่างไม่เท่ากัน ขยับตามผิวคลื่น
          float caustic = 0.0;
          if (uLowQ < .5) {
            vec2 cp = mod((bp*.21 + N.xz*.35)*6.2831853, 6.2831853) - 250.0;
            vec2 ci = cp; float cc = 1.0;
            for (int n = 0; n < 4; n++) {
              float tt = uT*.42*(1.0 - 3.5/float(n+1));
              ci = cp + vec2(cos(tt-ci.x)+sin(tt+ci.y), sin(tt-ci.y)+cos(tt+ci.x));
              cc += 1.0/length(vec2(cp.x/(sin(ci.x+tt)/.005), cp.y/(cos(ci.y+tt)/.005)));
            }
            cc = 1.17 - pow(cc/4.0, 1.4);
            caustic = pow(abs(cc), 8.0) * (.55 + .9*vn(bp*.27+uT*.05));
          }
          bed *= .9 + caustic*1.1*exp(-bdepth*.17)*nearF*sunVis*mix(1.0,.55,rocky);
          vec3 down = sunCol*(.28+.72*max(uSun.y,.1))*sunVis + skyAmb*.75;
          vec3 through = exp(-vec3(.36,.062,.055)*(wPath+bdepth)*.85);
          float deepness = smoothstep(4.0,24.0,column);
          vec3 scatter = mix(vec3(.004,.19,.185),vec3(.003,.04,.078),deepness);
          vec3 wBody = (bed*through*.62 + scatter*(1.0-exp(-wPath*.2))*.78)*down*.5;
          float toward = pow(max(dot(-V,normalize(vec3(uSun.x,0.0,uSun.z)+1e-4)),0.0),3.0);
          float crestLift = smoothstep(-.1,1.0,vH);
          float lean = clamp(1.0-N.y,0.0,.6)*2.4;
          wBody += vec3(.006,.12,.095)*sunCol*crestLift*(.15+toward*1.5)*(.25+lean)*nearF*.55*sunVis;
          // v272: น้ำใส→น้ำลึกไล่ระดับยาว ขอบเป็นคลื่นธรรมชาติ ไม่เป็นเส้นตรง + ไกลกล้องค่อย ๆ ทึบ · รอบเกาะ/ประภาคารทึบ (ไม่เห็นฐานใต้น้ำ)
          float tz = d + (vn(vBase*.035)-.5)*20.0 + (vn(vBase*.11+3.7)-.5)*6.0;
          float deepMix = max(smoothstep(24.0,64.0,tz), smoothstep(40.0,120.0,distanceToEye)*smoothstep(10.0,30.0,d));
          deepMix = max(deepMix, (1.0-smoothstep(6.0,22.0,cst.g))*smoothstep(28.0,40.0,d));
          // v273: มุมกล้องต่ำ (มองเฉียงผิวน้ำ) → ค่อย ๆ เปลี่ยนเป็นน้ำทึบตามมุมมอง ไม่ใช่ตามระยะ จึงไม่เกิดเส้นขอบใกล้ขอบฟ้า
          float graze = 1.0 - smoothstep(.05,.34,abs(V.y));
          deepMix = max(deepMix, graze*smoothstep(1.5,6.0,d));
          sea = mix(sea, wBody*1.45, deepMix);
          float translucent=smoothstep(.14,.76,vH/max(.55,uSea))*smoothstep(6.,27.,d);
          float rim=smoothstep(.04,.52,dot(N.xz,-uSun.xz)+.22*lean);
          sea+=vec3(.004,.29,.18)*sunCol*sunVis*toward*translucent*nearF*(.25+.92*rim);
          vec3 reflected = reflect(-V,N);
          // ผิวน้ำไกล ๆ คือคลื่นเล็กนับพันเอียงคละกัน จึงสะท้อนฟ้าช่วงที่สูงกว่าขอบฟ้า → ทะเลไกลเป็นน้ำเงิน ไม่ซีดขาว
          float rough350=smoothstep(12.,170.,distanceToEye);
          reflected=normalize(vec3(reflected.x,max(reflected.y,0.)+.05+.24*rough350,reflected.z));
          float elevation=pow(clamp(reflected.y,0.,1.),.58);
          float clearDay=smoothstep(.09,.50,uSun.y)*daylight*(1.-storm)*(1.-rain);
          vec3 sky=mix(mix(uFog,uSky,elevation),mix(vec3(.50,.70,.90),vec3(.035,.20,.60),elevation),.95*clearDay);
          if(uV350>.5)sky=cloudMirror(reflected,sky,uSun,mix(.52,.26,rough350));
          sky=mix(sky,mix(vec3(.085,.11,.16),vec3(.87,.9,.95),daylight),seaCloud(reflected)*.72);
          vec3 color=mix(sea,sky,fresnel);
          // GGX sun glitter. Unresolved wave normals broaden the highlight at the horizon.
          vec3 halfVector=normalize(uSun+V+vec3(0.,.00001,0.));
          float nh=clamp(dot(N,halfVector),0.,1.);
          float nv=max(viewCos,.035),nl=max(dot(N,uSun),0.);
          float alpha=clamp(.045+.027*uWindSea+.32*length(fwidth(N)),.055,.28);
          alpha=max(alpha,mix(.055,.34,smoothstep(.02,.30,vRoll.y)));   // v352: หน้าคลื่นที่กำลังม้วนเป็นผิวหยาบมีฟอง — แสงจันทร์/แดดกระจายนุ่ม ไม่วาบเป็นแผ่นขาว
          float a2=alpha*alpha, denom=(1.-nh*nh)+nh*nh*a2;
          float distribution=a2/(3.14159*denom*denom);
          float fh=.022+.978*pow(1.-clamp(dot(V,halfVector),0.,1.),5.);
          float visibility=.5/max(.025,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
          float sunlight=smoothstep(-.005,.07,uSun.y)*daylight*(1.-.83*storm)*(1.-.52*rain)*(1.-.82*seaCloud(uSun));
          vec3 glitter=sunCol*min(7.,distribution*visibility*fh*nl*3.2)*sunlight;
          // v272: ทางแสงจันทร์บนผิวน้ำ (แรงตามเฟสดวงจันทร์)
          if (uMoonK > .002) {
            vec3 hm=normalize(uMoon+V+vec3(0.,.00001,0.));
            float nhm=clamp(dot(N,hm),0.,1.), nlm=max(dot(N,uMoon),0.);
            float am=a2*.85, dm=(1.-nhm*nhm)+nhm*nhm*am;
            float distM=am/(3.14159*dm*dm);
            float visM=.5/max(.025,nlm*sqrt(nv*nv*(1.-am)+am)+nv*sqrt(nlm*nlm*(1.-am)+am));
            float fhm=.022+.978*pow(1.-clamp(dot(V,hm),0.,1.),5.);
            glitter+=vec3(.78,.85,1.)*min(5.,distM*visM*fhm*nlm*3.2)*uMoonK*(1.-.83*storm)*(1.-.82*seaCloud(uMoon));
          }

          // Foam follows broken crests and disperses as irregular patches with the backwash.
          float foamNoise = fbm(p*vec2(.68,1.05)+vec2(.15*uT,.53*uT));
          float detail = vn(p*6.4+vec2(.28*uT,1.5*uT));
          float broken = smoothstep(.37,.68,foamNoise+detail*.16);
          float breakZone = smoothstep(0.9,2.5,d) * (1.0-smoothstep(8.0,18.0,d));
          float shoalingFoam = smoothstep(.12,.33,swell.x)*breakZone*smoothstep(.50,.78,foamNoise+detail*.12)*.46;
          float crestChop = smoothstep(.25,.92,swell.x/max(.55,uSea));
          float filament = abs(foamNoise + .14*detail - .55);
          float filterWidth = max(.023,fwidth(filament));
          float lace = 1.0-smoothstep(.018,.018+filterWidth,filament);
          float spilling=smoothstep(.04,.36,-dot(swell.yz,uSeaDir.xz)+.16*length(swell.yz));
          float caps = crestChop*crestChop*(.42+.88*spilling)*smoothstep(5.0,21.0,d)
            *mix(.12*broken,.76*lace+.15*broken,windFade)*clamp(uWindSea,.25,1.25);
          float foam = clamp(sheet.y*swashWeight + shoalingFoam + caps,0.0,.94);
          // v267: ฟองหัวคลื่นจาก FFT + ฟองซัดรอบเกาะ/หิน/เสาสะพาน (ระยะถึงแผ่นดินจากแผนที่ชายฝั่ง)
          float shore = cst.g;
          vec2 fdrift = vec2(uT*.011,-uT*.008);
          float lace3 = vn(vBase*.05+fdrift*.5);
          float whitecap = 0.0, residue=0.;
          if (uFFTon > .5) {
            vec2 longCap=texture2D(uFfoam,vBase/uFL.x).rb;
            vec2 shortCap=texture2D(uFfoam,vBase/uFL.y).ga;
            vec2 caps=longCap*smoothstep(12.,48.,shore)+shortCap*.74;
            float broken=mix(.62,1.,smoothstep(.25,.72,lace3));
            // Thin stretched edges survive behind the white front. Gusts open gaps.
            vec2 flow=vBase-uTravel.xz;
            // Crossfade fixed axes so a turning wind does not spin distant foam.
            float closeUp=1.-smoothstep(.07,.26,fwidth(flow.x)+fwidth(flow.y));
            float strands=mix(vn(flow*vec2(6.,1.3)+lace3),vn(flow*vec2(1.3,6.)+lace3),abs(uSeaDir.x));
            float tears=smoothstep(.82,1.65,uWindSea)*smoothstep(.58,.84,lace3)*closeUp;
            float trail=mix(.54,.12+.86*smoothstep(.32,.74,strands),closeUp);
            residue=caps.y*trail*(1.-min(1.,caps.x))*smoothstep(6.,18.,d)*nearF;
            whitecap=min(1.,caps.x*.95+caps.y*trail)*broken*(1.-.78*tears)
              *smoothstep(4.,16.,d)*(1.-.85*smoothstep(45.,190.,distanceToEye))*mix(1.,.45,uNight);
          }
          float pulse = sin(shore*.62 + uT*1.65 + lace3*13.0);
          float surfW = 1.1 + 3.2*smoothstep(.35,.75,lace3);
          float surf = (clamp(.9-shore/(surfW*.9),0.0,.9) + smoothstep(.7,.98,pulse)*clamp(1.0-shore/(surfW*2.8),0.0,1.0)*.6)
            *(1.0-step(63.0,shore))*clamp(.55+.45*uSea,.6,1.4);
          // Wind strips foam off the highest breaking faces, leaving gaps between sets.
          // Follow the leading shoulder of the primary wave, not absolute elevation.
          float front=dot(vBase,vec2(${ccsOceanWaves[0][0].toFixed(9)},${ccsOceanWaves[0][1].toFixed(9)}))
            -uT*${ccsOceanWaves[0][2].toFixed(9)}+${ccsOceanWaves[0][4].toFixed(2)};
          float edge=sin(front-.19+.24*(foamNoise-.5));
          float breaker=smoothstep(.58,.96,storm)*smoothstep(8.,22.,d)
            *smoothstep(.963,.997,edge)*smoothstep(.21,.53,swell.x/max(.55,uSea))
            *smoothstep(.36,.72,lace3+.26*(foamNoise-.5))*(1.-smoothstep(60.,195.,distanceToEye));
          whitecap=max(whitecap,breaker*(.18+.52*broken+.18*lace));
          float fnew = clamp(whitecap + surf*(.55+.5*lace3)*smoothstep(1.0,6.0,d), 0.0, 1.1);
          if(fnew>.001 || residue>.001){
            vec2 qa = vec2(dot(vBase,vec2(.989,.149))*.55, dot(vBase,vec2(-.149,.989))*1.5);   // ฟองยืดไปตามแนวสันคลื่น
            float lumpsF = .42*fbm(qa*.6+fdrift*6.0) + .38*vn(qa*1.9-fdrift*9.0+slope*.4) + .25*vn(vBase*.23);
            float levelF = 1.04 - fnew*1.02;
            float coverF = smoothstep(levelF-.05,levelF+.17,lumpsF)*smoothstep(.02,.12,fnew);
            // ไกลตาเกินจะเห็นลายฟอง → ใช้ค่าเฉลี่ยนุ่ม ๆ แทน (ไม่เป็นเส้นขยุกขยุย)
            coverF = mix(coverF, fnew*.42, smoothstep(28.0,95.0,distanceToEye));
            float thickF = smoothstep(levelF+.05,levelF+.5,lumpsF);
            sea = mix(sea, vec3(.12,.45,.43)*(skyAmb+sunCol*sunVis*.4)*.75, clamp(fnew*.6-coverF*.35,0.0,.45)*.4);
            foam = max(foam, coverF*mix(.45,.95,thickF)+.23*residue*(1.-coverF));
          }
          float aerated=0.,foamH=swThick;
          if(vRoll.x>.01){
            vec2 frothUV=vec2(vBase.x,world.y*1.8+vBase.y+uT*2.7);
            float wash=fbm(frothUV*vec2(2.8,4.6)+foamNoise);
            float flecks=vn(frothUV*17.+detail);
            aerated=smoothstep(.29,.67,vRoll.x*.50+.74*wash+.24*flecks-.23)
                     *smoothstep(.02,.58,vRoll.x);
          }
          foam=max(foam,aerated*(.78+.2*detail));
          // v350: คลื่นแตกเป็นแนวขาววิ่งเข้าหาด ทิ้งลายฟองร่างแหไว้ข้างหลัง แล้วค่อยละลาย (จังหวะเดียวกับคลื่นที่ซัดขึ้นทราย)
          if(uV350>.5 && d>-1. && d<46.){
            float ph=uSwPh-p.x*uShoreK+.042*sin(p.x*.143)+.012*sin(p.x*.39+.8),u=fract(ph);
            float k0=uSwellSizes[int(mod(floor(ph)+1.,64.))],k1=uSwellSizes[int(mod(floor(ph)+2.,64.))],kp=uSwellSizes[int(mod(floor(ph),64.))];
            float wob=(texture2D(uFo,vec2(p.x/31.,.37)).b-.4)*2.4+(texture2D(uFo,vec2(p.x/9.3,.71)).b-.4)*.8;
            float q=d-.85+9.*uTide-15.*(1.-u)+wob, q2=q-15.;            // ลูกใกล้หาด และลูกถัดไปที่กำลังเข้ามา
            float n0=smoothstep(.30,.62,u)*clamp(.35+.62*k0,.35,1.1), n1=smoothstep(.55,.76,u)*(1.-smoothstep(.80,1.,u))*clamp(.10+.62*k1,.1,.85);   // v352: จางหายก่อนเปลี่ยนลูก (เดิมดับทันที = กระพริบ)
            float b0=n0*(1.-smoothstep(.93,1.,u))*smoothstep(-.75,-.10,q)*exp(-max(q,0.)*mix(1.5,.75,u)), t0=n0*smoothstep(0.,.9,q)*exp(-max(q,0.)*.24);
            float b1=n1*smoothstep(-.8,-.10,q2)*exp(-max(q2,0.)*1.5), t1=n1*smoothstep(0.,.9,q2)*exp(-max(q2,0.)*.30);
            float qe=d-.85+9.*uTide+wob, old=clamp(.35+.62*kp,.35,1.1)*pow(1.-u,1.4)*smoothstep(0.,.9,qe)*exp(-max(qe,0.)*.24);   // ฟองค้างของลูกก่อน
            float pier=mix(.35,1.,smoothstep(1.5,6.,abs(p.x)));
            // v351: หัวคลื่นเป็นแพฟองหนา ไหลเป็นริ้วลงหน้าคลื่น ด้านหลังแตกเป็นร่างแหแล้วค่อยละลาย
            float px=max(length(dFdx(p)),length(dFdy(p)));
            vec2 pf=vec2(p.x+.25*sin(p.y*.6+uT*.35),p.y*.80+uT*.10+max(0.,world.y)*1.55*(1.+vRoll.y));   // หน้าคลื่นตั้งชัน: ลายฟองวัดตามผิวจริง ไม่ยืดเป็นแถบ
            float str=texture2D(uFm,vec2(p.x/2.6+.12*sin(p.y+world.y*2.),(p.y+world.y*2.4+uT*1.7)/5.2)).r;
            float dens=clamp((b0+b1)*(.80+.42*str)+max(t0,t1)*.60+old*.60,0.,1.);
            vec2 fm=foamTex(pf,dens,px);
            float white=fm.x;foamH=max(foamH,mix(fm.y,.55+.5*str,clamp((b0+b1)*1.2,0.,1.))*step(.02,white));
            foam=max(foam,clamp(white*pier*mix(1.,.62,smoothstep(40.,130.,distanceToEye)),0.,.97));
            color+=vec3(.02,.20,.17)*(b0+b1)*.35*(1.-uNight)*(1.-.6*storm);
          }
          // Wind tears the spilling lip into streaks that disperse down the face.
          float spill344=smoothstep(.17,.86,vRoll.x+.54*vRoll.y+.35*breaker);
          float reach344=smoothstep(.05,.39,vRoll.y)*(1.-smoothstep(.5,.97,vRoll.y));
          float web344=vn(vBase*vec2(1.8,4.4)+vec2(.24*uT,1.62*uT)+2.4*foamNoise);
          float veins344=1.-smoothstep(.015,.105,abs(web344*.57+foamNoise*.43-.54));
          float streak344=(.52*veins344+.45*broken+.19*detail)*(spill344+.38*reach344);
          foam=max(foam,clamp(streak344+.36*vRoll.x,0.,.98)*(1.-smoothstep(35.,100.,distanceToEye)));
          color+=vec3(.016,.23,.195)*vRoll.y*(1.-fresnel)*(1.-uNight)*(1.-.68*storm);
          color=mix(color,vec3(.032,.49,.42)*mix(1.,.10,uNight),.4*vRoll.y*(1.-foam));
          color=mix(color,color*vec3(.50,.60,.66)+vec3(.018,.026,.034)*daylight,clamp(storm*.75+rain*.35,0.,.9)*(1.-foam*.7));   // v351: ฟ้าครึ้ม ทะเลเข้มอมเทา
          color+=(uFog*.5+.12)*rainHit*.55+uFog*rainLit*(rainLit>0.?.34:.20);
          float path = depth / max(.48,abs(V.y));
          float body = 1.0 - exp(-path * mix(.34,.85,uNight));
          float opacity = mix(.09,.65,body);
          opacity = mix(opacity,1.0,deepMix);
          opacity = max(opacity,fresnel*.60);
          opacity = max(opacity, sheet.x*swashWeight*.29);
          opacity = max(opacity,foam*.97);
          opacity=max(opacity,.89*smoothstep(.03,.55,vRoll.y));
          {   // v350: น้ำตื้นใสอมเขียวฟ้า ไล่เป็นเทอร์ควอยซ์ก่อนถึงน้ำลึก (เดิมเป็นเทาอมทราย)
            float aqua=smoothstep(1.2,9.,d)*(1.-smoothstep(26.,60.,d))*(1.-.40*graze)*sunVis;
            color=mix(color,vec3(.055,.50,.47)*(.55+.55*down),aqua*.46);
            opacity=max(opacity,aqua*.52);
          }
          color=mix(color,vec3(.012,.24,.205)*mix(1.,.11,uNight),.54*vRoll.y*(1.-foam));
          // v350: ฟองรับแสงจริง — เย็นอมส้มชมพู กลางคืนสว่างตามข้างขึ้นข้างแรม มีเนื้อฟองหนาบาง
          vec3 foamC=vec3(.91,.945,.935)*(uV350>.5?mix(.70+.33*foamH,.78+.24*foamH,clamp(storm+rain,0.,1.))+.10*N.z:1.);
          if(uFmOn>.5&&distanceToEye<40.){   // แสงเงานูนของก้อนฟอง
            vec2 sd=normalize(uSun.xz+1e-4)*.045; float e0=texture2D(uFm,vBase/2.9).r,e1=texture2D(uFm,(vBase+sd)/2.9).r;
            foamC*=1.+clamp((e0-e1)*1.5,-.24,.20)*(1.-smoothstep(12.,40.,distanceToEye));
          }
          foamC*=mix(vec3(1.),clamp(skyAmb*.95+sunCol*.62,0.,1.05),(1.-smoothstep(.05,.40,uSun.y))*(1.-uNight));
          foamC*=mix(vec3(1.),vec3(.62,.78,1.)*(.20+.55*uMoonK),uNight);
          foamC=mix(foamC,vec3(.90,.97,1.03)*dot(foamC,vec3(.36)),clamp(.5+storm+rain,0.,1.)*(1.-.6*(1.-smoothstep(.05,.30,uSun.y))*(1.-uNight)));
          color = mix(color,foamC*mix(1.0,.8,storm),foam*.91);
          // Sky fill keeps the water contour readable after sunset.
          color = color*mix(1.0,.44,uNight) + uNight*vec3(.012,.023,.041)
            *(.45+.55*clamp(N.y,0.0,1.0));
          color = mix(color,uFog,smoothstep(132.0,420.0,distanceToEye)*.68);
          glitter*=mix(1.,.07,smoothstep(.01,.22,vRoll.y));
          color+=glitter*(1.-foam)*(1.-.58*smoothstep(130.,420.,distanceToEye));
          // v351: ทรายที่น้ำเพิ่งถอย = เข้มฉ่ำและสะท้อนฟ้าเหมือนกระจก ค่อย ๆ แห้ง + คราบฟองค้าง
          float damp = sheet.z*swashWeight*(1.0-coverage), stain=sheet.w*swashWeight*(1.-coverage);
          float film=.05+.60*pow(1.-clamp(V.y,0.,1.),3.2), filmA=clamp(.42+film*.62,0.,.86);
          vec3 filmC=(sky*film+vec3(.215,.165,.105)*(skyAmb*.8+sunCol*sunVis*.75)*(1.-film))/filmA*mix(1.,.44,uNight)*(1.-.35*smoothstep(.5,0.,sheet.z));
          filmC+=glitter*.35/filmA;
          color = mix(color,mix(filmC,foamC*mix(1.,.44,uNight),stain),max(damp,stain)>.004?1.-coverage:0.);
          if(uStrike.z>.001){
            vec2 ray=uStrike.xy-world.xz;
            vec2 viewAxis=V.xz/max(.001,length(V.xz));
            float stripe=dot(ray/max(.01,length(ray)),viewAxis)+.22*N.x;
            color+=vec3(.52,.69,1.)*uStrike.z*(.09+.24*foam+
              smoothstep(.92,1.,-stripe)*(.32+1.25*fresnel));
          }
          gl_FragColor = vec4(color, max(opacity*coverage,max(damp*filmA,stain*.9)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    ccsFFT = ccsFFTInit(dn, highQuality ? 128 : 64);
    ccsCoastBuild(null);
    Object.assign(uniforms, {
      ...ccsHor.sea, uClk: h0.clock, ...ccsFoam351(),
      uLowQ: { value: highQuality ? 0 : 1 }, uMoon: ccsMoonU.dir, uMoonK: ccsMoonU.k, uFFTon: { value: ccsFFT ? 1 : 0 }, uFL: { value: ccsFFT ? ccsFFT.L : new H(1, 1, 1) },
      uFd0: { value: ccsFFT?.disp[0] ?? null }, uFd1: { value: ccsFFT?.disp[1] ?? null }, uFd2: { value: ccsFFT?.disp[2] ?? null },
      uFs0: { value: ccsFFT?.slope[0] ?? null }, uFs1: { value: ccsFFT?.slope[1] ?? null }, uFs2: { value: ccsFFT?.slope[2] ?? null },
      uFfoam: ccsFFT ? ccsFFT.foam : { value: null }, uCoast: { value: ccsCoast.tex }, uCoastBox: { value: ccsCoast.box },
    });
    const surface = new Te(900, 420, highQuality ? 354 : 226, highQuality ? 288 : 188);
    surface.rotateX(-Math.PI / 2);
    const vertices = surface.getAttribute("position");
    for (let index = 0; index < vertices.count; index++) {
      const x = vertices.getX(index) / 450;
      const z = (vertices.getZ(index) + 210) / 420;
      // More samples along the playable shoreline, fewer at the horizon.
      vertices.setX(index, Math.sign(x) * Math.pow(Math.abs(x), 1.65) * 450);
      vertices.setZ(index, Rt - 12 + (z < .52 ? z/.52*25 : z < .81 ? 25+(z-.52)/.29*44 : 69+(z-.81)/.19*351));
    }
    ccsSurfaceGrid={positions:vertices,cols:surface.parameters.widthSegments,rows:surface.parameters.heightSegments};
    surface.computeBoundingSphere();
    {   // v350: วาดผืนน้ำจากไกลมาใกล้เสมอ (น้ำโปร่งใสไม่เขียนความลึก) คลื่นที่สูงกว่าระดับสายตาจึงบังทะเลข้างหลังถูกต้อง
      const near = surface.index, A = near.array, per = surface.parameters.widthSegments * 6, rows = surface.parameters.heightSegments, B = new A.constructor(A.length);
      for (let row = 0; row < rows; row++) B.set(A.subarray(row * per, (row + 1) * per), (rows - 1 - row) * per);
      ccsOceanOrder = { surface, sea: near, shore: new Je(B, 1) };
    }
    const ocean = new R(surface, material);
    ocean.name = "Coastal ocean surface";
    ocean.position.y = -.12;
    ocean.userData.noOcc = true;
    ocean.renderOrder = 2;
    scene.add(ocean);

    const floor = new Te(900, 85, 360, 85);
    floor.rotateX(-Math.PI / 2);
    const sand = floor.getAttribute("position"), colors = [];
    const dry = new ae(15785130), shallow = new ae(15062696), offshore = new ae(10655080);
    for (let index = 0; index < sand.count; index++) {
      const fraction = (sand.getZ(index) + 42.5) / 85;
      // Join the lawn on a single level row. The grass texture owns the winding edge.
      const shore = Rt - 3.25;
      const z = shore + fraction * (Rt + 73.5 - shore);
      sand.setZ(index, z);
      sand.setY(index, Lc(z) + (.010+.025*ccsOceanSmooth(Rt-3.25,Rt-2.3,z)) * (1 - ccsOceanSmooth(Rt - 3, Rt - 0.9, z)));
      const color = lM(sand.getX(index), z, dry, shallow, offshore);
      const variation = 1+ccsOceanSmooth(Rt-3.25,Rt-.8,z)*(-.02 + 0.018 * Math.sin(sand.getX(index) * 0.19 + Math.sin(z * 0.21)) * Math.cos(z * 0.35));
      colors.push(color.r * variation, color.g * variation, color.b * variation);
    }
    floor.setAttribute("color",new Fe(colors,3));
    floor.computeVertexNormals();
    const normals346=floor.getAttribute("normal");
    for(let k=0;k<sand.count;k++)if(sand.getZ(k)<=Rt-3.25)normals346.setXYZ(k,0,1,0);
    const bedMat = new bt({ vertexColors: true });
    // v271: ปื้นหญ้าทะเล/หินและแสงระยิบ (caustics) วาดบนพื้นทรายจริงใต้น้ำ — อยู่บนพื้น ไม่ลอยเป็นคราบบนผิวน้ำ
    bedMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uT: uniforms.uT, uCoast: { value: ccsCoast.tex }, uCoastBox: { value: ccsCoast.box }, uCaustK: ccsBedCaustK });
      shader.vertexShader = "varying vec3 bedP;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nbedP=(modelMatrix*vec4(position,1.)).xyz;");
      shader.fragmentShader = `varying vec3 bedP;
        uniform float uT, uCaustK; uniform sampler2D uCoast; uniform vec4 uCoastBox;
        float bh(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        float bn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
          return mix(mix(bh(i),bh(i+vec2(1,0)),u.x), mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),u.x), u.y); }
        ` + shader.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
          vec2 bp = bedP.xz;
          float bd = bp.y - ${Rt.toFixed(1)};
          float under = smoothstep(.6, 3.5, bd);
          vec4 cb = texture2D(uCoast, (bp-uCoastBox.xy)/uCoastBox.zw);
          float rocky = 0.0;   // v271: ไม่มีปื้นเข้มบนพื้นแล้ว (มีแนวปะการังจริงแทน)
          // ร่องทรายเป็นริ้วคลื่นใต้น้ำ
          diffuseColor.rgb *= 1.0 - .07*under*(1.0-rocky)*smoothstep(.3,.7,bn(vec2(bp.x*.9+bp.y*.25, bp.y*2.4)));
          // caustics: เส้นแสงบาง ๆ ขยับตามคลื่น ยิ่งลึกยิ่งจาง
          vec2 cp = mod(bp*.21*6.2831853, 6.2831853) - 250.0;
          vec2 ci = cp; float cc = 1.0;
          for (int n = 0; n < 4; n++) {
            float tt = uT*.42*(1.0 - 3.5/float(n+1));
            ci = cp + vec2(cos(tt-ci.x)+sin(tt+ci.y), sin(tt-ci.y)+cos(tt+ci.x));
            cc += 1.0/length(vec2(cp.x/(sin(ci.x+tt)/.005), cp.y/(cos(ci.y+tt)/.005)));
          }
          cc = 1.17 - pow(cc/4.0, 1.4);
          float caustic = pow(abs(cc), 8.0)*(.55+.9*bn(bp*.27+uT*.05));
          diffuseColor.rgb *= 1.0 + caustic*1.2*under*uCaustK*exp(bedP.y*.17)*mix(1.0,.5,rocky);`);
      ccsSandOnCompile(shader);   // v325: เม็ดทราย ริ้วคลื่นทราย ทรายเปียกใกล้น้ำ
    };
    const seabed = new R(floor,bedMat);
    seabed.userData.noOcc = true;
    seabed.receiveShadow = true;
    scene.add(seabed);

    const shells = new bt({ color: 16773600 }), star = bchStarGeo(), pebbles = [0xe8703a, 0xd9525a, 0xf0a04a].map((c) => new X({ color: c, roughness: .82, vertexColors: !0 }));
    for (let index = 0; index < 40; index++) {
      const x = (Math.random() - 0.5) * 180, z = Rt - 7 + Math.random() * 6;
      const item = index % 3 === 0
        ? new R(star, pebbles[index / 3 % 3])   // v366: ดาวทะเลจริง (เดิมเป็นแผ่นห้าเหลี่ยม)
        : new R(new we(0.08, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), shells);
      item.position.set(x,Lc(z)+(index % 3 ? 0.045 : 0.012),z);
      item.rotation.y = Math.random() * 6;
      scene.add(item);
    }
  }
  function d3(i, e) {
    let t = cM(),
      n = new Qt({
        uniforms: { ...t, uR: { value: i } },
        transparent: !0,
        depthWrite: !1,
        fog: !1,
        vertexShader:
          "varying vec3 vW; varying vec2 vL; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; vL = position.xy; gl_Position = projectionMatrix*viewMatrix*w; }",
        fragmentShader: `uniform float uT, uR, uNight; uniform vec3 uSun, uSky, uFog, uCam; varying vec3 vW; varying vec2 vL;
      ${oM}
      void main(){
        float d = uR - length(vL);
        vec3 c = mix(vec3(0.58,0.90,0.86), vec3(0.14,0.62,0.58), smoothstep(0.0, uR*0.55, d));
        c = mix(c, vec3(0.08,0.38,0.52), smoothstep(uR*0.5, uR, d));
        // ผิวน้ำ: ระลอกคลื่นเล็ก ๆ สุ่มสองชั้น (ไม่เป็นวงแหวน)
        vec2 p = vW.xz*1.6; float e = 0.04;
        float h0 = rip(p,uT*0.6) + 0.5*rip(p*2.3+7.1,uT*1.1), hx = rip(p+vec2(e,0.0),uT*0.6) + 0.5*rip((p+vec2(e,0.0))*2.3+7.1,uT*1.1), hz = rip(p+vec2(0.0,e),uT*0.6) + 0.5*rip((p+vec2(0.0,e))*2.3+7.1,uT*1.1);
        vec3 n = normalize(vec3(-(hx-h0)/e*0.05, 1.0, -(hz-h0)/e*0.05));
        vec4 rp = ripS(vW.xz); n = normalize(n + vec3(-rp.x, 0.0, -rp.y) * 1.8 * rp.w);
        c *= 1.0 + clamp(dot(-rp.xy, normalize(uSun.xz + vec2(0.001))) * 0.9, -0.28, 0.35) * rp.w;
        vec3 V = normalize(uCam - vW);
        c = mix(c, uSky, pow(1.0 - max(dot(n,V),0.0), 3.0)*0.5);
        c += vec3(1.0) * pow(max(dot(n, normalize(uSun + V)), 0.0), 120.0) * 1.3 * (1.0 - uNight*0.85);
        c = mix(c, vec3(0.85,0.95,0.95), (1.0 - smoothstep(0.0, 0.25, d)) * 0.25);
        c *= mix(1.0, 0.4, uNight);
        gl_FragColor = vec4(c, mix(0.7, 0.95, smoothstep(0.0, uR*0.6, d))); }`,
      }),
      s = e ? new Is(e, 24) : new gt(i, 48),
      o = new R(s, n);
    return ((o.rotation.x = -Math.PI / 2), (o.renderOrder = 2), { mesh: o, u: t });
  }
  var ccsCloudInfo = { mode: "procedural-sky", err: "" };
  function dM() {
    let heading = Math.random()*2*Math.PI;
    let target = heading, remaining = 0, breeze = .038, speed = breeze;
    return dt => {
      remaining -= dt;
      if (remaining <= 0) {
        target = heading + (Math.random()-.5)*Math.PI*1.45;
        remaining = 22 + Math.random()*43;
        breeze = .028 + Math.random()*.031;
      }
      heading += (target-heading)*(-Math.expm1(-dt/9));
      const strength = breeze*(1 + .8*h0.storm.value + .9*h0.rain.value);
      speed += (strength-speed)*(-Math.expm1(-dt/5));
      h0.windHeading.value.set(Math.cos(heading),0,Math.sin(heading));
      h0.cloudOffset.value.addScaledVector(h0.windHeading.value,speed*dt);
      h0.clock.value += dt;
      ccsHor.ready ? ccsTownHorizonTick(dt) : ccsCloudModelsTick(Lt.position, h0.cloudOffset.value);
    };
  }
  function fM(i) {
    // v183: เลิกใช้ลูกกลม low-poly เป็นหยดน้ำ (ดูเป็นเม็ดกลมหกเหลี่ยม) — หยดน้ำทั้งหมดไปอยู่ในระบบ GPU (ccsWSplash)
    let s = [],
      o = new Te(2, 2);
    o.rotateX(-Math.PI / 2);
    let r = () =>
        new Qt({
          transparent: !0,
          depthWrite: !1,
          uniforms: { uT: { value: 0 }, uBig: { value: 1 } },
          vertexShader:
            "varying vec2 vUv; void main(){ vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: `uniform float uT, uBig; varying vec2 vUv;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1,0)),u.x), mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),u.x), u.y); }
      void main(){
        // v128: ระลอกไกลตัว — แรเงาตามความชันเทียบทิศแดด (ด้านรับแสงสว่าง ด้านหลังเข้ม) ขอบวงบิดเบี้ยวตามผิวน้ำ ไม่ใช่วงขาวแบน
        float r = length(vUv) + (vn(vUv*3.0 + uBig*7.0) - 0.5) * 0.07;
        float front = uT * 0.62;
        float d = front - r;
        float env = smoothstep(-0.02, 0.06, d) * exp(-d * 6.5);
        float sl = cos(d * 40.0) * env;                     // ความชันของผิวคลื่น
        vec2 dir = normalize(vUv + 1e-4);
        float lit = sl * dot(dir, normalize(vec2(0.55, 0.35)));
        float fade = (1.0 - smoothstep(0.45, 1.0, uT)) * (1.0 - smoothstep(0.7, 1.0, r)) * smoothstep(0.0, 0.1, r);
        vec3 col = lit > 0.0 ? vec3(0.88, 0.96, 1.0) : vec3(0.05, 0.22, 0.28);
        float a = abs(lit) * (lit > 0.0 ? 0.32 : 0.2) * fade;
        if (a < 0.004) discard;
        gl_FragColor = vec4(col, a);
      }`,
        }),
      a = Array.from({ length: 12 }, () => {
        let d = new R(o, r());
        return ((d.visible = !1), (d.renderOrder = 3), i.add(d), { m: d, t: 0, big: 1 });
      }),
      c = 0,
      l = 0;
    return {
      burst: (d, u, p = 1) => {
        ccsWSplash(d, u, p);   // v182: หยดน้ำ/มงกุฎน้ำ/ละออง/วงระลอก/ฟองบน GPU
        let m = 0;
        for (let g = 0; g < m; g++) {
          let y = s[c++ % 90],
            x = Math.random() * Math.PI * 2,
            b = (1.2 + Math.random() * 2.2) * p;
          ((y.m.visible = !0),
            y.m.position.set(d.x + Math.cos(x) * 0.2, u + 0.05, d.z + Math.sin(x) * 0.2),
            y.v.set(Math.cos(x) * b * 0.6, 2.5 + Math.random() * 2.6 * p, Math.sin(x) * b * 0.6),
            (y.t = 0),
            (y.y0 = u),
            y.m.scale.setScalar(0.6 + Math.random() * 0.9));
        }
        if (ccsRipDrop(d.x, d.z, 0.22 + p * 0.22, 0.05 + p * 0.07)) return; // v128: ใกล้ตัว → ใช้คลื่นจำลองจริง
        let E = a[l++ % a.length];
        ((E.m.visible = !0), (E.t = 0), (E.big = 0.6 + p * 0.8), E.m.position.set(d.x, u + 0.03, d.z));
      },
      update: (d) => {
        for (let u of s)
          u.m.visible &&
            ((u.t += d),
            (u.v.y -= 11 * d),
            u.m.position.addScaledVector(u.v, d),
            (u.m.position.y < u.y0 || u.t > 1.6) && (u.m.visible = !1));
        for (let u of a) {
          if (!u.m.visible) continue;
          u.t += d;
          let p = 1.5 + u.big * 0.5,
            m = u.t / p,
            E = 1.2 + u.big * 1.6;
          u.m.scale.set(E, 1, E);
          let g = u.m.material.uniforms;
          ((g.uT.value = m), (g.uBig.value = u.big), m >= 1 && (u.m.visible = !1));
        }
      },
    };
  }
  function uM(i, e, t) {
    let n = new J();
    (n.position.copy(e), i.add(n));
    let s = new X({ color: 14209216, roughness: 0.85 }),
      o = new R(new re(1.5, 1.7, 0.45, 28), s);
    ((o.position.y = t + 0.1), n.add(o));
    let r = new R(new gt(1.35, 28), new X({ color: 8377312, roughness: 0.1, transparent: !0, opacity: 0.85 }));
    ((r.rotation.x = -Math.PI / 2), (r.position.y = t + 0.33), n.add(r));
    let a = new R(new re(0.28, 0.4, 1.2, 16), s);
    ((a.position.y = t + 0.9), n.add(a));
    let c = new R(new re(0.75, 0.45, 0.3, 24), s);
    ((c.position.y = t + 1.55), n.add(c), (o.castShadow = c.castShadow = a.castShadow = !0));
    let l = 5e3,
      h = new Float32Array(l * 3),
      f = new Float32Array(l * 3),
      d = new Float32Array(l),
      u = new qe();
    u.setAttribute("position", new Je(h, 3));
    let p = (() => {
        let O = document.createElement("canvas");
        O.width = O.height = 32;
        let U = O.getContext("2d"),
          W = U.createRadialGradient(16, 16, 0, 16, 16, 16);
        return (
          W.addColorStop(0, "rgba(255,255,255,1)"),
          W.addColorStop(0.5, "rgba(230,248,255,.7)"),
          W.addColorStop(1, "rgba(230,248,255,0)"),
          (U.fillStyle = W),
          U.fillRect(0, 0, 32, 32),
          new ut(O)
        );
      })(),
      m = new bs(u, new ls({ size: 0.16, map: p, transparent: !0, depthWrite: !1, color: 15661823 }));
    ((m.frustumCulled = !1), n.add(m));
    for (let O = 0; O < l; O++) ((d[O] = -1), (h[O * 3 + 1] = -99));
    let E = [{ x: 0, z: 0, y: t + 1.75, ph: 0, ring: !1 }];
    for (let O = 0; O < 8; O++) {
      let U = (O / 8) * Math.PI * 2;
      E.push({ x: Math.cos(U) * 2.6, z: Math.sin(U) * 2.6, y: t + 0.05, ph: O * 0.78, ring: !0 });
    }
    let g = 0,
      y = 0,
      x = 900,
      b = 1,
      w = l,
      v = 1,
      _ = 0.16,
      S = (O) => (O < 1.5 ? t + 0.33 : t),
      M = 9.8,
      T = (O, U) => {
        for (y += U * x * v; y > 1;) {
          y -= 1;
          let W = E[Math.floor(Math.random() * E.length)],
            Q =
              (W.ring
                ? 0.9 + 0.7 * Math.max(0, Math.sin(O * 1.1 + W.ph)) + 0.15 * Math.sin(O * 3.1 + W.ph)
                : 2.4 + 1.6 * Math.sin(O * 0.7) * Math.sin(O * 0.23 + 1) + 0.5 * Math.sin(O * 2.2)) *
              (W.hm ?? 1) *
              b,
            Z = g++ % w,
            fe = Math.sqrt(2 * M * Math.max(0.3, Q)) * (0.92 + Math.random() * 0.1),
            _e = W.sp ?? (W.ring ? 0.35 : 0.5),
            ge = W.inw ?? 0.12,
            Pe = W.ring ? -W.x * ge : 0,
            de = W.ring ? -W.z * ge : 0;
          // v182: หยดน้ำบน GPU (คำนวณจุดตกล่วงหน้า → ไม่มีลูปต่อเม็ดบน CPU)
          let vx = Pe + (Math.random() - 0.5) * _e,
            vz = de + (Math.random() - 0.5) * _e,
            dl = -Math.random() * U,
            fy = S(0),
            th = ccsWHit(W.y, fe, fy, M / 9.81);
          S(Math.hypot(W.x + vx * th, W.z + vz * th)) !== fy && ((fy = S(99)), (th = ccsWHit(W.y, fe, fy, M / 9.81)));
          let wx = n.position.x + W.x,
            wz = n.position.z + W.z,
            wy = n.position.y + W.y,
            sz = (W.ring ? 0.014 : 0.02) + Math.random() * 0.014;
          ccsWEmit(0, wx, wy, wz, vx, fe, vz, th, sz, 0, M / 9.81, 0.55, 0.035, dl);
          if (Math.random() < 0.05) {
            let hx = wx + vx * th,
              hz = wz + vz * th,
              hy = n.position.y + fy;
            Math.random() < 0.6
              ? ccsWEmit(2, hx, hy + 0.012, hz, 0, 0, 0, 0.8 + Math.random() * 0.4, 0.22 + Math.random() * 0.15, 0, 0, 0.7, 1, dl + th)
              : ccsWEmit(3, hx, hy + 0.014, hz, 0, 0, 0, 1.2 + Math.random(), 0.12 + Math.random() * 0.12, 0, 0, 0.6, 0.8, dl + th);
            Math.random() < 0.2 && ccsWEmit(0, hx, hy + 0.02, hz, (Math.random() - 0.5) * 1.2, 0.8 + Math.random() * 1.2, (Math.random() - 0.5) * 1.2, ccsWHit(hy + 0.02, 1.4, hy), 0.012, 0, 1, 0.7, 0.05, dl + th);
          }
        }
        m.visible = !1;
        ccsFtnTubeT(n, E, O, b, S(0));
        if (!0) return;
        for (let W = 0; W < w; W++) {
          if (d[W] < 0) continue;
          ((d[W] += U),
            (f[W * 3 + 1] -= M * U),
            (h[W * 3] += f[W * 3] * U),
            (h[W * 3 + 1] += f[W * 3 + 1] * U),
            (h[W * 3 + 2] += f[W * 3 + 2] * U));
          let Q = S(Math.hypot(h[W * 3], h[W * 3 + 2]));
          h[W * 3 + 1] < Q && f[W * 3 + 1] < 0 && ((d[W] = -1), (h[W * 3 + 1] = -99));
        }
        u.getAttribute("position").needsUpdate = !0;
      },
      A = (O, U, W = 0, Q) => {
        for (let Z of [o, r, a, c]) Z.visible = !1;
        if (((O.position.y = W), n.add(O), (E.length = 0), !Q)) {
          E.push({ x: 0, z: 0, y: W + U * 0.94, ph: 0, ring: !1 });
          for (let Z = 0; Z < 6; Z++) {
            let fe = (Z / 6) * Math.PI * 2;
            E.push({ x: Math.cos(fe) * 1.05, z: Math.sin(fe) * 1.05, y: W + U * 0.42, ph: Z, ring: !0 });
          }
          S = (Z) => (Z < 2.9 ? W + 0.55 : t);
          return;
        }
        ((x = 2800), (b = 1), (_ = 0.17), (m.material.size = _ * (1 + (1 - v) * 0.25)));
        for (let Z = 0; Z < 6; Z++) E.push({ x: 0, z: 0, y: W + U * 0.98, ph: 0, ring: !1, hm: 2.2, sp: 0.6 });
        for (let Z = 0; Z < 8; Z++) {
          let fe = (Z / 8) * Math.PI * 2 + 0.2;
          E.push({
            x: Math.cos(fe) * Q.midR,
            z: Math.sin(fe) * Q.midR,
            y: W + Q.midY,
            ph: Z * 0.8,
            ring: !0,
            hm: 1.9,
            inw: -0.05,
            sp: 0.25,
          });
        }
        for (let Z = 0; Z < 12; Z++) {
          let fe = (Z / 12) * Math.PI * 2;
          E.push({
            x: Math.cos(fe) * Q.rimR,
            z: Math.sin(fe) * Q.rimR,
            y: W + Q.rimY,
            ph: Z * 0.52,
            ring: !0,
            hm: 1.45,
            inw: 0.4,
            sp: 0.18,
          });
        }
        ((S = (Z) => (Z < Q.poolR ? W + Q.poolY : t)), (I = Q.rimR * 1.15), (k = U * 1.1), q());
      },
      F = 140,
      C = new Float32Array(F * 3),
      P = new Float32Array(F),
      I = 3.2,
      k = 2.6,
      D = new qe();
    D.setAttribute("position", new Je(C, 3));
    let L = new bs(D, new ls({ size: 1.3, map: p, transparent: !0, depthWrite: !1, opacity: 0, color: 15924223 }));
    ((L.frustumCulled = !1), (L.visible = !1), n.add(L));
    let q = () => {
      for (let O = 0; O < F; O++) {
        let U = Math.random() * Math.PI * 2,
          W = Math.sqrt(Math.random()) * I;
        ((C[O * 3] = Math.cos(U) * W),
          (C[O * 3 + 1] = t + 0.2 + Math.random() * k),
          (C[O * 3 + 2] = Math.sin(U) * W),
          (P[O] = Math.random() * 6.28));
      }
    };
    return (
      q(),
      {
        group: n,
        update: T,
        useModel: A,
        setBudget: (O) => {
          if (((O = Math.max(0.1, Math.min(1, O))), O !== v)) {
            ((v = O), (w = Math.max(200, Math.floor(l * O))));
            for (let U = w; U < l; U++) ((d[U] = -1), (h[U * 3 + 1] = -99));
            ((g = 0), u.setDrawRange(0, w), (m.material.size = _ * (1 + (1 - O) * 0.25)));
          }
        },
        reset: () => {
          for (let O = 0; O < l; O++) ((d[O] = -1), (h[O * 3 + 1] = -99));
          ((y = 0), (u.getAttribute("position").needsUpdate = !0));
        },
        setMist: (O, U) => {
          let W = L.material;
          if (
            ((W.opacity += (0.16 * O - W.opacity) * Math.min(1, U * 2)), (L.visible = W.opacity > 0.005), !!L.visible)
          ) {
            for (let Q = 0; Q < F; Q++)
              ((P[Q] += U),
                (C[Q * 3 + 1] += U * 0.25),
                (C[Q * 3] += Math.sin(P[Q]) * U * 0.15),
                C[Q * 3 + 1] > t + 0.2 + k && (C[Q * 3 + 1] = t + 0.25));
            D.getAttribute("position").needsUpdate = !0;
          }
        },
      }
    );
  }
  function pM(i) {
    let e = i.sampleRate * 4,
      t = i.createBuffer(1, e, i.sampleRate),
      n = t.getChannelData(0),
      s = 0;
    for (let h = 0; h < e; h++) {
      let f = Math.random() * 2 - 1;
      ((s = (s + 0.02 * f) / 1.02), (n[h] = s * 3.5));
    }
    let o = i.createBufferSource();
    ((o.buffer = t), (o.loop = !0));
    let r = i.createBiquadFilter();
    ((r.type = "lowpass"), (r.frequency.value = 700));
    let a = i.createGain();
    a.gain.value = 0;
    let c = i.createGain();
    ((c.gain.value = 0), o.connect(r), r.connect(a), a.connect(c), c.connect(i.destination), o.start());
    let l = 0;
    return (h, f) => {
      l += h;
      let d = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(l * 0.55)), 2.2);
      (a.gain.setTargetAtTime(d, i.currentTime, 0.25),
        r.frequency.setTargetAtTime(500 + d * 900, i.currentTime, 0.3),
        c.gain.setTargetAtTime(f * 0.5, i.currentTime, 0.4));
    };
  }
  var Sp = (i) => {
    let e = Math.sin(i * 127.1 + 311.7) * 43758.5453;
    return e - Math.floor(e);
  };
  function Ap(i) {
    return (
      Rt -
      7 -
      2 * Math.sin(i * 0.07) -
      1.2 * Math.sin(i * 0.19 + 1.7) -
      0.7 * Math.sin(i * 0.53 + 0.4) -
      0.35 * Math.sin(i * 1.3)
    );
  }
  var Ih = new H();
  function Gs(i, e, t, n, s, o) {
    let r = (2 * Math.PI * s) / 4,
      a = Math.max(o - 2 * s, 0),
      c = Math.PI / 4;
    (Ih.copy(e), (Ih[n] = 0), Ih.normalize());
    let l = (0.5 * r) / (r + a),
      h = 1 - Ih.angleTo(i) / c;
    return Math.sign(Ih[t]) === 1 ? h * l : a / (r + a) + l + l * (1 - h);
  }
  var Dc = class extends ee {
    constructor(e = 1, t = 1, n = 1, s = 2, o = 0.1) {
      if (((s = s * 2 + 1), (o = Math.min(e / 2, t / 2, n / 2, o)), super(1, 1, 1, s, s, s), s === 1)) return;
      let r = this.toNonIndexed();
      ((this.index = null),
        (this.attributes.position = r.attributes.position),
        (this.attributes.normal = r.attributes.normal),
        (this.attributes.uv = r.attributes.uv));
      let a = new H(),
        c = new H(),
        l = new H(e, t, n).divideScalar(2).subScalar(o),
        h = this.attributes.position.array,
        f = this.attributes.normal.array,
        d = this.attributes.uv.array,
        u = h.length / 6,
        p = new H(),
        m = 0.5 / s;
      for (let E = 0, g = 0; E < h.length; E += 3, g += 2)
        switch (
          (a.fromArray(h, E),
          c.copy(a),
          (c.x -= Math.sign(c.x) * m),
          (c.y -= Math.sign(c.y) * m),
          (c.z -= Math.sign(c.z) * m),
          c.normalize(),
          (h[E + 0] = l.x * Math.sign(a.x) + c.x * o),
          (h[E + 1] = l.y * Math.sign(a.y) + c.y * o),
          (h[E + 2] = l.z * Math.sign(a.z) + c.z * o),
          (f[E + 0] = c.x),
          (f[E + 1] = c.y),
          (f[E + 2] = c.z),
          Math.floor(E / u))
        ) {
          case 0:
            (p.set(1, 0, 0), (d[g + 0] = Gs(p, c, "z", "y", o, n)), (d[g + 1] = 1 - Gs(p, c, "y", "z", o, t)));
            break;
          case 1:
            (p.set(-1, 0, 0), (d[g + 0] = 1 - Gs(p, c, "z", "y", o, n)), (d[g + 1] = 1 - Gs(p, c, "y", "z", o, t)));
            break;
          case 2:
            (p.set(0, 1, 0), (d[g + 0] = 1 - Gs(p, c, "x", "z", o, e)), (d[g + 1] = Gs(p, c, "z", "x", o, n)));
            break;
          case 3:
            (p.set(0, -1, 0), (d[g + 0] = 1 - Gs(p, c, "x", "z", o, e)), (d[g + 1] = 1 - Gs(p, c, "z", "x", o, n)));
            break;
          case 4:
            (p.set(0, 0, 1), (d[g + 0] = 1 - Gs(p, c, "x", "y", o, e)), (d[g + 1] = 1 - Gs(p, c, "y", "x", o, t)));
            break;
          case 5:
            (p.set(0, 0, -1), (d[g + 0] = Gs(p, c, "x", "y", o, e)), (d[g + 1] = 1 - Gs(p, c, "y", "x", o, t)));
            break;
        }
    }
  };
  var Ae = (i, e = 0.8, t = {}) => new X({ color: i, roughness: e, ...t }),
    Lo = (i) =>
      i.traverse((e) => {
        e.isMesh && ((e.castShadow = !0), (e.receiveShadow = !0));
      });
  function u3(i, e, t = 9067051) {
    let n = new J(),
      s = new R(new re(e + 0.03, e + 0.03, 0.05, 32), Ae(t, 0.6));
    ((s.rotation.x = Math.PI / 2), n.add(s));
    for (let o of [1, -1]) {
      let r = new R(new gt(e, 32), new be({ map: i, transparent: !0 }));
      ((r.position.z = o * 0.026), o < 0 && (r.rotation.y = Math.PI), n.add(r));
    }
    return n;
  }
  var bM = (i) => () => ((i = (i * 16807) % 2147483647), (i - 1) / 2147483646);
  var ccsCntTex = {};
  function ccsCntTag(i) {
    let e = Math.min(i, 99),
      t = ccsCntTex[e] ?? (ccsCntTex[e] = ei(`×${e}`, 16765503, 6045472, 128, 64));
    return new R(new Te(0.24, 0.12), new be({ map: t }));
  }
  function Q7(lbl = "🧸 ตู้ตุ๊กตาของข้าวต้ม", lit = !0) {
    let i = new J(),
      e = 2.6,
      t = 2.5,
      n = 0.62,
      s = new X({ map: Cn(12618322, "#8a5a2b"), roughness: 0.6 }),
      o = Ae(16774885, 0.5),
      // v105: ตู้ใบเสริมไม่เพิ่มไฟจริง (กันเชดเดอร์คอมไพล์ใหม่ทั้งเกม) ใช้ผนังหลังเรืองแสงอ่อนแทน
      r = lit ? Ae(16770026, 0.9) : Ae(16770026, 0.9, { emissive: new ae(16767392), emissiveIntensity: 0.25 }),
      a = (m, E, g, y, x, b, w) => {
        let v = new R(new ee(m, E, g), y);
        return (v.position.set(x, b, w), i.add(v), v);
      };
    (a(e, 0.18, n + 0.06, s, 0, 0.09, 0),
      a(e + 0.16, 0.14, n + 0.14, o, 0, t + 0.07, 0),
      a(e - 0.1, 0.22, 0.06, s, 0, t + 0.25, -n / 2 + 0.05),
      a(0.1, t, n, s, -e / 2 + 0.05, t / 2, 0),
      a(0.1, t, n, s, e / 2 - 0.05, t / 2, 0),
      a(e, t, 0.04, r, 0, t / 2, -n / 2 + 0.02));
    let c = [0.2, 0.95, 1.7];
    for (let m of [...c, t - 0.04]) a(e - 0.1, 0.06, n - 0.04, s, 0, m, 0);
    let l = new be({ color: 16773568 });
    for (let m of [0.92, 1.67, t - 0.1]) a(e - 0.3, 0.025, 0.04, l, 0, m, n / 2 - 0.08);
    if (lit) {
      let h = new En(16767392, 2.2, 3.2, 1.6);
      (h.position.set(0, 1.6, 0.2), i.add(h)); // v104: ไฟอยู่หลังกระจก กันแสงสะท้อนจ้ากลางตู้
    }
    let f = new X({ color: 14677247, roughness: 0.05, metalness: 0.1, transparent: !0, opacity: 0.18, depthWrite: !1 });
    for (let m of [-1, 1]) {
      let E = new J();
      E.position.set((m * e) / 4, t / 2 + 0.05, n / 2 + 0.01);
      let g = new R(new Te(e / 2 - 0.12, t - 0.3), f);
      E.add(g);
      for (let [x, b, w, v] of [
        [e / 2 - 0.05, 0.05, 0, (t - 0.3) / 2],
        [e / 2 - 0.05, 0.05, 0, -(t - 0.3) / 2],
        [0.05, t - 0.3, -(e / 4 - 0.03), 0],
        [0.05, t - 0.3, e / 4 - 0.03, 0],
      ]) {
        let _ = new R(new ee(x, b, 0.04), o);
        (_.position.set(w, v, 0), E.add(_));
      }
      let y = new R(new we(0.035, 8, 6), Ae(16765503, 0.2, { metalness: 0.8 }));
      (y.position.set(-m * (e / 4 - 0.12), 0, 0.04), E.add(y), i.add(E));
    }
    let d = new R(
      new Te(e - 0.3, 0.2),
      new be({
        map: ei(
          lbl,
          16774885,
          11875210,
          512,
          64,
        ),
      }),
    );
    (d.position.set(0, t + 0.25, -n / 2 + 0.085), i.add(d), Lo(i));
    let u = new J();
    return (
      i.add(u),
      {
        group: i,
        // v105: รับรายการ [ชื่อ, จำนวน] วางแบบละ 1 ตัว ตัวซ้ำมีป้าย ×N ที่ขอบชั้น
        fill: (m) => {
          (u.clear(),
            m.slice(0, 15).forEach((E, g) => {
              let [N, C] = Array.isArray(E) ? E : [E, 1],
                y = je(N, 0.44),
                x = Math.floor(g / 5),
                b = g % 5,
                P = -e / 2 + 0.33 + b * ((e - 0.66) / 4);
              if ((y.position.set(P, c[x] + 0.03, 0.02), (y.rotation.y = (b - 2) * -0.08), u.add(y), C > 1)) {
                let I = ccsCntTag(C);
                (I.position.set(P + 0.13, c[x] + 0.1, n / 2 - 0.04), u.add(I));
              }
            }));
        },
        trim: o,
        size: { w: e, d: n },
      }
    );
  }
  function ta(i, e, t, n = 10) {
    let s = [];
    for (let o = 1; o <= n; o++) {
      let r = o / n;
      s.push(new H(i.x + (e.x - i.x) * r, i.y + (e.y - i.y) * r + Math.sin(r * Math.PI) * t, i.z + (e.z - i.z) * r));
    }
    return s;
  }
  function xM(i, e, t, n, s) {
    let o = new J();
    i.add(o);
    const west = e - 2.7, east = n + 3.2, north = t - 1.1, south = s + 1.6;
    let r = [],
      a = new R(
        new Te(east - west, south - north),
        new X({
          map: ccsTrainingSurface(),
          roughness: 0.95,
        }),
      );
    ((a.rotation.x = -Math.PI / 2), a.position.set((west + east) / 2, 0.035, (north + south) / 2), (a.receiveShadow = !0), (a.userData.noMerge = !0), grSoft(a), o.add(a));
    fieldGarden(o,west,east,north,south,(e+n)/2);
    let c = Ae(0xffe7bc, 0.7),
      l = Ae(0x354b45, 0.66),
      h = (M, T, A, F) => {
        let C = Math.hypot(A - M, F - T),
          P = Math.ceil(C / 1.6);
        for (let I = 0; I <= P; I++) {
          let k = new R(new re(0.06, 0.06, 0.6, 6), l);
          (k.position.set(M + ((A - M) * I) / P, 0.3, T + ((F - T) * I) / P), o.add(k));
        }
        for (let I of [0.25, 0.5]) {
          let k = new R(new ee(C, 0.07, 0.05), c);
          (k.position.set((M + A) / 2, I, (T + F) / 2), (k.rotation.y = -Math.atan2(F - T, A - M)), o.add(k));
        }
        r.push({
          x: (M + A) / 2,
          z: (T + F) / 2,
          hw: Math.abs(A - M) / 2 + 0.1,
          hd: Math.abs(F - T) / 2 + 0.1,
          low: !0,
        });
      },
      f = (e + n) / 2;
    (h(west, north, f - 1.6, north), h(f + 1.6, north, east, north), h(west, south, east, south), h(west, north, west, south), h(east, north, east, south));
    let d = Ae(0x854424, 0.65);
    for (let M of [-1, 1]) {
      let T = new R(new re(0.12, 0.12, 2.6, 8), d);
      (T.position.set(f + M * 1.6, 1.3, north), o.add(T));
    }
    let u = new R(new vt(1.6, 0.12, 8, 24, Math.PI), d);
    (u.position.set(f, 2.6, north), o.add(u));
    let p = new R(
      new Te(3.2, 0.55),
      new be({
        map: ei(
          "🏅 สนามฝึกน้องหมา",
          0x854424,
          0xffebae,
          512,
          88,
        ),
        side: Ke,
      }),
    );
    (p.position.set(f, 3.35, north - 0.19), (p.rotation.y = Math.PI), (p.material.side = ji), o.add(p));
    {
      let M = p.clone();
      ((M.rotation.y = 0), (M.position.z = north + 0.19), o.add(M));
    }
    let m = [],
      E = [],
      g = Ae(0xae5840, 0.62),
      y = Ae(0xe4dfcf, 0.65),
      x = Ae(0xd8ad55, 0.73),
      b = Ae(0x386a72, 0.65),
      w = (M, T, A) => new H(M, T, A);
    const steel=Ae(0x5c6c6d,.38,{metalness:.5}),
      grip=new X({map:ccsAgilityTunnelFabric(),roughness:.82}),
      rubber=Ae(0x314044,.89);
    const round=(group,w,h,d,edge,mat,x,y,z)=>ccsRoundedMesh(group,w,h,d,edge,mat,x,y,z);
    const brace=(group,a,b,r,mat=steel)=>{
      const start=new H(...a),end=new H(...b),axis=end.clone().sub(start);
      const part=new R(new re(r,r,axis.length(),8),mat);
      part.position.copy(start).lerp(end,.5);
      part.quaternion.setFromUnitVectors(new H(0,1,0),axis.normalize());
      group.add(part);return part;
    };
    {
      let M = t + 3,
        T = [e + 4, e + 7, e + 10];
      for (let C of T) {
        for (let k of [-1, 1]) {
          round(o,.14,.77,.16,.039,y,C,.385,M+k*.8);
          round(o,.21,.063,.20,.026,rubber,C,.032,M+k*.8);
          round(o,.155,.088,.173,.035,b,C,.751,M+k*.8);
          for(const h of [.35,.48,.60])round(o,.079,.053,.16,.023,steel,C+.065,h,M+k*.775);
        }
        brace(o,[C,.48,M-.80],[C,.48,M+.80],.052,g);
        for(const z0 of [-.62,-.19,.24,.65])
          brace(o,[C,.48,M+z0-.044],[C,.48,M+z0+.044],.054,y);
        let I = new R(new re(0.04, 0.04, 1.6, 8), y);
        ((I.rotation.x = Math.PI / 2),
          I.position.set(C, 0.22, M),
          o.add(I),
          r.push({ x: C, z: M, hw: 0.12, hd: 0.85, low: !0 }));
      }
      let A = [w(e + 1.8, 0, M)],
        F = w(e + 1.8, 0, M);
      for (let C of T) {
        let P = w(C - 1.1, 0, M);
        (A.push(P), A.push(...ta(P, w(C + 1.1, 0, M), 1.05, 12)), (F = w(C + 1.1, 0, M)));
      }
      (A.push(w(F.x + 1.5, 0, M)),
        m.push({
          id: "hurdle",
          name: "กระโดดข้ามรั้ว",
          icon: "🚧",
          start: w(e + 1.8, 0, M),
          path: A,
          xp: 25,
          stamina: 8,
        }));
    }
    {
      let M = n - 4,
        T = t + 3,
        A = new J();
      A.position.set(M, 0, T);
      for (let D of [-1, 1]) {
        round(A,.21,2.59,.20,.05,b,0,1.295,D*1.25);
        round(A,.27,.087,.23,.029,rubber,0,.045,D*1.25);
        brace(A,[0,2.03,D*1.25],[0,2.57,D*.95],.039,steel);
      }
      round(A,.21,.18,2.70,.062,b,0,2.61,0);
      let C = new R(new vt(0.78, 0.17, 12, 32), Ae(2829099, 0.85));
      ((C.rotation.y = Math.PI / 2), (C.position.y = 1.25), A.add(C));
      let P = new R(new vt(0.78, 0.175, 6, 32, Math.PI / 2), x);
      ((P.rotation.y = Math.PI / 2), (P.position.y = 1.25), A.add(P));
      const treadRubber=Ae(0x606168,.82);
      for(let i=0;i<24;i++){
        const angle=i*Math.PI/12;
        const block=round(A,.163,.031,.069,.014,treadRubber,0,1.25+Math.cos(angle)*.936,Math.sin(angle)*.936);
        block.rotation.x=angle;
      }
      for (let D of [-1, 1]) {
        let L = new R(new re(0.02, 0.02, 0.95, 4), y);
        (L.position.set(0, 2.1, D * 0.72), (L.rotation.x = D * 0.75), A.add(L));
      }
      (o.add(A), r.push({ x: M, z: T - 1.25, hw: 0.14, hd: 0.14 }, { x: M, z: T + 1.25, hw: 0.14, hd: 0.14 }));
      let I = w(M - 2.4, 0, T),
        k = w(M + 2.4, 0, T);
      m.push({
        id: "tire",
        name: "ลอดห่วงยาง",
        icon: "⭕",
        start: w(M - 3.6, 0, T),
        path: [w(M - 3.6, 0, T), I, ...ta(I, k, 0.85, 16), w(M + 3.4, 0, T)],
        xp: 30,
        stamina: 9,
      });
    }
    {
      let M = (t + s) / 2,
        T = [0, 1, 2, 3, 4, 5].map((F) => e + 3 + F * 0.95);
      for (let [F, C] of T.entries()) {
        brace(o,[C,.04,M],[C,1.1,M],.048,F%2?x:b);
        for(const y0 of [.22,.63,.98])brace(o,[C,y0,M],[C,y0+.10,M],.0495,y);
        const foot=new R(new re(.079,.133,.061,14),rubber);
        foot.position.set(C,.031,M);o.add(foot);
      }
      let A = [w(e + 1.4, 0, M)];
      for (let [F, C] of T.entries()) {
        let P = F % 2 ? 1 : -1;
        A.push(w(C - 0.45, 0, M + P * 0.25), w(C, 0, M + P * 0.55), w(C + 0.45, 0, M + P * 0.25));
      }
      (A.push(w(T[5] + 1.6, 0, M)),
        m.push({
          id: "weave",
          name: "วิ่งสลาลอม",
          icon: "🎏",
          start: w(e + 1.4, 0, M),
          path: A,
          xp: 30,
          stamina: 8,
        }));
    }
    {
      let M = (t + s) / 2 + 0.2,
        T = n - 7.5,
        A = n - 3,
        F = ccsAgilityTunnelFabric(),
        C = new R(new re(1, 1, A - T, 28, 1, !0), new X({ map: F, side: Ke, roughness: 0.7 }));
      ((C.rotation.z = Math.PI / 2), C.position.set((T + A) / 2, 0.85, M), o.add(C));
      for(let i=0;i<=14;i++){
        const end=i===0||i===14;
        const ring=new R(new vt(end?1:1.004,end?.082:.025,8,30),end?y:b);
        ring.rotation.y=Math.PI/2;ring.position.set(T+(A-T)*i/14,.85,M);o.add(ring);
      }
      for(const x0 of [T+.52,A-.52])for(const side of [-1,1])
        round(o,.48,.22,.15,.047,rubber,x0,.114,M+side*.95);
      (r.push(
        { x: (T + A) / 2, z: M - 1, hw: (A - T) / 2, hd: 0.06 },
        { x: (T + A) / 2, z: M + 1, hw: (A - T) / 2, hd: 0.06 },
      ),
        m.push({
          id: "tunnel",
          name: "มุดอุโมงค์",
          icon: "🌀",
          start: w(T - 1.4, 0, M),
          path: [w(T - 1.4, 0, M), w(T, 0, M), w(A, 0, M), w(A + 1.4, 0, M)],
          xp: 20,
          stamina: 6,
        }));
    }
    {
      let M = s - 3,
        T = e + 5.5,
        A = 1.5,
        F = 2.2,
        C = new X({ map: Cn(0xa87950, "#704728"), roughness: 0.87 });
      for (let k of [-1, 1]) {
        let D = Math.hypot(F, A),
          L = new R(new ee(D, 0.1, 1.8), C);
        (L.position.set(T + (k * F) / 2, A / 2, M), (L.rotation.z = -k * Math.atan2(A, F)), o.add(L));
        ccsAgilityTread(D, 1.8, c, L);
        for(const side of [-1,1]){
          round(L,D-.09,.21,.088,.038,b,0,-.141,side*.839);
          round(L,D-.09,.036,.031,.015,y,0,-.104,side*.893);
        }
        let q = new R(new ee(D * 0.3, 0.105, 1.81), x);
        (q.position.set(T + k * (F - D * 0.15 * Math.cos(Math.atan2(A, F))), D * 0.15 * Math.sin(Math.atan2(A, F)), M),
          (q.rotation.z = L.rotation.z),
          o.add(q));
      }
      for(const side of [-1,1]){
        brace(o,[T-1.79,.22,M+side*.78],[T+1.79,.22,M+side*.78],.052);
        brace(o,[T-.88,.22,M+side*.78],[T+.62,1.0,M+side*.78],.037);
      }
      E.push((k, D) => (Math.abs(D - M) < 0.95 && Math.abs(k - T) < F ? A * (1 - Math.abs(k - T) / F) + 0.05 : 0));
      let P = w(T - F - 0.9, 0, M),
        I = [P, w(T - F, 0, M), w(T, A + 0.05, M), w(T + F, 0, M), w(T + F + 1, 0, M)];
      m.push({
        id: "aframe",
        name: "ปีนเนิน A-frame",
        icon: "⛰️",
        start: P,
        path: I,
        xp: 35,
        stamina: 10,
      });
    }
    {
      let M = s - 3,
        T = n - 9.5,
        A = n - 2,
        F = 0.85,
        C = new X({ map: Cn(0x5c8076, "#3b6058"), roughness: 0.84 }),
        P = 1.6,
        I = new R(new ee(Math.hypot(P, F), 0.09, 0.85), C);
      (I.position.set(T + P / 2, F / 2, M), (I.rotation.z = Math.atan2(F, P)), o.add(I));
      ccsAgilityTread(Math.hypot(P, F), 0.85, c, I);
      let k = new R(new ee(A - T - 2 * P, 0.1, 0.85), C);
      (k.position.set((T + A) / 2, F, M), o.add(k));
      for(const plank of [I,k])for(const side of [-1,1])
        round(plank,plank.geometry.parameters.width-.043,.172,.063,.026,b,0,-.128,side*.379);
      let D = new R(new ee(Math.hypot(P, F), 0.09, 0.85), C);
      (D.position.set(A - P / 2, F / 2, M), (D.rotation.z = -Math.atan2(F, P)), o.add(D));
      ccsAgilityTread(Math.hypot(P, F), 0.85, c, D);
      for(const side of [-1,1])round(D,Math.hypot(P,F)-.043,.172,.063,.026,b,0,-.128,side*.379);
      for (let q of [T + P + 0.2, (T + A) / 2, A - P - 0.2])
        for (let $ of [-1, 1]) {
          brace(o,[q,.070,M+$*.38],[q,F-.05,M+$*.34],.053,steel);
          round(o,.26,.057,.118,.024,rubber,q,.035,M+$*.36);
          brace(o,[q,.29,M+$*.33],[q+.21,.62,M+$*.34],.025,b);
        }
      E.push((q, $) =>
        Math.abs($ - M) > 0.45 || q < T || q > A
          ? 0
          : q < T + P
            ? ((q - T) / P) * F + 0.04
            : q > A - P
              ? ((A - q) / P) * F + 0.04
              : F + 0.04,
      );
      let L = [w(T - 1, 0, M), w(T, 0, M), w(T + P, F + 0.04, M), w(A - P, F + 0.04, M), w(A, 0, M), w(A + 1, 0, M)];
      m.push({
        id: "beam",
        name: "เดินสะพานทรงตัว",
        icon: "🪵",
        start: L[0],
        path: L,
        xp: 35,
        stamina: 10,
      });
    }
    let v = [];
    {
      let M = t + 6.4,
        T = e + 6,
        A = 3.8,
        F = 0.38,
        C = new R(new re(0.22, 0.22, 0.6, 3), g);
      ((C.rotation.x = Math.PI / 2), C.position.set(T, F / 2, M), o.add(C));
      let P = new J();
      (P.position.set(T, F, M), (P.userData.noMerge = !0), o.add(P));
      let I = new R(new ee(A, 0.08, 0.7), new X({ map: Cn(16765503, "#c99a00"), roughness: 0.7 }));
      P.add(I);
      for(const side of [-1,1])round(P,A-.084,.152,.063,.026,steel,0,-.104,side*.323);
      brace(o,[T,.33,M-.37],[T,.33,M+.37],.048,steel);
      for(const side of [-1,1])round(o,.36,.065,.17,.025,rubber,T,.034,M+side*.23);
      for (let q of [-1, 1]) {
        let $ = new R(new ee(0.5, 0.085, 0.71), b);
        (($.position.x = q * (A / 2 - 0.25)), P.add($));
      }
      let k = Math.atan2(F - 0.02, A / 2),
        D = -k;
      ((P.rotation.z = -D),
        v.push((q) => {
          if (ccsSeeOv != null) return void ((D = -k + 2 * k * Math.min(1, ccsSeeOv)), (P.rotation.z = -D)); // v127: ฝึกกระดานหก (เบรกค่อย ๆ ลง)
          let te =
            Math.abs(q.z - M) < 0.5 && Math.abs(q.x - T) < A / 2 ? (q.x > T + 0.1 ? k : q.x < T - 0.1 ? -k : D) : D;
          ((D += (te - D) * 0.12), (P.rotation.z = -D));
        }),
        E.push((q, $) =>
          Math.abs($ - M) < 0.42 && Math.abs(q - T) < A / 2 ? Math.max(0, F - (q - T) * Math.tan(D)) + 0.05 : 0,
        ),
        r.push({ x: T, z: M, hw: 0.2, hd: 0.3, low: !0 }));
      let L = [
        w(T - A / 2 - 0.8, 0, M),
        w(T - A / 2 + 0.1, 0.05, M),
        w(T - 0.2, F + 0.05, M),
        w(T + 0.2, F + 0.05, M),
        w(T + A / 2 - 0.1, 0.05, M),
        w(T + A / 2 + 0.8, 0, M),
      ];
      m.push({
        id: "seesaw",
        name: "เดินกระดานหก",
        icon: "⚖️",
        start: L[0],
        path: L,
        xp: 40,
        stamina: 10,
      });
    }
    {
      let M = t + 6.4,
        T = e + 12.5;
      for (let C = 0; C < 4; C++) {
        const deck=round(o,.44,.14,1.30,.046,C%2?y:g,T+C*.6,.09,M);
        deck.rotation.z=.25;
        for(const side of [-1,1])
          round(deck,.355,.053,.050,.023,steel,0,-.05,side*.613);
      }
      for (let C of [-0.45, 2.25])
        for (let P of [-1, 1]) {
          let I = new R(new yt(0.12, 0.35, 10), Ae(16747034, 0.5));
          (I.position.set(T + C, 0.18, M + P * 0.75), o.add(I));
        }
      r.push({ x: T + 0.9, z: M, hw: 1, hd: 0.65, low: !0 });
      let A = w(T - 1, 0, M),
        F = w(T + 2.8, 0, M);
      m.push({
        id: "broad",
        name: "กระโดดไกล",
        icon: "🦘",
        start: w(T - 3.2, 0, M),
        path: [w(T - 3.2, 0, M), A, ...ta(A, F, 0.8, 16), w(T + 4, 0, M)],
        xp: 35,
        stamina: 9,
      });
    }
    {
      let M = t + 6.4,
        T = [n - 7.5, n - 5.7, n - 3.9],
        A = [Ae(16740241, 0.4), Ae(6080757, 0.4), Ae(10215773, 0.4)];
      T.forEach((C, P) => {
        let I = new R(new vt(.514,.064,10,32),A[P]);
        ((I.rotation.y = Math.PI / 2), I.position.set(C, 0.75, M), o.add(I));
        for (let k of [-1, 1]) {
          brace(o,[C,.043,M+k*.55],[C,1.3,M+k*.55],.046,y);
          round(o,.18,.055,.15,.023,rubber,C,.03,M+k*.55);
          round(o,.104,.18,.10,.031,steel,C,.75,M+k*.55);
          r.push({x:C,z:M+k*.55,hw:.06,hd:.06,low:!0});
        }
      });
      let F = [w(T[0] - 1.8, 0, M)];
      for (let C of T) {
        let P = w(C - 0.7, 0, M);
        F.push(P, ...ta(P, w(C + 0.7, 0, M), 0.55, 8));
      }
      (F.push(w(T[2] + 1.6, 0, M)),
        m.push({
          id: "hoops",
          name: "ลอดห่วงสามวง",
          icon: "🎯",
          start: F[0],
          path: F,
          xp: 35,
          stamina: 9,
        }));
    }
    {
      let M = (t + s) / 2,
        T = e + 13.5,
        A = .55;
      round(o,1.3,.15,1.3,.060,b,T,A-.016,M);
      round(o,1.21,.041,1.21,.017,grip,T,A+.038,M);
      round(o,1.095,.038,1.095,.017,y,T,A-.14,M);
      for (let [k, D] of [
        [-0.55, -0.55],
        [0.55, -0.55],
        [-0.55, 0.55],
        [0.55, 0.55],
      ]) {
        brace(o,[T+k,.043,M+D],[T+.92*k,A-.04,M+.92*D],.048,y);
        round(o,.151,.055,.151,.025,rubber,T+k,.032,M+D);
      }
      (E.push((k, D) => (Math.abs(k - T) < 0.62 && Math.abs(D - M) < 0.62 ? A + 0.06 : 0)),
        r.push({ x: T, z: M, hw: 0.65, hd: 0.65, low: !0 }));
      let C = w(T - 1.3, 0, M),
        P = w(T, A + 0.06, M),
        I = [];
      for (let k = 0; k <= 16; k++) {
        let D = (k / 16) * Math.PI * 2;
        I.push(w(T + Math.sin(D) * 0.12, A + 0.06, M + (1 - Math.cos(D)) * 0.06));
      }
      m.push({
        id: "table",
        name: "โต๊ะนั่งรอ",
        icon: "🪑",
        start: w(T - 2.6, 0, M),
        path: [w(T - 2.6, 0, M), C, ...ta(C, P, 0.45, 8), ...I, ...ta(P, w(T + 1.3, 0, M), 0.4, 8), w(T + 2.4, 0, M)],
        xp: 30,
        stamina: 7,
      });
    }
    {
      let M = s - 3,
        T = [e + 11, e + 12.4, e + 13.8],
        A = [0.3, 0.6, 0.9],
        F = [Ae(16748472, 0.5), Ae(16765503, 0.5), Ae(10215773, 0.5)];
      (T.forEach((k, D) => {
        const top=A[D];
        round(o,.95,top-.083,.94,.038,F[D],k,top/2,M);
        round(o,1,.071,1,.032,grip,k,top+.003,M);
        round(o,.92,.056,.91,.024,rubber,k,.039,M);
        round(o,.42,.045,.018,.008,y,k,Math.max(.14,top*.57),M+.474);
        E.push((q,$)=>(Math.abs(q-k)<.5&&Math.abs($-M)<.5?A[D]+.04:0));
      }),
        r.push({ x: T[1], z: M, hw: 2, hd: 0.5, low: !0 }));
      let C = [w(T[0] - 2, 0, M)],
        P = w(T[0] - 1.1, 0, M);
      (C.push(P),
        T.forEach((k, D) => {
          let L = w(k, A[D] + 0.04, M);
          (C.push(...ta(P, L, 0.4, 8)), (P = L));
        }));
      let I = w(T[2] + 1.6, 0, M);
      (C.push(...ta(P, I, 0.35, 10), w(I.x + 1, 0, M)),
        m.push({
          id: "steps",
          name: "กระโดดขึ้นบันได",
          icon: "🪜",
          start: C[0],
          path: C,
          xp: 40,
          stamina: 10,
        }));
    }
    for (const [index, station] of m.entries()) {
      const marker = new R(new Te(.62,.34),new be({map:ei(String(index+1).padStart(2,"0")+"  ›",0x29443d,0xf3deab,256,120)}));
      marker.rotation.x=-Math.PI/2;
      marker.position.set(station.start.x,.046,station.start.z);
      marker.userData.noMerge=true;
      o.add(marker);
    }
    return (
      Lo(o),
      (a.castShadow = !1),
      {
        group: o,
        stations: m,
        bounds: {x0:west,x1:east,z0:north,z1:south},
        solids: r,
        heightAt: (M, T) => {
          let A = 0;
          for (let F of E) A = Math.max(A, F(M, T));
          return A;
        },
        update: (M) => {
          for (let T of v) T(M);
        },
      }
    );
  }
  function yM(i, e, t) {
    if (e < 0 && i.length > 1) {
      let n = i[1].clone().sub(i[0]).setY(0).normalize();
      return { done: !1, dir: Math.atan2(n.x, n.z), p: t.copy(i[0]).addScaledVector(n, e) };
    }
    for (let n = 1; n < i.length; n++) {
      let s = i[n].distanceTo(i[n - 1]);
      if (e <= s)
        return {
          done: !1,
          dir: Math.atan2(i[n].x - i[n - 1].x, i[n].z - i[n - 1].z),
          p: t.lerpVectors(i[n - 1], i[n], s ? e / s : 1),
        };
      e -= s;
    }
    return (t.copy(i[i.length - 1]), { done: !0, dir: 0, p: t });
  }
  function p3(i) {
    let e = new J(),
      t = new J(),
      n = Ae(16774885, 0.5),
      s = new R(new ee(1.5, 0.36, 0.1), n);
    t.add(s);
    for (let c of [-0.8, 0.8])
      for (let l of [-0.13, 0.13]) {
        let h = new R(new re(0.15, 0.15, 0.1, 14), n);
        ((h.rotation.x = Math.PI / 2), h.position.set(c, l, 0), t.add(h));
      }
    let o = new R(new Te(1.4, 0.3), new be({ map: ei(i, 16774885, 9067051, 512, 110), transparent: !0 }));
    ((o.position.z = 0.056), t.add(o));
    let r = new R(new re(0.05, 0.05, 1.2, 6), Ae(9067051));
    ((r.position.y = -0.6), t.add(r), t.position.set(-2.6, 1.25, -0.3), e.add(t));
    {
      let c = u3(io("st_main", 16774885, 11875210), 0.36, 11875210);
      (c.position.set(-2.6, 1.98, -0.3), e.add(c));
      let l = new R(new re(0.05, 0.05, 0.5, 6), Ae(9067051));
      (l.position.set(-2.6, 1.55, -0.36), e.add(l));
    }
    for (let [c, l] of [
      [1.6, 14829119],
      [2.15, 4163272],
    ]) {
      let h = new R(new re(0.22, 0.17, 0.12, 18), Ae(l, 0.4));
      (h.position.set(c, 0.06, -0.4), e.add(h));
      let f = new R(new gt(0.18, 16), Ae(c < 2 ? 10115626 : 8377328, 0.4));
      ((f.rotation.x = -Math.PI / 2), f.position.set(c, 0.11, -0.4), e.add(f));
    }
    for (let [c, l] of [
      [-1.7, -0.5],
      [1, -0.6],
      [3.1, 0.2],
      [-3.4, 0.6],
    ]) {
      let h = new R(new re(0.22, 0.16, 0.34, 12), Ae(14251850, 0.8));
      (h.position.set(c, 0.17, l), e.add(h));
      folBushAt(e, c, 0.31, l, 0.33, [["f_orange", "f_yellow"], ["f_white", "f_lilac"], ["f_pink", "f_white"], ["f_yellow", "f_white"]][Math.round(c + 4) & 3]);
    }
    let a = new R(new gt(0.55, 24), Ae(16748472, 0.95));
    ((a.rotation.x = -Math.PI / 2), a.scale.set(1.5, 1, 1), a.position.set(0, 0.03, -0.55), e.add(a));
    for (let [c, l, h] of [
      [0, -0.5, 0.18],
      [-0.28, -0.82, 0.08],
      [-0.1, -0.9, 0.08],
      [0.1, -0.9, 0.08],
      [0.28, -0.82, 0.08],
    ]) {
      let f = new R(new gt(h, 14), Ae(16777215, 0.9));
      ((f.rotation.x = -Math.PI / 2), f.position.set(c, 0.035, l), e.add(f));
    }
    return (Lo(e), e);
  }
  function eH(i, e, t, n, s) {
    (s("Plants_19", -1.55, 5.3, 0),
      s("Plants_15", 7.3, 5.2, 0),
      s("Plants_15", -7.3, -5.3, 0),
      s("Light_05", 7.3, -5.3, 0),
      s("Clock_03", 3.6, -5.95, 0, 3, !1),
      s("b_nessie", 6.1, 3.6, -0.8)); // v106: เอานกนางนวลบนตู้โชว์ออก
    let o = new R(
      new Te(2.4, 1.2),
      new be({
        map: (() => {
          let d = document.createElement("canvas");
          ((d.width = 512), (d.height = 256));
          let u = d.getContext("2d"),
            p = u.createLinearGradient(0, 0, 0, 150);
          (p.addColorStop(0, "#9fd8f0"),
            p.addColorStop(1, "#fbe6c8"),
            (u.fillStyle = p),
            u.fillRect(0, 0, 512, 150),
            (u.fillStyle = "#ffd27a"),
            u.beginPath(),
            u.arc(380, 110, 34, 0, 7),
            u.fill());
          for (let E = 0; E < 6; E++) {
            ((u.fillStyle = ["#2d8fb8", "#3aa3c8", "#5bbad6", "#7fcde0", "#a7dfe9", "#e9d6ae"][E]),
              u.beginPath(),
              u.moveTo(0, 150 + E * 18));
            for (let g = 0; g <= 512; g += 16) u.lineTo(g, 150 + E * 18 + Math.sin(g * 0.03 + E) * 6);
            (u.lineTo(512, 256), u.lineTo(0, 256), u.fill());
          }
          ((u.strokeStyle = "#ffffff"), (u.lineWidth = 3));
          for (let E = 0; E < 5; E++) {
            u.beginPath();
            for (let g = 0; g <= 512; g += 16) u.lineTo(g, 160 + E * 18 + Math.sin(g * 0.03 + E) * 6);
            u.stroke();
          }
          let m = new ut(d);
          return ((m.colorSpace = Ye), m);
        })(),
      }),
    );
    (o.position.set(0.2, 2.45, -t / 2 + 0.05), i.add(o));
    let r = Ae(16052198, 0.6);
    for (let [d, u, p, m] of [
      [2.6, 0.1, 0, 0.65],
      [2.6, 0.1, 0, -0.65],
      [0.1, 1.4, -1.25, 0],
      [0.1, 1.4, 1.25, 0],
    ]) {
      let E = new R(new ee(d, u, 0.06), r);
      (E.position.set(0.2 + p, 2.45 + m, -t / 2 + 0.05), i.add(E));
    }
    let a = new J();
    for (let d = 0; d < 8; d++) {
      let u = new R(new vt(0.42, 0.13, 12, 10, Math.PI / 4), Ae(d % 2 ? 16777215 : 14829119, 0.5));
      ((u.rotation.z = (d * Math.PI) / 4), a.add(u));
    }
    (a.position.set(-3.6, 2.5, -t / 2 + 0.16), i.add(a));
    let c = new R(new vt(0.42, 0.025, 6, 40), Ae(14206106, 0.9));
    (c.position.copy(a.position).add(new H(0, 0, 0.12)), i.add(c));
    let l = new R(
      new Ri(0.28, 1.7, 6, 18),
      new X({
        roughness: 0.35,
        map: (() => {
          let d = document.createElement("canvas");
          ((d.width = 64), (d.height = 256));
          let u = d.getContext("2d");
          ((u.fillStyle = "#fff6e5"),
            u.fillRect(0, 0, 64, 256),
            (u.fillStyle = "#ff8a3d"),
            u.fillRect(0, 90, 64, 18),
            (u.fillStyle = "#2d8fb8"),
            u.fillRect(0, 112, 64, 10),
            u.fillRect(29, 0, 6, 256));
          let p = new ut(d);
          return ((p.colorSpace = Ye), p);
        })(),
      }),
    );
    (l.scale.set(1, 1, 0.14), l.position.set(-e / 2 + 0.33, 1.25, -2.25), l.rotation.set(0, Math.PI / 2, 0.10), i.add(l));
    let h = new R(
      new Te(2.6, 1.5),
      new X({
        transparent: !0,
        alphaTest: 0.3,
        side: Ke,
        map: (() => {
          let d = document.createElement("canvas");
          d.width = d.height = 256;
          let u = d.getContext("2d");
          ((u.strokeStyle = "#c9a874"), (u.lineWidth = 3));
          for (let m = -256; m < 512; m += 22)
            (u.beginPath(),
              u.moveTo(m, 0),
              u.lineTo(m + 256, 256),
              u.stroke(),
              u.beginPath(),
              u.moveTo(m + 256, 0),
              u.lineTo(m, 256),
              u.stroke());
          let p = new ut(d);
          return ((p.colorSpace = Ye), p);
        })(),
      }),
    );
    (h.position.set(-e / 2 + 0.05, 2.65, -0.6), (h.rotation.y = Math.PI / 2), i.add(h));
    let f = (d) => {
      let u = new mn();
      for (let p = 0; p < 10; p++) {
        let m = p % 2 ? 0.07 : 0.17,
          E = (p / 10) * Math.PI * 2;
        p ? u.lineTo(Math.sin(E) * m, Math.cos(E) * m) : u.moveTo(0, m);
      }
      return new R(
        new yi(u, { depth: 0.03, bevelEnabled: !0, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }),
        Ae(d, 0.7),
      );
    };
    for (let [d, u, p] of [
      [-1.4, 3, 16747100],
      [0.3, 2.3, 16757575],
      [-0.2, 3.15, 14829119],
    ]) {
      let m = f(p);
      (m.position.set(-e / 2 + 0.09, u, d), (m.rotation.y = Math.PI / 2), i.add(m));
    }
    for (let [d, u] of [
      [-1, 2.2],
      [0.8, 3],
      [-1.8, 2.4],
    ]) {
      let p = new R(new we(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), Ae(16507856, 0.5));
      (p.scale.set(1, 0.6, 1.2), p.position.set(-e / 2 + 0.08, u, d), (p.rotation.z = -Math.PI / 2), i.add(p));
    }
    for (let [d, u] of [
      [-1.6, 0],
      [0.5, 0.3],
    ]) {
      let p = new R(new ee(0.05, 0.42, 0.7), Ae(9067051, 0.6));
      (p.position.set(e / 2 - 0.03, 3.35, d), i.add(p), s("b_fish", e / 2 - 0.16, d, -Math.PI / 2 + u, 3.22, !1));
    }
    for (let d of [-4, 0, 4]) {
      let u = new R(new yt(0.42, 0.5, 18, 1, !0), Ae(13215860, 0.9, { side: Ke }));
      (u.position.set(d, n - 0.7, 0), i.add(u));
      let p = new R(new re(0.01, 0.01, 0.45, 4), Ae(3811866));
      (p.position.set(d, n - 0.25, 0), i.add(p));
    }
  }
  function MM(i, e, t) {
    let n = new J();
    n.position.copy(e);
    let s = 16,
      o = 12,
      r = 4.2,
      a = null;
    homeRoom(n, s, o, r);   // v351: ห้องไม้ชายทะเลทั้งหลัง (60b)
    let f = ccsSlideDoor(t, s, r, 1.4); // v88: ประตูบานเลื่อนไม้แบบเดียวกับด้านนอก
    // v87: ประตู/หน้าต่างด้านในให้ตรงกับบ้านด้านนอก (มองจากในบ้าน: หน้าต่างใหญ่ฝั่ง -x, ประตูเยื้องไป +x, ช่องกระจกข้างประตู)
    const DX = 1.4;
    (f.position.set(DX, -0.18, o / 2 + 0.02),
      n.add(f),
      Ep(n, s, o, r, t, 16777215, 7317688, NaN, -4.6, 3.4));
    let d = new R(
      new Te(1.5, 5.2),
      new X({
        map: (() => {
          let M = document.createElement("canvas");
          ((M.width = 64), (M.height = 256));
          let T = M.getContext("2d");
          ((T.fillStyle = "#5aa3a3"),
            T.fillRect(0, 0, 64, 256),
            (T.fillStyle = "#ffffff"),
            T.fillRect(6, 0, 4, 256),
            T.fillRect(54, 0, 4, 256));
          for (let F = 16; F < 256; F += 40) ((T.font = "22px serif"), T.fillText("🐾", 20, F));
          let A = new ut(M);
          return ((A.colorSpace = Ye), A);
        })(),
        roughness: 0.95,
      }),
    );
    ((d.rotation.x = -Math.PI / 2), d.position.set(DX, 0.012, o / 2 - 3.4), n.add(d));
    let u = new R(new Te(1.7, 0.8), Ae(9067051, 0.95));
    ((u.rotation.x = -Math.PI / 2), u.position.set(DX, 0.014, o / 2 - 0.5), n.add(u));
    let p = new R(
        new gt(2.2, 40),
        new X({
          roughness: 1,
          map: (() => {
            let M = document.createElement("canvas");
            M.width = M.height = 256;
            let T = M.getContext("2d");
            ((T.fillStyle = "#cdb48a"), T.fillRect(0, 0, 256, 256));
            for (let F = 6; F < 128; F += 7)
              ((T.strokeStyle = F % 14 ? "#e0cba3" : "#b89c70"),
                (T.lineWidth = 4),
                T.beginPath(),
                T.arc(128, 128, F, 0, 7),
                T.stroke());
            let A = new ut(M);
            return ((A.colorSpace = Ye), A);
          })(),
        }),
      ),
      m = new H(-5.2, 0, -3.6),
      E = 0.8,
      g = 1.15,
      y = 0.85,
      x = new J();
    if ((x.position.copy(m), ze("dog_bed_scan"))) {
      let M = je("dog_bed_scan");
      (M.scale.setScalar(2.3),
        (M.rotation.y = Math.PI / 2),
        x.add(M),
        M.traverse((C) => {
          ((C.castShadow = !0), (C.receiveShadow = !0));
        }),
        x.updateMatrixWorld(!0));
      let T = new Ls(),
        A = 9;
      for (let [C, P] of [
        [0, 0],
        [0.35, 0],
        [-0.35, 0],
        [0, 0.25],
        [0, -0.25],
        [0.5, 0.15],
        [-0.5, -0.15],
      ]) {
        T.set(new H(m.x + C, 3, m.z + P), new H(0, -1, 0));
        let I = T.intersectObject(M, !0)[0];
        I && (A = Math.min(A, I.point.y));
      }
      ((E = A < 9 ? A + 0.01 : 0.2), (g = 1.06), (y = 0.86)); // v87: ยกตัวขึ้นนอนบนผิวเบาะ (เดิมจม)
      let F = new R(
        new Te(1.4, 0.32),
        new be({
          map: ei(
            "💤 เตียงข้าวต้ม",
            16774885,
            1736614,
            512,
            116,
          ),
        }),
      );
      (F.position.set(m.x, 2.2, -o / 2 + 0.04), n.add(F));
      {
        let C = new R(new gt(0.34, 32), new be({ map: io("st_home", 16774885, 1736614), transparent: !0 }));
        (C.position.set(m.x + 1, 2.2, -o / 2 + 0.05), n.add(C));
      }
    } else {
      let M = new X({ map: Cn(13208139, "#7a4a24"), roughness: 0.7 }),
        T = new R(new ee(2.3, 0.35, 1.7), M);
      ((T.position.y = 0.3), x.add(T));
      for (let [D, L] of [
        [-1.05, -0.75],
        [1.05, -0.75],
        [-1.05, 0.75],
        [1.05, 0.75],
      ]) {
        let q = new R(new re(0.07, 0.07, 0.2, 8), M);
        (q.position.set(D, 0.1, L), x.add(q));
      }
      let A = new R(new ee(2.4, 1.1, 0.12), M);
      (A.position.set(0, 0.85, -0.85), x.add(A));
      for (let D of [-1.15, 1.15]) {
        let L = new R(new re(0.08, 0.08, 1.35, 10), M);
        (L.position.set(D, 0.75, -0.85), x.add(L));
        let q = new R(new we(0.11, 10, 8), M);
        (q.position.set(D, 1.47, -0.85), x.add(q));
      }
      let F = new R(new gt(0.2, 18), Ae(16748472, 0.6));
      (F.position.set(0, 1, -0.78), x.add(F));
      for (let [D, L] of [
        [-0.22, 1.25],
        [-0.08, 1.31],
        [0.08, 1.31],
        [0.22, 1.25],
      ]) {
        let q = new R(new gt(0.07, 12), Ae(16748472, 0.6));
        (q.position.set(D, L, -0.78), x.add(q));
      }
      let C = new R(new ee(2.1, 0.26, 1.55), Ae(16774885, 0.95));
      ((C.position.y = 0.6), x.add(C));
      let P = new R(new Ri(0.2, 0.9, 6, 12), Ae(10410224, 0.9));
      ((P.rotation.z = Math.PI / 2), P.scale.set(1, 1, 0.7), P.position.set(0, 0.82, -0.5), x.add(P));
      let I = new R(
        new ee(2.14, 0.06, 0.95),
        new X({
          map: (() => {
            let D = document.createElement("canvas");
            D.width = D.height = 64;
            let L = D.getContext("2d");
            for (let $ = 0; $ < 8; $++)
              for (let te = 0; te < 8; te++)
                ((L.fillStyle = ($ + te) % 2 ? "#ffd23f" : "#fff6e5"), L.fillRect($ * 8, te * 8, 8, 8));
            let q = new ut(D);
            return ((q.colorSpace = Ye), q);
          })(),
          roughness: 0.9,
        }),
      );
      (I.position.set(0, 0.76, 0.32), x.add(I));
      let k = new R(
        new Te(1.4, 0.32),
        new be({
          map: ei(
            "💤 เตียงข้าวต้ม",
            16774885,
            11875210,
            512,
            116,
          ),
        }),
      );
      (k.position.set(0, 1.62, -0.78), x.add(k));
      {
        let D = new R(new gt(0.34, 32), new be({ map: io("st_home", 16774885, 11875210), transparent: !0 }));
        (D.position.set(0.95, 1.62, -0.77), x.add(D));
      }
    }
    n.add(x);
    let b = new H(4.7, 0, -2.3);
    if (ze("dogbowl2"))
      for (let [M, T] of [
        [-0.3, "food"],
        [0.3, "water"],
      ]) {
        let A = je("dogbowl2", 0.46);
        (A.position.set(b.x + M, 0, b.z),
          T === "food"
            ? A.traverse((C) => {
                let P = C;
                if (P.isMesh) {
                  let I = P.material.clone();
                  (I.color.set(4165592), (I.metalness = 0), (I.roughness = 0.45), (P.material = I));
                }
              })
            : A.traverse((C) => {
                let P = C;
                if (P.isMesh) {
                  let I = P.material.clone();
                  ((I.metalness = 0.85), (I.roughness = 0.22), (P.material = I));
                }
              }),
          n.add(A));
        let F = new R(
          new gt(0.15, 20),
          T === "water" ? new X({ color: 9426672, roughness: 0.05, transparent: !0, opacity: 0.85 }) : Ae(9065e3, 0.8),
        );
        if (((F.rotation.x = -Math.PI / 2), F.position.set(b.x + M, 0.055, b.z), n.add(F), T === "food"))
          for (let C = 0; C < 14; C++) {
            let P = new R(new we(0.022, 6, 5), Ae(10116910, 0.7)),
              I = C * 2.4,
              k = Math.sqrt(C / 14) * 0.12;
            (P.position.set(b.x + M + Math.cos(I) * k, 0.065, b.z + Math.sin(I) * k), n.add(P));
          }
      }
    else
      for (let [M, T, A] of [
        [-0.35, 14829119, 10115626],
        [0.35, 4163272, 8377328],
      ]) {
        let F = new R(new re(0.26, 0.2, 0.14, 18), Ae(T, 0.4));
        (F.position.set(b.x + M, 0.07, b.z), n.add(F));
        let C = new R(new gt(0.21, 16), Ae(A, 0.4));
        ((C.rotation.x = -Math.PI / 2), C.position.set(b.x + M, 0.13, b.z), n.add(C));
      }
    let w = new R(new Te(1.4, 0.7), Ae(0xe8cfa0, 0.95));
    ((w.rotation.x = -Math.PI / 2), w.position.set(b.x, 0.011, b.z), n.add(w));
    let v = Q7();
    (v.group.position.set(s / 2 - 0.4, 0, -0.6), (v.group.rotation.y = -Math.PI / 2), n.add(v.group));
    let _ = [],
      S = (M, T, A, F, C = 0, P = !0) => {
        if (!ze(M)) return;
        let I = je(M);
        if ((I.position.set(T, C, A), (I.rotation.y = F), n.add(I), !P)) return;
        I.updateMatrixWorld(!0);
        let k = new mt().setFromObject(I),
          D = k.getCenter(new H()),
          L = k.getSize(new H());
        _.push({ x: D.x + e.x, z: D.z + e.z, hw: L.x / 2 - 0.1, hd: L.z / 2 - 0.1 });
      };
    ccsHomeFurniture(n,e,_);
    homeKitchen(n, e, _);   // v351: ครัวในบ้าน
    ze("b_sofa_big")
      ? eH(n, s, o, r, S)
      : (S("Plants_19", -7.3, 5.2, 0),
        S("Plants_15", 7.3, 5.2, 0),
        S("Light_05", 7.3, -5.3, 0),
        S("Picture_08", 0.2, -5.95, 0, 2.3, !1),
        S("Clock_03", 3.6, -5.95, 0, 3, !1),
        S("Toy_02", 1.6, 0.6, 0.4, 0, !1),
        S("Toy_03", -1.2, -0.8, -0.6, 0, !1),
        S("Plants_15", -7.3, -5.3, 0));
    // v81: โคมไฟเพดานเป็นโคมกระดาษสา (Rice Paper Lamp) ห้อยสายจากเพดาน
    for (let M of [-4, 0, 4]) {
      let T = new En(16767392, 8, 12, 1.6);
      if ((T.position.set(M, r - 0.75, 0), n.add(T), ccsRiceLamp(n, M, r, 0))) {
      } else {
        let A = new R(new we(0.16, 10, 8), new be({ color: 16773568 }));
        (A.position.set(M, r - 0.3, 0), n.add(A));
      }
    }
    return (
      Lo(n),
      i.add(n),
      _.push(
        { x: e.x + m.x, z: e.z + m.z, hw: g, hd: y, low: !0 },
        { x: e.x + s / 2 - 0.4, z: e.z - 0.6, hw: 0.4, hd: 1.35 },
      ),
      {
        id: "home",
        group: n,
        origin: e,
        exit: new H(DX, 0, o / 2 - 0.8).add(e),
        keeperSpot: new H(9999, 0, 9999),
        wares: [],
        solids: _,
        bounds: { x0: e.x - s / 2 + 0.5, x1: e.x + s / 2 - 0.5, z0: e.z - o / 2 + 0.5, z1: e.z + o / 2 - 0.4 },
        bed: m
          .clone()
          .add(e)
          .add(new H(0, 0, ze("dog_bed_scan") ? -0.3 : 0.1)),
        bedY: E,
        bedRect: { x: e.x + m.x, z: e.z + m.z, hw: g, hd: y },
        bowls: b.clone().add(e),
        cabinet: v,
        cabinets: ccsCabMake(n, s, e, _, v),
      }
    );
  }
  function TM(i, e) {
    let t = new J(),
      n = new X({ map: Cn(13208139, "#8a5a2b"), roughness: 0.7 }),
      s = new R(new ee(2.6, 0.78, 1.1), n);
    ((s.position.y = 0.39), t.add(s));
    let o = new R(new ee(2.8, 0.07, 1.25), Ae(16774885, 0.5));
    ((o.position.y = 0.81), t.add(o));
    let r = Ae(14081506, 0.25, { metalness: 0.85 }),
      a = Ae(2829099, 0.5, { metalness: 0.4 }),
      c = 2.5,
      l = 1.25,
      h = 0.85,
      f = 0.85,
      d = (C, P, I, k, D, L, q) => {
        let $ = new R(new ee(C, P, I), k);
        return ($.position.set(D, L, q), t.add($), $);
      };
    (d(c, 0.08, h, r, 0, f + 0.04, 0), d(c, 0.1, h, r, 0, f + l, 0));
    for (let C of [-1, 1]) d(0.08, l, h, r, C * (c / 2 - 0.04), f + l / 2, 0);
    let u = new R(
      new Te(c - 0.16, l - 0.12),
      new X({ color: 16738842, emissive: new ae(16730640), emissiveIntensity: 1.5, roughness: 1 }),
    );
    (u.position.set(0, f + l / 2, -h / 2 + 0.02), t.add(u));
    for (let C = 0; C < 6; C++) d(c - 0.2, 0.025, 0.02, a, 0, f + 0.18 + C * 0.19, -h / 2 + 0.04);
    let p = new R(new ee(c - 0.2, 0.05, h - 0.12), Ae(9067051, 0.3, { metalness: 0.3 }));
    (p.position.set(0, f + 0.11, 0), t.add(p));
    let m = new R(
      new Te(c - 0.16, l - 0.1),
      new X({ color: 16774368, roughness: 0.05, metalness: 0.1, transparent: !0, opacity: 0.18, depthWrite: !1 }),
    );
    (m.position.set(0, f + l / 2, h / 2 - 0.02), t.add(m));
    let E = (() => {
        let C = document.createElement("canvas");
        C.width = C.height = 128;
        let P = C.getContext("2d"),
          I = P.createLinearGradient(0, 0, 0, 128);
        (I.addColorStop(0, "#f2b252"),
          I.addColorStop(0.5, "#cf7a2a"),
          I.addColorStop(1, "#8a4214"),
          (P.fillStyle = I),
          P.fillRect(0, 0, 128, 128));
        for (let D = 0; D < 900; D++)
          ((P.fillStyle = Math.random() < 0.5 ? "rgba(110,50,12,.35)" : "rgba(255,220,150,.35)"),
            P.beginPath(),
            P.arc(Math.random() * 128, Math.random() * 128, 0.6 + Math.random() * 1.6, 0, Math.PI * 2),
            P.fill());
        ((P.strokeStyle = "rgba(70,30,8,.45)"), (P.lineWidth = 3));
        for (let D = 0; D < 5; D++) (P.beginPath(), P.moveTo(0, 20 + D * 24), P.lineTo(128, 10 + D * 24), P.stroke());
        let k = new ut(C);
        return ((k.colorSpace = Ye), (k.wrapS = k.wrapT = gn), k);
      })(),
      g = new X({ map: E, roughness: 0.35, metalness: 0.05 }),
      y = () => {
        let C = new J(),
          P = new R(new we(0.16, 16, 12), g);
        (P.scale.set(1.25, 0.95, 1), C.add(P));
        for (let I of [-1, 1]) {
          let k = new R(new we(0.075, 10, 8), g);
          (k.scale.set(1.6, 0.9, 0.9), k.position.set(0.1, -0.07, I * 0.11), (k.rotation.y = I * 0.4), C.add(k));
          let D = new R(new re(0.018, 0.02, 0.08, 6), Ae(15985368, 0.6));
          ((D.rotation.z = Math.PI / 2), D.position.set(0.22, -0.08, I * 0.13), C.add(D));
          let L = new R(new we(0.06, 10, 8), g);
          (L.scale.set(1.5, 0.6, 0.8), L.position.set(-0.06, 0.04, I * 0.15), C.add(L));
        }
        return C;
      },
      x = [];
    for (let C = 0; C < 3; C++) {
      let P = new J();
      P.userData.noMerge=true;P.name="rotisserie-spit";
      (P.position.set(0, f + 0.3 + C * 0.33, 0.02), t.add(P), x.push(P));
      let I = new R(new re(0.012, 0.012, c - 0.12, 6), r);
      ((I.rotation.z = Math.PI / 2), P.add(I));
      for (let k = 0; k < 3; k++) {
        let D;
        if (e) {
          D = new J();
          let L = e();
          ((L.rotation.y = Math.PI / 2), (L.position.y = -0.1), D.add(L));
        } else ((D = y()), (D.rotation.y = Math.PI / 2));
        ((D.position.x = -0.72 + k * 0.72), (D.rotation.x = k), P.add(D));
      }
    }
    let b = u,
      w = x;
    for (let C of [-1.25, 1.25])
      for (let P of [-0.5, 0.5]) {
        let I = new R(new re(0.04, 0.04, 2.6, 6), Ae(16777215));
        (I.position.set(C, 2.1, P), t.add(I));
      }
    let v = (() => {
        let C = document.createElement("canvas");
        ((C.width = 256), (C.height = 32));
        let P = C.getContext("2d");
        for (let k = 0; k < 8; k++) ((P.fillStyle = k % 2 ? "#e2463f" : "#fff6e5"), P.fillRect(k * 32, 0, 32, 32));
        let I = new ut(C);
        return ((I.colorSpace = Ye), I);
      })(),
      _ = new R(new ee(3, 0.08, 1.6), new X({ map: v }));
    ((_.position.y = 3.42), (_.rotation.x = 0.12), t.add(_));
    for (let C = 0; C < 12; C++) {
      let P = new R(new we(0.125, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Ae(C % 2 ? 14829119 : 16774885));
      (P.position.set(-1.4 + C * 0.255, 3.35, 0.8), t.add(P));
    }
    let S = new R(
      new Te(2.2, 0.5),
      new be({
        map: ei(
          "🍗 ไก่ย่างป้าอู้ด",
          16774885,
          12735807,
          512,
          116,
        ),
        side: Ke,
      }),
    );
    (S.position.set(0, 3.08, 0.82), t.add(S));
    if (window.__IMG?.chick_logo) {   // v202: โลโก้ไก่ของร้าน (ไฟล์ที่ปั๊มส่งมา) ติดหน้าร้าน — ป้ายกลมข้างชื่อร้าน + ป้ายใหญ่หน้าเคาน์เตอร์
      let im = new Image(),
        tx = new ut(im);
      ((tx.colorSpace = Ye), (im.onload = () => (tx.needsUpdate = !0)), (im.src = window.__IMG.chick_logo));
      let mt2 = new be({ map: tx, transparent: !0, alphaTest: 0.4, side: Ke });
      for (let [x, y, z2, sz] of [[-1.42, 3.08, 0.86, 0.78], [0, 0.39, 0.553, 0.66]]) {
        let L = new R(new Te(sz, sz), mt2);
        (L.position.set(x, y, z2), (L.renderOrder = 2), t.add(L));
      }
    }
    {
      let C = u3(io("st_grill", 16774885, 12735807), 0.3, 12735807);
      (C.position.set(1.25, 1.75, 0.56), t.add(C));
    }
    let M = new En(16742960, 5, 4.5, 2);
    (M.position.set(0, 1.5, 0.9), t.add(M), Lo(t), (b.castShadow = !1));
    let T = (() => {
        let C = document.createElement("canvas");
        C.width = C.height = 128;
        let P = C.getContext("2d");
        for (let D = 0; D < 26; D++) {
          let L = 14 + Math.random() * 26,
            q = 64 + (Math.random() - 0.5) * 50,
            $ = 64 + (Math.random() - 0.5) * 50,
            te = P.createRadialGradient(q, $, 0, q, $, L);
          (te.addColorStop(0, "rgba(235,235,235,.32)"),
            te.addColorStop(1, "rgba(235,235,235,0)"),
            (P.fillStyle = te),
            P.fillRect(0, 0, 128, 128));
        }
        let I = P.getImageData(0, 0, 128, 128);
        for (let D = 0; D < 128; D++)
          for (let L = 0; L < 128; L++) {
            let q = Math.hypot(L - 64, D - 64) / 64;
            I.data[(D * 128 + L) * 4 + 3] *= Math.max(0, 1 - q * q);
          }
        P.putImageData(I, 0, 0);
        let k = new ut(C);
        return ((k.colorSpace = Ye), k);
      })(),
      A = Array.from({ length: 18 }, (C, P) => {
        let I = new zi(new vi({ map: T, transparent: !0, depthWrite: !1, opacity: 0, color: 15263976 }));
        return (t.add(I), { m: I, t: P / 18, sx: (Math.random() - 0.5) * 1.4, rot: Math.random() * 6 });
      });
    return {
      group: t,
      update: (C, P) => {
        const grilling=grillHours();
        // v325: ร้านปิด = เอาไก่ออกจากตู้ ไม่มีไม้เสียบหมุน
        for(let row=0;row<w.length;row++){w[row].visible=grilling;if(grilling)w[row].rotation.x=C*(1.1+.15*row)+row;}
        M.intensity=grilling?5:0;
        for(const puff of A)puff.m.visible=grilling;
        if(!grilling){b.material.emissiveIntensity=0;return}
        b.material.emissiveIntensity=1.2+Math.sin(C*7)*.2+Math.sin(C*13)*.1;
        for (let I of A) {
          ((I.t += P * 0.28), I.t > 1 && ((I.t -= 1), (I.sx = (Math.random() - 0.5) * 1.4)));
          let k = I.t,
            D = k * k * 2.2;
          (I.m.position.set(
            I.sx * (0.4 + k) + Math.sin(k * 5 + I.rot) * 0.18,
            2.15 + k * 2,
            -0.15 - D + Math.cos(k * 4 + I.rot) * 0.12,
          ),
            I.m.scale.setScalar(0.35 + k * 2.1));
          let L = I.m.material;
          ((L.rotation = I.rot + k * 1.2), (L.opacity = Math.min(1, k * 6) * (1 - k) * 0.55));
        }
      },
    };
  }
  function tH() {
    let i = document.createElement("canvas");
    i.width = i.height = 256;
    let e = i.getContext("2d");
    ((e.fillStyle = "#fffdf2"),
      e.beginPath(),
      e.roundRect(6, 6, 244, 244, 40),
      e.fill(),
      (e.lineWidth = 12),
      (e.strokeStyle = "#2e7d32"),
      e.stroke());
    for (let [n, s, o, r] of [
      [88, 112, 30, "#e2463f"],
      [128, 98, 32, "#ffb02e"],
      [170, 112, 30, "#7ac74f"],
      [108, 122, 26, "#ffd23f"],
      [150, 124, 26, "#e2463f"],
    ])
      ((e.fillStyle = r),
        e.beginPath(),
        e.arc(n, s, o, 0, Math.PI * 2),
        e.fill(),
        (e.fillStyle = "rgba(255,255,255,.45)"),
        e.beginPath(),
        e.arc(n - o * 0.35, s - o * 0.35, o * 0.25, 0, Math.PI * 2),
        e.fill());
    ((e.fillStyle = "#3e9e3e"),
      e.beginPath(),
      e.ellipse(132, 66, 16, 7, -0.5, 0, Math.PI * 2),
      e.fill(),
      (e.fillStyle = "#c98a4b"),
      e.beginPath(),
      e.moveTo(44, 130),
      e.lineTo(212, 130),
      e.lineTo(190, 214),
      e.lineTo(66, 214),
      e.closePath(),
      e.fill(),
      (e.strokeStyle = "#8a5a2b"),
      (e.lineWidth = 5),
      e.stroke(),
      (e.lineWidth = 4));
    for (let n = 150; n < 214; n += 20)
      (e.beginPath(), e.moveTo(50 + (n - 130) * 0.27, n), e.lineTo(206 - (n - 130) * 0.27, n), e.stroke());
    for (let n = 0; n < 7; n++) {
      let s = n / 6;
      (e.beginPath(), e.moveTo(44 + s * 168, 130), e.lineTo(66 + s * 124, 214), e.stroke());
    }
    ((e.fillStyle = "#b07a44"),
      e.fillRect(38, 124, 180, 14),
      (e.strokeStyle = "#8a5a2b"),
      (e.lineWidth = 9),
      e.beginPath(),
      e.arc(128, 128, 70, Math.PI * 1.08, Math.PI * 1.92),
      e.stroke());
    let t = new ut(i);
    return ((t.colorSpace = Ye), t);
  }
  function nH() {
    // v186: ป้ายหน้าร้านขนมปัง — ใช้ emoji 🥨 แทนรูปเพรทเซลที่วาดเส้นเอง
    let i = document.createElement("canvas");
    i.width = i.height = 256;
    let e = i.getContext("2d");
    ((e.fillStyle = "#fff6e5"),
      e.beginPath(),
      e.roundRect(6, 6, 244, 244, 40),
      e.fill(),
      (e.lineWidth = 12),
      (e.strokeStyle = "#8a5a2b"),
      e.stroke(),
      (e.font = '170px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'),
      (e.textAlign = "center"),
      (e.textBaseline = "middle"),
      e.fillText("🥨", 128, 140));
    let s = new ut(i);
    return ((s.colorSpace = Ye), s);
  }
  function wM(i) {
    let e = new J(),
      t = new X({ map: Cn(14262374, "#8a5a2b"), roughness: 0.7 }),
      n = new R(new ee(2.8, 0.95, 1.1), t);
    ((n.position.y = 0.48), e.add(n));
    let s = new R(new ee(3, 0.08, 1.25), Ae(16774885, 0.5));
    ((s.position.y = 0.99), e.add(s));
    let o = new X({ color: 14677247, roughness: 0.05, metalness: 0.1, transparent: !0, opacity: 0.25, depthWrite: !1 }),
      r = new R(new ee(2.4, 0.55, 0.8), o);
    (r.position.set(0, 1.31, 0), (r.renderOrder = 3), e.add(r));
    for (let [p, m, E, g, y, x] of [
      [2.44, 0.04, 0.84, 0, 1.6, 0],
      [0.04, 0.58, 0.84, -1.22, 1.31, 0],
      [0.04, 0.58, 0.84, 1.22, 1.31, 0],
    ]) {
      let b = new R(new ee(p, m, E), Ae(9067051, 0.5));
      (b.position.set(g, y, x), e.add(b));
    }
    for (let p = 0; p < 12; p++) {
      let m = i(p);
      (m.position.set(-1 + (p % 6) * 0.4, 1.06, -0.2 + Math.floor(p / 6) * 0.38), (m.rotation.y = p * 0.7), e.add(m));
    }
    for (let p = 0; p < 5; p++) {
      let m = i(p + 20);
      (m.position.set(-0.8 + p * 0.4, 1.2, 0), (m.rotation.y = p * 1.3 + 0.4), e.add(m));
    }
    for (let p = 0; p < 3; p++) {
      let m = new R(new re(0.28, 0.22, 0.16, 16, 1, !0), Ae(13208139, 0.9, { side: Ke }));
      (m.position.set(-0.8 + p * 0.8, 1.7, 0), e.add(m));
      for (let E = 0; E < 3; E++) {
        let g = i(p * 3 + E + 30);
        (g.position.set(-0.8 + p * 0.8 + (E - 1) * 0.12, 1.72 + (E === 1 ? 0.06 : 0), (E - 1) * 0.05),
          (g.rotation.y = E),
          e.add(g));
      }
    }
    for (let p of [-1.35, 1.35])
      for (let m of [-0.55, 0.55]) {
        let E = new R(new re(0.04, 0.04, 2.3, 6), Ae(16777215));
        (E.position.set(p, 2.1, m), e.add(E));
      }
    let a = (() => {
        let p = document.createElement("canvas");
        ((p.width = 256), (p.height = 32));
        let m = p.getContext("2d");
        for (let g = 0; g < 8; g++) ((m.fillStyle = g % 2 ? "#5cb0e8" : "#fff6e5"), m.fillRect(g * 32, 0, 32, 32));
        let E = new ut(p);
        return ((E.colorSpace = Ye), E);
      })(),
      c = new R(new ee(3.2, 0.08, 1.6), new X({ map: a }));
    ((c.position.y = 3.27), (c.rotation.x = 0.12), e.add(c));
    for (let p = 0; p < 12; p++) {
      let m = new R(new we(0.13, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), Ae(p % 2 ? 6074600 : 16774885));
      (m.position.set(-1.5 + p * 0.273, 3.2, 0.8), e.add(m));
    }
    let l = new R(
      new Te(2.4, 0.52),
      new be({
        map: ei("🥐 ลุงปั้ม Bakery", 16774885, 9067051, 512, 112),
        side: Ke,
      }),
    );
    (l.position.set(0, 2.92, 0.82), e.add(l));
    let h = u3(io("st_main", 16777215, 9067051, 256, 0.1), 0.3);
    (h.position.set(0.9, 0.5, 0.58), e.add(h));
    let f = new R(new Te(0.6, 0.6), new be({ map: nH() }));
    (f.position.set(0.02, 0.5, 0.562), e.add(f));
    let d = new R(new ee(0.68, 0.68, 0.02), Ae(9067051, 0.6));
    (d.position.set(0.02, 0.5, 0.551), e.add(d));
    let u = new En(16766362, 2, 4, 2);
    return (u.position.set(0, 2, 0.3), e.add(u), Lo(e), e);
  }
  function m3(i = 0.45) {
    if (ze("beach_ball2")) {
      let r = new J(),
        a = je("beach_ball2", i * 2);
      return (
        (a.position.y = -i),
        r.add(a),
        a.traverse((c) => {
          let l = c;
          if (l.isMesh) {
            l.castShadow = !0;
            let h = l.material;
            h && h.isMeshStandardMaterial && ((h.roughness = 0.28), (h.metalness = 0));
          }
        }),
        r
      );
    }
    let e = document.createElement("canvas");
    ((e.width = 256), (e.height = 128));
    let t = e.getContext("2d");
    (["#e2463f", "#fff6e5", "#3f86c8", "#fff6e5", "#ffd23f", "#fff6e5"].forEach((r, a) => {
      ((t.fillStyle = r), t.fillRect((a * 256) / 6, 0, 256 / 6 + 1, 128));
    }),
      (t.fillStyle = "#fff6e5"),
      t.fillRect(0, 0, 256, 10),
      t.fillRect(0, 118, 256, 10));
    let s = new ut(e);
    s.colorSpace = Ye;
    let o = new R(new we(i, 24, 16), new X({ map: s, roughness: 0.35 }));
    return ((o.castShadow = !0), o);
  }
  function g3(i, e = !1) {
    let t = new J(),
      n = Ae(16774885, 0.6),
      s = new X({ map: Cn(10508330, "#5a2e12"), roughness: 0.7 }),
      o = 1.35,
      r = 2.3,
      a = new mn();
    (a.moveTo(-o / 2, 0),
      a.lineTo(o / 2, 0),
      a.lineTo(o / 2, r - o / 2),
      a.absarc(0, r - o / 2, o / 2, 0, Math.PI, !1),
      a.lineTo(-o / 2, 0));
    let c = new R(new yi(a, { depth: 0.12, bevelEnabled: !1 }), n);
    (c.scale.set(1.18, 1.06, 1), c.position.set(0, 0.18, 0), (c.rotation.y = Math.PI), t.add(c));
    let l = new R(new yi(a, { depth: 0.08, bevelEnabled: !1 }), s);
    (l.position.set(0, 0.2, -0.1), (l.rotation.y = Math.PI), t.add(l));
    for (let y of [0.8, 1.5]) {
      let x = new R(new ee(o * 0.95, 0.06, 0.03), Ae(3811866, 0.5, { metalness: 0.4 }));
      (x.position.set(0, 0.2 + y, -0.2), t.add(x));
    }
    let h = new R(new we(0.06, 10, 8), Ae(16765503, 0.25, { metalness: 0.8 }));
    (h.position.set(-0.45, 1.25, -0.22), t.add(h));
    let f = new R(new gt(0.22, 18), Ae(16771496, 0.3, { emissive: new ae(16762976), emissiveIntensity: 0.35 }));
    if ((f.position.set(0, 2.05, -0.19), (f.rotation.y = Math.PI), t.add(f), e)) {
      let y = new be({ color: 16771488 });
      for (let x of [-1.05, 1.05]) {
        let b = new R(new re(0.09, 0.11, 0.24, 8), y);
        (b.position.set(x, 2, -0.15), t.add(b));
      }
      return (Lo(t), t);
    }
    let d = Ae(13221806, 0.9),
      u = new R(new ee(2.2, 0.12, 1), d);
    (u.position.set(0, 0.06, -0.55), t.add(u));
    let p = new R(new ee(1.8, 0.1, 0.5), d);
    (p.position.set(0, 0.17, -0.3), t.add(p));
    let m = new R(new ee(2.1, 0.1, 0.85), Ae(12735807, 0.6));
    (m.position.set(0, r + 0.55, -0.4), (m.rotation.x = -0.25), t.add(m));
    for (let y of [-0.9, 0.9]) {
      let x = new R(new ee(0.06, 0.5, 0.06), n);
      (x.position.set(y, r + 0.3, -0.6), (x.rotation.x = 0.6), t.add(x));
    }
    let E = new be({ color: 16771488 });
    for (let y of [-1.05, 1.05]) {
      let x = new R(new re(0.1, 0.12, 0.28, 8), E);
      (x.position.set(y, 2, -0.15), t.add(x));
      let b = new R(new yt(0.15, 0.12, 8), Ae(2829099));
      (b.position.set(y, 2.2, -0.15), t.add(b));
    }
    let g = new R(new Te(1.7, 0.36), new be({ map: ei(i, 16774885, 11875210, 512, 110) }));
    return (g.position.set(0, r + 0.95, -0.2), (g.rotation.y = Math.PI), t.add(g), Lo(t), t);
  }
  function vM(i, e = 0, t = !1) {
    let n = new J(),
      s = i,
      o = s.fz ?? i.z,
      r = s.top ?? (e || 4.6),
      a = new be({ map: r3(i) }),
      c = [];
    {
      let h = Ae(2829099, 0.4, { metalness: 0.6 }),
        f = i.x + i.w / 2 - 0.12,
        d = e ? Math.min(3.95, r - 0.4) : 3.95,
        u = new R(new ee(0.22, 0.6, 0.06), h);
      (u.position.set(f, d - 0.1, o + 0.03), n.add(u));
      let p = new R(new ee(0.06, 0.06, 1.25), h);
      (p.position.set(f, d + 0.15, o + 0.62), n.add(p));
      let m = new R(new ee(0.04, 0.04, 0.95), h);
      (m.position.set(f, d - 0.17, o + 0.4), (m.rotation.x = 0.62), n.add(m));
      let E = new R(new vt(0.1, 0.02, 6, 14), h);
      ((E.rotation.y = Math.PI / 2), E.position.set(f, d + 0.15, o + 1.3), n.add(E));
      for (let w of [-0.32, 0.32]) {
        let v = new R(new re(0.012, 0.012, 0.2, 4), h);
        (v.position.set(f, d + 0.03, o + 0.78 + w), n.add(v));
      }
      let g = new J();
      (g.position.set(f, d - 0.62, o + 0.78), n.add(g));
      let y = Ae(i.signFg, 0.5),
        x = new R(new re(0.57, 0.57, 0.07, 40, 1, !0), y);
      ((x.rotation.z = Math.PI / 2), g.add(x));
      for (let w of [1, -1]) {
        let v = new R(new gt(0.57, 40), a);
        ((v.rotation.y = (w * Math.PI) / 2), (v.position.x = w * 0.036), g.add(v));
      }
      let b = g;
      c.push((w) => {
        b.rotation.x = Math.sin(w * 1.3 + i.x) * 0.05;
      });
    }
    if (!e) {
      let h = new R(new gt(0.58, 40), a);
      (h.position.set(i.x, 5.1, o + 0.07), n.add(h));
      let f = new R(new vt(0.6, 0.05, 8, 40), Ae(i.trim, 0.5));
      (f.position.copy(h.position), n.add(f));
    }
    let l = (h, f = 0.8, d = {}) => Ae(h, f, d);
    if (i.id === "grocery" && !t) {
      let h = new X({ map: Cn(13208139, "#7a4a24"), roughness: 0.8 }),
        f = (x, b, w) => (ze(x) ? je(x, b) : w()),
        d =
          (x, b = 0.11) =>
          () => {
            let w = new R(new we(b, 12, 10), l(x, 0.45)),
              v = new J();
            return ((w.position.y = b), v.add(w), v);
          },
        u = (x, b) => {
          let w = new R(new ee(0.9, 0.5, 0.7), h);
          (w.position.set(x, 0.45, b), (w.rotation.x = -0.15), n.add(w));
          let v = new R(new ee(0.9, 0.2, 0.7), l(8014372));
          (v.position.set(x, 0.1, b), n.add(v));
        },
        p = i.x - 3.15,
        m = o + 0.62;
      u(p, m);
      let E = [
        () => f("Apple_Red", 0.2, d(14829119)),
        () => f("Orange", 0.2, d(16752412)),
        d(9225791, 0.1),
        () => {
          let x = new J();
          for (let b = 0; b < 4; b++) {
            let w = new R(new Ri(0.03, 0.2, 4, 8), l(16765503, 0.5));
            ((w.rotation.z = Math.PI / 2 + (b - 1.5) * 0.18),
              w.position.set(0, 0.04 + b * 0.012, (b - 1.5) * 0.04),
              x.add(w));
          }
          return x;
        },
      ];
      for (let x = 0; x < 9; x++) {
        let b = E[x % 4]();
        (b.position.set(p - 0.3 + (x % 3) * 0.3, 0.66, m - 0.18 + Math.floor(x / 3) * 0.18),
          (b.rotation.y = x),
          n.add(b));
      }
      u(p + 0.98, m);
      for (let x = 0; x < 2; x++) {
        let b = f("Watermelon", 0.32, () => {
          let w = new R(new we(0.16, 14, 10), l(3050298, 0.5));
          w.scale.set(1.2, 1, 1);
          let v = new J();
          return ((w.position.y = 0.15), v.add(w), v);
        });
        (b.position.set(p + 0.98 - 0.22 + x * 0.42, 0.66, m - 0.08), n.add(b));
      }
      {
        let x = new J(),
          b = new R(new we(0.1, 10, 8), l(14260779, 0.7));
        ((b.scale.y = 1.4), (b.position.y = 0.14), x.add(b));
        for (let w = 0; w < 6; w++) {
          let v = new R(new yt(0.03, 0.18, 4), l(3050298));
          (v.position.set(Math.cos(w) * 0.03, 0.34, Math.sin(w) * 0.03), (v.rotation.z = Math.cos(w) * 0.4), x.add(v));
        }
        (x.position.set(p + 0.98, 0.64, m + 0.2), n.add(x));
      }
      for (let x = 0; x < 12; x++) {
        let b = new R(new we(0.035, 8, 6), l(8011680, 0.35));
        (b.position.set(p + 1.25 + (x % 3) * 0.05, 0.7 - Math.floor(x / 3) * 0.04, m + 0.18 + ((x % 2) - 0.5) * 0.05),
          n.add(b));
      }
      {
        let x = p + 1.96,
          b = l(14081506, 0.3, { metalness: 0.6 });
        for (let v of [0.32, 0.72]) {
          let _ = new R(new ee(0.88, 0.04, 0.55), b);
          (_.position.set(x, v, m), n.add(_));
        }
        for (let v of [-0.42, 0.42])
          for (let _ of [-0.26, 0.26]) {
            let S = new R(new re(0.015, 0.015, 1, 6), b);
            (S.position.set(x + v, 0.5, m + _), n.add(S));
          }
        let w = [14829119, 16765503, 4163272, 8046415, 16748472, 15895592];
        for (let v = 0; v < 8; v++) {
          let _ = v < 4 ? 0.34 : 0.74,
            S = v % 4,
            M;
          if (v % 3 === 0 && ze(v % 2 ? "Chips_1" : "Chips_2")) M = je(v % 2 ? "Chips_1" : "Chips_2", 0.28);
          else {
            let T = new R(new Dc(0.17, 0.26, 0.07, 3, 0.03), l(w[v % 6], 0.4));
            ((T.position.y = 0.13), (M = new J()), M.add(T));
            let A = new R(new gt(0.05, 12), l(16777215, 0.5));
            (A.position.set(0, 0.15, 0.036), M.add(A));
          }
          (M.position.set(x - 0.3 + S * 0.2, _ + 0.02, m + 0.05),
            (M.rotation.y = (Math.random() - 0.5) * 0.3),
            n.add(M));
        }
      }
      {
        let x = p + 2.94,
          b = new R(new ee(0.9, 0.12, 0.7), h);
        (b.position.set(x, 0.06, m), n.add(b));
        let w = [14829119, 4163272, 8046415, 16765503];
        for (let v = 0; v < 4; v++)
          for (let _ = 0; _ < 5 - v; _++) {
            let S = new R(new re(0.06, 0.06, 0.17, 12), [
              l(w[(v + _) % 4], 0.3, { metalness: 0.5 }),
              l(14081506, 0.2, { metalness: 0.8 }),
              l(14081506, 0.2, { metalness: 0.8 }),
            ]);
            (S.position.set(x - 0.3 + _ * 0.13 + v * 0.065, 0.21 + v * 0.17, m - 0.15), n.add(S));
          }
        for (let v = 0; v < 6; v++) {
          let _ = new R(new re(0.05, 0.05, 0.3, 10), l(10410224, 0.05, { transparent: !0, opacity: 0.6 }));
          (_.position.set(x - 0.12 + (v % 3) * 0.11, 0.27, m + 0.17 + Math.floor(v / 3) * 0.11), n.add(_));
          let S = new R(new re(0.022, 0.022, 0.03, 8), l(1929174));
          (S.position.set(_.position.x, 0.44, _.position.z), n.add(S));
        }
      }
      let g = new R(new Te(0.8, 0.8), new be({ map: tH(), side: Ke }));
      (g.position.set(i.x + 3.2, 0.75, o + 0.9), (g.rotation.x = -0.2), n.add(g));
      let y = new R(new ee(0.05, 0.5, 0.05), l(8014372));
      (y.position.set(i.x + 3.2, 0.2, o + 0.86), n.add(y));
    } else if (i.id === "clinic") {
      // v204: กาชาดสีแดงบนพื้นวงกลมขาว + โลโก้คลินิก · v205: ย้ายขึ้นไปตั้งบนขอบหลังคา (ไม่ทับกันสาด/ป้ายชื่อ) มีเสาค้ำด้านหลัง
      let cy = r + 0.72,
        cz = o - 0.05,
        pm = Ae(2829099, 0.4, { metalness: 0.6 });
      for (let sx of [i.x - i.w / 2 + 0.8, i.x + i.w / 2 - 0.8]) {
        for (let dx of [-0.25, 0.25]) {
          let pl = new R(new re(0.03, 0.03, 0.75, 6), pm);
          (pl.position.set(sx + dx, r + 0.3, cz - 0.08), n.add(pl));
        }
        let bk = new R(new re(0.56, 0.56, 0.06, 36), Ae(16777215, 0.5, { emissive: new ae(16777215), emissiveIntensity: 0.25 }));
        ((bk.rotation.x = Math.PI / 2), bk.position.set(sx, cy, cz - 0.03), n.add(bk));
        let rim = new R(new vt(0.56, 0.035, 8, 36), Ae(14886447, 0.4));
        (rim.position.set(sx, cy, cz - 0.03), n.add(rim));
      }
      let h = new J(),
        f = Ae(14886447, 0.4, { emissive: new ae(9109504), emissiveIntensity: 0.55 });
      (h.add(new R(new ee(0.3, 0.9, 0.15), f)),
        h.add(new R(new ee(0.9, 0.3, 0.15), f)),
        h.scale.setScalar(0.75),
        h.position.set(i.x - i.w / 2 + 0.8, cy, cz + 0.04),
        n.add(h));
      if (typeof ccsClinicLogoTex == "function") {
        let lg = new R(new Te(1.08, 1.08), new be({ map: ccsClinicLogoTex(), transparent: !0 }));
        (lg.position.set(i.x + i.w / 2 - 0.8, cy, cz + 0.005), n.add(lg));
      }
      // v87: ม้านั่งสั้นลงและเลื่อนไปชิดมุมร้าน ไม่ทับกระถางต้นไม้หน้าประตู
      let d = new R(new ee(1.1, 0.1, 0.5), l(16777215, 0.5));
      (d.position.set(i.x - 2.1, 0.48, o + 0.55), n.add(d));
      for (let u of [-0.48, 0.48]) {
        let p = new R(new ee(0.06, 0.45, 0.45), l(1943770, 0.4));
        (p.position.set(i.x - 2.1 + u, 0.23, o + 0.55), n.add(p));
      }
    } else if (i.id === "groom") {
      let h = new X({ color: 13627391, roughness: 0.05, metalness: 0.1, transparent: !0, opacity: 0.45 }),
        f = new R(new re(0.75, 0.6, 0.6, 24, 1, !0), l(16777215, 0.3));
      ((f.scale.z = 0.6), f.position.set(i.x - 2.2, 0.3, o + 0.75), n.add(f));
      for (let d = 0; d < 7; d++) {
        let u = new R(new we(0.18, 10, 8), l(16777215, 0.6));
        (u.position.set(i.x - 2.5 + (d % 4) * 0.2, 0.62, o + 0.65 + (d % 2) * 0.15), n.add(u));
      }
    } else if (i.id === "chow") {
      let h = new J(),
        f = l(16774885, 0.5);
      {
        let m = new R(new re(0.22, 0.22, 2.4, 14), f);
        ((m.rotation.z = Math.PI / 2), h.add(m));
      }
      for (let m of [-1.25, 1.25])
        for (let E of [-0.2, 0.2]) {
          let g = new R(new we(0.3, 14, 10), f);
          (g.position.set(m, E, 0), h.add(g));
        }
      let d = e ? e + 0.75 : 9.1;
      (h.position.set(i.x + 0.6, d, o - 3), n.add(h));
      let u = new R(new re(0.05, 0.05, 0.9, 8), Ae(2829099, 0.4, { metalness: 0.6 }));
      (u.position.set(i.x + 0.6, d - 0.55, o - 3),
        n.add(u),
        c.push((m) => {
          ((h.rotation.y = Math.sin(m * 0.8) * 0.25), (h.position.y = d + Math.sin(m * 1.6) * 0.06));
        }));
      let p = new be({ color: 11875210, transparent: !0, opacity: 0.55 });
      for (let m = 0; m < 6; m++) {
        let E = new R(new gt(0.12, 12), p);
        ((E.rotation.x = -Math.PI / 2), E.position.set(i.x - 1.2 + m * 0.5, 0.09, o + 1.4 + (m % 2) * 0.25), n.add(E));
      }
    } else if (i.id === "pet") {
      for (let [f, d] of [
        [-2.6, 0.7],
        [-1.6, 0.8],
        [3, 0.7],
      ]) {
        let u = new R(new re(0.45, 0.45, 0.9, 16), l(15188570, 0.95));
        ((u.rotation.z = Math.PI / 2), u.position.set(i.x + f, 0.45, o + d), n.add(u));
      }
      let h = [];
      for (let f = 0; f < 4; f++) {
        let d = new J(),
          u = new R(new we(0.14, 10, 8), l(16769357, 0.6));
        ((u.position.y = 0.14), d.add(u));
        let p = new R(new we(0.09, 10, 8), l(16769357, 0.6));
        (p.position.set(0, 0.3, 0.06), d.add(p));
        let m = new R(new yt(0.03, 0.06, 6), l(16747008));
        ((m.rotation.x = Math.PI / 2),
          m.position.set(0, 0.3, 0.16),
          d.add(m),
          d.position.set(i.x - 2.4 + f * 0.4, 0, o + 1.35),
          n.add(d),
          h.push(d));
      }
      c.push((f) =>
        h.forEach((d, u) => {
          ((d.position.y = Math.abs(Math.sin(f * 4 + u)) * 0.08), (d.rotation.y = Math.sin(f * 0.7 + u) * 1.2));
        }),
      );
    }
    return (
      Lo(n),
      {
        group: n,
        update: (h) => {
          for (let f of c) f(h);
        },
      }
    );
  }
  function _M(i = 0.26) {
    let e = [
        [-0.5, -0.45],
        [-0.85, -0.05],
        [-0.7, 0.4],
        [-0.25, 0.5],
        [0.05, 0.2],
        [0, -0.1],
        [-0.05, 0.2],
        [0.25, 0.5],
        [0.7, 0.4],
        [0.85, -0.05],
        [0.5, -0.45],
      ].map(([a, c]) => new H(a, 0, -c)),
      t = new Xi(e),
      n = new R(new Yi(t, 60, 0.13, 8, !1), Ae(11032607, 0.45)),
      s = new R(
        new Yi(new Xi([new H(-0.5, 0, 0.45), new H(0, 0.05, 0.15), new H(0.5, 0, 0.45)]), 16, 0.12, 8, !1),
        Ae(11032607, 0.45),
      ),
      o = new J();
    (o.add(n, s), o.scale.setScalar(i / 1.9), (o.position.y = 0.03));
    let r = new J();
    return (
      r.add(o),
      r.traverse((a) => {
        a.castShadow = !0;
      }),
      r
    );
  }
  function iH() {
    let t = document.createElement("canvas");
    ((t.width = 960), (t.height = 260));
    let n = t.getContext("2d"),
      s = n.createLinearGradient(0, 0, 0, 260);
    (s.addColorStop(0, "#1f6fae"),
      s.addColorStop(1, "#124a78"),
      (n.fillStyle = s),
      n.fillRect(0, 0, 960, 260),
      (n.fillStyle = "rgba(255,255,255,.18)"),
      n.beginPath(),
      n.moveTo(0, 260));
    for (let c = 0; c <= 960; c += 10) n.lineTo(c, 226 + Math.sin(c / 38) * 10);
    (n.lineTo(960, 260),
      n.fill(),
      (n.strokeStyle = "#ffffff"),
      (n.lineWidth = 8),
      n.strokeRect(10, 10, 940, 240),
      n.save(),
      n.translate(160, 132),
      n.rotate(-0.12));
    let o = () => {
      (n.beginPath(),
        n.moveTo(-120, 0),
        n.bezierCurveTo(-80, -64, 60, -70, 112, -14),
        n.quadraticCurveTo(124, 0, 112, 14),
        n.bezierCurveTo(60, 62, -80, 56, -120, 0),
        n.closePath());
    };
    ((n.fillStyle = "#e07a52"),
      (n.strokeStyle = "#2b2b2b"),
      (n.lineWidth = 6),
      n.beginPath(),
      n.moveTo(-112, 0),
      n.lineTo(-160, -42),
      n.quadraticCurveTo(-146, 0, -160, 42),
      n.closePath(),
      n.fill(),
      n.stroke(),
      (n.fillStyle = "#c8664a"),
      n.beginPath(),
      n.moveTo(-30, -50),
      n.quadraticCurveTo(0, -84, 34, -56),
      n.closePath(),
      n.fill(),
      n.stroke(),
      n.beginPath(),
      n.moveTo(-40, 44),
      n.quadraticCurveTo(-20, 70, 6, 46),
      n.closePath(),
      n.fill(),
      n.stroke());
    let r = n.createLinearGradient(0, -60, 0, 56);
    (r.addColorStop(0, "#5c6d7a"),
      r.addColorStop(0.35, "#f08a5c"),
      r.addColorStop(0.75, "#f6b08a"),
      r.addColorStop(1, "#fde6d6"),
      o(),
      (n.fillStyle = r),
      n.fill(),
      n.save(),
      o(),
      n.clip(),
      (n.fillStyle = "rgba(40,40,50,.55)"));
    for (let c = 0; c < 26; c++)
      (n.beginPath(), n.arc(-90 + ((c * 37) % 190), -42 + ((c * 23) % 40), 3.4, 0, 7), n.fill());
    ((n.fillStyle = "rgba(255,255,255,.35)"),
      n.beginPath(),
      n.ellipse(10, -26, 70, 9, -0.05, 0, 7),
      n.fill(),
      n.restore(),
      o(),
      (n.lineWidth = 6),
      n.stroke(),
      n.beginPath(),
      n.moveTo(62, -40),
      n.quadraticCurveTo(48, 0, 62, 40),
      (n.lineWidth = 4),
      n.stroke(),
      (n.fillStyle = "#fff"),
      n.beginPath(),
      n.arc(86, -12, 11, 0, 7),
      n.fill(),
      n.stroke(),
      (n.fillStyle = "#111"),
      n.beginPath(),
      n.arc(89, -12, 5.5, 0, 7),
      n.fill(),
      n.beginPath(),
      n.moveTo(112, 8),
      n.quadraticCurveTo(100, 14, 92, 10),
      (n.lineWidth = 4),
      n.stroke(),
      n.restore(),
      (n.strokeStyle = "rgba(255,255,255,.8)"),
      (n.lineWidth = 3));
    for (let [c, l, h] of [
      [300, 60, 9],
      [318, 38, 6],
      [290, 30, 4],
    ])
      (n.beginPath(), n.arc(c, l, h, 0, 7), n.stroke());
    ((n.textAlign = "center"),
      (n.textBaseline = "middle"),
      (n.fillStyle = "#ffffff"),
      (n.font = "700 92px Mitr, sans-serif"),
      n.fillText("ปลาสดลุงทะเล", 640, 108),
      (n.fillStyle = "#ffd23f"),
      (n.font = "600 46px Mitr, sans-serif"),
      n.fillText(
        "ซีฟู้ดสด ๆ จากเรือทุกเช้า 🦐",
        640,
        186,
      ));
    let a = new ut(t);
    return ((a.colorSpace = Ye), (a.anisotropy = 4), a);
  }
  function Cp(i, e, t = 512, n = 256, s = 16) {
    let o = document.createElement("canvas");
    ((o.width = t), (o.height = n));
    let r = o.getContext("2d");
    ((r.fillStyle = i), r.fillRect(0, 0, t, n));
    let a = n / s;
    for (let l = 0; l < s; l++) {
      ((r.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.08})`),
        r.fillRect(0, l * a, t, a),
        (r.fillStyle = e),
        r.fillRect(0, l * a, t, 1.5));
      for (let h = (l % 2) * 90; h < t; h += 180 + Math.random() * 60) r.fillRect(h, l * a, 1.5, a);
      for (let h = 0; h < 18; h++)
        ((r.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`),
          r.fillRect(Math.random() * t, l * a + Math.random() * a, 30 + Math.random() * 80, 1));
    }
    let c = new ut(o);
    return ((c.colorSpace = Ye), (c.wrapS = c.wrapT = gn), (c.anisotropy = 4), c);
  }
  function HM(i) {
    let e = new J(),
      t = 18,
      n = 48,
      s = 18,
      o = (O) =>
        O > 0.82
          ? 2.5 * Math.pow(Math.max(0, (1 - O) / 0.18), 0.75)
          : 2.5 * (0.8 + 0.2 * Math.sin(Math.min(1, O / 0.82) * Math.PI * 0.5 + 0.2)) * (O < 0.06 ? 0.86 : 1),
      r = (O) => 2 + Math.pow(O - 0.45, 2) * 2.6 + (O > 0.9 ? (O - 0.9) * 4 : 0),
      a = (O) => -1.6 + Math.pow(O, 3) * 1.2,
      c = [],
      l = [],
      h = [],
      f = [],
      d = new ae(11743787),
      u = new ae(16051938),
      p = new ae(1, 1, 1),
      m = new ae(2759184);
    for (let O = 0; O <= n; O++) {
      let U = O / n,
        W = -t / 2 + U * t,
        Q = o(U),
        Z = r(U),
        fe = a(U);
      for (let _e = 0; _e <= s; _e++) {
        let ge = _e / s,
          Pe = ge * Math.PI,
          de = Math.sin(Pe),
          Me = Math.cos(Pe) * Q * (1 - 0.3 * de * de),
          N = Z - (Z - fe) * Math.pow(de, 0.85);
        (c.push(W, N, Me), l.push(U * 6, ge * 2));
        let he = N < -0.25 ? m : N < 0.25 ? d : N > Z - 0.35 ? u : p;
        h.push(he.r, he.g, he.b);
      }
    }
    for (let O = 0; O < n; O++)
      for (let U = 0; U < s; U++) {
        let W = O * (s + 1) + U,
          Q = W + s + 1;
        f.push(W, Q, W + 1, Q, Q + 1, W + 1);
      }
    let E = new qe();
    (E.setAttribute("position", new Fe(c, 3)),
      E.setAttribute("uv", new Fe(l, 2)),
      E.setAttribute("color", new Fe(h, 3)),
      E.setIndex(f),
      E.computeVertexNormals());
    let g = new X({ map: Cp("#6b3f1f", "rgba(30,15,5,.6)"), vertexColors: !0, roughness: 0.75, side: Ke });
    e.add(new R(E, g));
    {
      let U = o(0) * 1,
        W = r(0) + 1.1,
        Q = a(0) + 0.6,
        Z = new mn();
      (Z.moveTo(-U, W),
        Z.lineTo(U, W),
        Z.quadraticCurveTo(U * 0.95, Q + 0.4, 0, Q),
        Z.quadraticCurveTo(-U * 0.95, Q + 0.4, -U, W));
      let fe = new R(new Is(Z), new X({ map: Cp("#5a3218", "rgba(20,10,0,.6)"), roughness: 0.8, side: Ke }));
      ((fe.rotation.y = -Math.PI / 2), (fe.position.x = -t / 2 + 0.02), e.add(fe));
      let _e = new X({ color: 16771496, emissive: 16762976, emissiveIntensity: 0.4, roughness: 0.3 });
      for (let ge of [-1.2, 0, 1.2]) {
        let Pe = new R(new Te(0.7, 0.6), _e);
        ((Pe.rotation.y = -Math.PI / 2), Pe.position.set(-t / 2 - 0.01, W - 0.8, ge), e.add(Pe));
      }
    }
    let y = new X({ map: Cp("#c4925a", "rgba(90,50,20,.55)", 512, 256, 24), roughness: 0.8 });
    for (let O = 0; O < n; O++) {
      let U = O / n,
        W = (O + 1) / n,
        Q = -t / 2 + U * t,
        Z = -t / 2 + W * t,
        fe = o(U) * 0.98,
        _e = o(W) * 0.98;
      if (fe < 0.05 && _e < 0.05) continue;
      let ge = new qe(),
        Pe = r(U) - 0.25,
        de = r(W) - 0.25;
      (ge.setAttribute("position", new Fe([Q, Pe, -fe, Z, de, -_e, Z, de, _e, Q, Pe, fe], 3)),
        ge.setAttribute("uv", new Fe([U * 4, 0, W * 4, 0, W * 4, 1, U * 4, 1], 2)),
        ge.setIndex([0, 2, 1, 0, 3, 2]),
        ge.computeVertexNormals(),
        e.add(new R(ge, y)));
    }
    let x = new X({ color: 4860436, roughness: 0.7 }),
      b = (O) =>
        Array.from({ length: n + 1 }, (U, W) => {
          let Q = W / n;
          return new H(-t / 2 + Q * t, r(Q) + 0.55, O * o(Q) * 0.97);
        });
    for (let O of [-1, 1]) {
      let U = b(O),
        W = (fe) => !!i && i.side === O && Math.abs(fe - i.x) < i.w / 2,
        Q = [],
        Z = [];
      for (let fe of U) W(fe.x) ? (Z.length > 1 && Q.push(Z), (Z = [])) : Z.push(fe);
      Z.length > 1 && Q.push(Z);
      for (let fe of Q) e.add(new R(new Yi(new Xi(fe), Math.max(4, fe.length * 2), 0.06, 6), x));
      for (let fe = 2; fe < n - 2; fe += 3) {
        let _e = U[fe];
        if (W(_e.x)) continue;
        let ge = new R(new re(0.04, 0.04, 0.6, 5), x);
        (ge.position.set(_e.x, _e.y - 0.3, _e.z), e.add(ge));
      }
      if (i && i.side === O)
        for (let fe of [-i.w / 2, i.w / 2]) {
          let _e = (i.x + fe + t / 2) / t,
            ge = new R(new re(0.08, 0.08, 1, 8), x);
          (ge.position.set(i.x + fe, r(_e) + 0.3, O * o(_e) * 0.97), e.add(ge));
        }
    }
    if (i) {
      let O = (i.x + t / 2) / t,
        U = o(O),
        W = new X({ color: 11039807, roughness: 0.8 });
      for (let Q = 0; Q < 2; Q++) {
        let Z = new R(new ee(i.w - 0.1, 0.12, 0.35), W);
        (Z.position.set(i.x, r(O) - 0.08 - Q * 0.12, i.side * (U * 0.93 - 0.2 - Q * 0.32)), e.add(Z));
      }
    }
    {
      let O = new J();
      O.position.set(-t / 2 + 2.4, r(0.13) - 0.25, 0);
      let U = new X({ map: Cp("#f1e3c6", "rgba(120,90,50,.35)"), roughness: 0.85 }),
        W = new R(new ee(3.2, 1.7, 3.6), U);
      ((W.position.y = 0.85), O.add(W));
      let Q = new R(new ee(3.5, 0.18, 3.9), x);
      ((Q.position.y = 1.78), O.add(Q));
      let Z = new X({ color: 10410224, emissive: 16767104, emissiveIntensity: 0.15, roughness: 0.2 });
      for (let ge of [-1.81, 1.81])
        for (let Pe of [-0.8, 0.6]) {
          let de = new R(new gt(0.26, 16), Z);
          (de.position.set(Pe, 1, ge), (de.rotation.y = ge < 0 ? Math.PI : 0), O.add(de));
        }
      let fe = new R(new Te(0.8, 1.3), new X({ color: 7028511 }));
      (fe.position.set(1.61, 0.65, 0), (fe.rotation.y = Math.PI / 2), O.add(fe));
      let _e = new R(new vt(0.42, 0.04, 6, 18), x);
      (_e.position.set(0.2, 2.5, 0), (_e.rotation.y = Math.PI / 2), O.add(_e));
      for (let ge = 0; ge < 8; ge++) {
        let Pe = new R(new re(0.02, 0.02, 1, 4), x);
        (Pe.position.set(0.2, 2.5, 0), (Pe.rotation.x = (ge / 8) * Math.PI), O.add(Pe));
      }
      e.add(O);
    }
    let w = new X({ color: 5913118, roughness: 0.7 }),
      v = new X({ color: 16512228, roughness: 0.95, side: Ke }),
      _ = new H(),
      S = [],
      M = [],
      T = (O, U, W, Q = !1) => {
        let Z = Q ? new qe() : new Te(O, U, 10, 8);
        if (Q) {
          let ge = [],
            Pe = [];
          for (let he = 0; he <= 10; he++)
            for (let le = 0; le <= he; le++) {
              let ve = 1 - he / 10,
                He = he ? le / he : 0;
              ge.push((He - 0.5) * O * (he / 10), ve * U - U / 2, 0);
            }
          let Me = 0,
            N = [];
          for (let he = 0; he <= 10; he++) (N.push(Me), (Me += he + 1));
          for (let he = 0; he < 10; he++)
            for (let le = 0; le <= he; le++) {
              let ve = N[he] + le,
                He = N[he + 1] + le;
              (Pe.push(ve, He, He + 1), le < he && Pe.push(ve, He + 1, ve + 1));
            }
          (Z.setAttribute("position", new Fe(ge, 3)), Z.setIndex(Pe));
        }
        let fe = Z.getAttribute("position");
        for (let ge = 0; ge < fe.count; ge++) {
          let Pe = fe.getX(ge) / O + 0.5,
            de = fe.getY(ge) / U + 0.5;
          fe.setZ(ge, Math.sin(Pe * Math.PI) * Math.sin(Math.min(1, de * 1.1) * Math.PI * 0.9 + 0.15) * W);
        }
        Z.computeVertexNormals();
        let _e = new R(Z, v);
        return (
          (_e.userData.noMerge = !0),
          M.push({ m: _e, base: Float32Array.from(fe.array), ph: Math.random() * 6 }),
          _e
        );
      },
      A = [
        [-t / 2 + 5.2, 12],
        [0.6, 14.5],
        [t / 2 - 4.6, 11],
      ];
    for (let [O, U] of A) {
      let W = (O + t / 2) / t,
        Q = r(W) - 0.25,
        Z = new R(new re(0.13, 0.22, U, 10), w);
      (Z.position.set(O, Q + U / 2, 0), e.add(Z));
      let fe = new R(new re(0.55, 0.45, 0.35, 12, 1, !0), w);
      (fe.position.set(O, Q + U * 0.78, 0), e.add(fe));
      let _e = [
        [0.32, 4.2, 3],
        [0.58, 3.5, 2.5],
        [0.86, 2.6, 1.8],
      ];
      for (let [de, Me, N] of _e) {
        let he = Q + U * de,
          le = new R(new re(0.07, 0.07, Me + 0.8, 6), w);
        ((le.rotation.x = Math.PI / 2), le.position.set(O + 0.25, he + N / 2, 0), e.add(le));
        let ve = T(Me, N, 0.55);
        ((ve.rotation.y = Math.PI / 2),
          ve.position.set(O + 0.3, he, 0),
          e.add(ve),
          S.push(
            O + 0.25,
            he + N / 2,
            -(Me / 2 + 0.3),
            O - 1.2,
            r(Math.max(0, W - 0.07)),
            -o(Math.max(0, W - 0.07)) * 0.95,
          ),
          S.push(
            O + 0.25,
            he + N / 2,
            Me / 2 + 0.3,
            O - 1.2,
            r(Math.max(0, W - 0.07)),
            o(Math.max(0, W - 0.07)) * 0.95,
          ));
      }
      _.set(O, Q + U, 0);
      let ge = new Te(1.4, 0.55, 8, 1);
      ge.translate(0.7, 0, 0);
      let Pe = new R(ge, new X({ color: O > 0 ? 16740241 : 16765503, side: Ke, roughness: 0.9 }));
      (Pe.position.set(O, Q + U + 0.3, 0),
        e.add(Pe),
        (Pe.userData.noMerge = !0),
        M.push({ m: Pe, base: Float32Array.from(ge.getAttribute("position").array), ph: -1 }));
      for (let de of [-1, 1])
        for (let Me of [-1.6, 0, 1.4]) {
          let N = Math.min(1, Math.max(0, W + Me / t));
          S.push(O, Q + U * 0.76, 0, O + Me, r(N) + 0.5, de * o(N) * 0.96);
        }
    }
    let F = new H(t / 2 + 4.2, r(1) + 1.6, 0),
      C = new R(new re(0.08, 0.13, 5.4, 8), w);
    (C.position.set(t / 2 + 1.5, r(1) + 0.6, 0), (C.rotation.z = -Math.PI / 2 + 0.38), e.add(C));
    let P = T(3.6, 6.2, 0.45, !0);
    ((P.rotation.y = Math.PI / 2),
      (P.rotation.x = 0),
      P.position.set(t / 2 + 0.6, r(1) + 4.6, 0),
      (P.rotation.z = -0.42),
      e.add(P),
      S.push(A[2][0], r(0.75) + A[2][1] * 0.95, 0, F.x, F.y, 0),
      S.push(A[1][0], r(0.5) + A[1][1], 0, A[2][0], r(0.75) + A[2][1], 0),
      S.push(A[0][0], r(0.3) + A[0][1], 0, A[1][0], r(0.5) + A[1][1] * 0.95, 0));
    let I = new qe();
    (I.setAttribute("position", new Fe(S, 3)), e.add(new Li(I, new Zn({ color: 3811866 }))));
    let k = new R(new we(0.22, 10, 8), new be({ color: 16769162 }));
    (k.position.set(-t / 2 - 0.2, r(0) + 1.6, 0), e.add(k));
    let D = new R(new we(0.45, 12, 10), new X({ color: 14252334, roughness: 0.8 }));
    (D.position.set(t / 2 + 0.3, r(1) + 0.2, 0),
      e.add(D),
      e.traverse((O) => {
        O.isMesh && ((O.castShadow = !0), (O.receiveShadow = !0));
      }),
      e.scale.setScalar(0.9));
    let L = (O, U) => {
        let W = (O + t / 2) / t;
        if (W < 0.03 || W > 0.93) return null;
        let Q = o(W) * 0.86;
        return Math.abs(U) > Q ? null : r(W) - 0.25;
      },
      q = { baseY: -0.55, amp: 1 },
      $ = new Float32Array(0),
      te = (O) => {
        ((e.rotation.z = Math.sin(O * 0.7) * 0.025 * q.amp),
          (e.rotation.x = Math.sin(O * 0.55 + 1) * 0.02 * q.amp),
          (e.position.y = q.baseY + Math.sin(O * 0.9) * 0.12 * q.amp));
        for (let U of M) {
          let W = U.m.geometry.getAttribute("position"),
            Q = W.array;
          if (U.ph < 0)
            for (let Z = 0; Z < W.count; Z++) {
              let fe = U.base[Z * 3];
              Q[Z * 3 + 2] = Math.sin(fe * 3 - O * 6) * 0.12 * fe;
            }
          else
            for (let Z = 0; Z < W.count; Z++) Q[Z * 3 + 2] = U.base[Z * 3 + 2] * (1 + Math.sin(O * 1.3 + U.ph) * 0.12);
          W.needsUpdate = !0;
        }
      },
      Y = [{ x: -t / 2 + 2.4, z: 0, hw: 1.8, hd: 2 }, ...A.map(([O]) => ({ x: O, z: 0, hw: 0.28, hd: 0.28 }))];
    return { ship: e, update: te, deckLocal: L, moor: q, halfW: o, deckY: r, L: t, obstacles: Y };
  }
  var Bc = (i, e, t) => {
      let n = Math.max(0, Math.min(1, (t - i) / (e - i)));
      return n * n * (3 - 2 * n);
    },
    Fh = null;
  function E3(i) {
    if (Fh) return Fh;
    Fh = i.createBuffer(1, i.sampleRate * 3, i.sampleRate);
    let e = Fh.getChannelData(0),
      t = 0;
    for (let n = 0; n < e.length; n++) {
      let s = Math.random() * 2 - 1;
      ((t = (t + 0.02 * s) / 1.02), (e[n] = s * 0.5 + t * 3));
    }
    return Fh;
  }
  function kp(i, e = 1) {
    if (!i) return;
    let t = i.currentTime + 0.01,
      n = e > 0.6,
      s = Math.min(1.2, e),
      o = i.createGain();
    o.gain.value = 0.9;
    let r = i.createDynamicsCompressor();
    ((r.threshold.value = -14), (r.ratio.value = 3), o.connect(r).connect(i.destination));
    let a = (h, f, d, u, p) => {
        (h.gain.setValueAtTime(1e-4, f),
          h.gain.exponentialRampToValueAtTime(Math.max(2e-4, d), f + u),
          h.gain.exponentialRampToValueAtTime(1e-4, f + u + p));
      },
      c = (h = 1) => {
        let f = i.createBufferSource();
        return ((f.buffer = E3(i)), (f.playbackRate.value = h), f);
      };
    {
      let h = c(0.6 + Math.random() * 0.2),
        f = i.createBiquadFilter();
      ((f.type = "lowpass"),
        f.frequency.setValueAtTime(n ? 700 : 1400, t),
        f.frequency.exponentialRampToValueAtTime(n ? 140 : 300, t + (n ? 0.25 : 0.1)),
        (f.Q.value = 1.4));
      let d = i.createGain();
      (a(d, t, (n ? 0.95 : 0.3) * s, 0.006, n ? 0.32 : 0.12),
        h.connect(f).connect(d).connect(o),
        h.start(t, Math.random() * 2),
        h.stop(t + 0.6));
    }
    {
      let h = c(1),
        f = i.createBiquadFilter();
      ((f.type = "bandpass"),
        (f.Q.value = 0.6),
        f.frequency.setValueAtTime(n ? 2600 : 3600, t + 0.01),
        f.frequency.exponentialRampToValueAtTime(n ? 700 : 1300, t + (n ? 0.55 : 0.2)));
      let d = i.createBiquadFilter();
      ((d.type = "highshelf"), (d.frequency.value = 5e3), (d.gain.value = -6));
      let u = i.createGain();
      (a(u, t + 0.01, (n ? 0.55 : 0.16) * s, 0.02, n ? 0.6 : 0.18),
        h.connect(f).connect(d).connect(u).connect(o),
        h.start(t, Math.random() * 2),
        h.stop(t + 1));
    }
    if (n) {
      let h = c(0.8),
        f = i.createBiquadFilter();
      ((f.type = "bandpass"), (f.Q.value = 1.1), (f.frequency.value = 900));
      let d = i.createOscillator();
      d.frequency.value = 9 + Math.random() * 5;
      let u = i.createGain();
      ((u.gain.value = 400), d.connect(u).connect(f.frequency));
      let p = i.createGain();
      (a(p, t + 0.08, 0.2 * s, 0.08, 0.9),
        h.connect(f).connect(p).connect(o),
        h.start(t, Math.random() * 2),
        h.stop(t + 1.4),
        d.start(t),
        d.stop(t + 1.4));
    }
    let l = n ? 10 : 2;
    for (let h = 0; h < l; h++) {
      let f = t + (n ? 0.25 : 0.08) + Math.random() * (n ? 0.7 : 0.2),
        d = c(1.2 + Math.random()),
        u = i.createBiquadFilter();
      ((u.type = "bandpass"), (u.Q.value = 2.5), (u.frequency.value = 1800 + Math.random() * 3e3));
      let p = i.createGain();
      (a(p, f, (0.02 + Math.random() * 0.04) * s, 0.003, 0.04 + Math.random() * 0.05),
        d.connect(u).connect(p).connect(o),
        d.start(f, Math.random() * 2),
        d.stop(f + 0.15));
    }
  }
  function rH(i, e, t, n) {
    let s = i.currentTime + e,
      o = i.createBufferSource();
    ((o.buffer = E3(i)), (o.playbackRate.value = 0.5));
    let r = i.createBiquadFilter();
    ((r.type = "lowpass"),
      r.frequency.setValueAtTime(n ? 260 : 900, s),
      r.frequency.exponentialRampToValueAtTime(90, s + 3));
    let a = i.createGain();
    (a.gain.setValueAtTime(1e-4, s),
      a.gain.exponentialRampToValueAtTime(0.9 * t * (n ? 0.5 : 1), s + 0.06),
      a.gain.exponentialRampToValueAtTime(0.35 * t, s + 0.6),
      a.gain.linearRampToValueAtTime(0.45 * t * (n ? 0.5 : 1), s + 1.1),
      a.gain.exponentialRampToValueAtTime(1e-4, s + 4.2),
      o.connect(r).connect(a).connect(i.destination),
      o.start(s),
      o.stop(s + 4.3));
  }
  function AM(i) {
    let e = { rain: !1, t0: 0.42, t1: 0.58, light: 0 };
    function t(g, y = Math.random()) {
      ((e.rain = g),
        (e.t0 = 0.3 + y * 0.2),
        (e.t1 = e.t0 + 0.12 + ((y * 7.31) % 1) * 0.08),
        (e.light = g ? 0 : ((y * 3.7) % 1) * 0.25));
    }
    function n(g) {
      if (!e.rain) return { o: e.light, r: 0, rb: 0, flash: 0 };
      let { t0: y, t1: x } = e,
        b = Bc(y - 0.07, y + 0.005, g) * (1 - Bc(x - 0.005, x + 0.035, g)),
        w = Bc(y - 0.004, y + 0.02, g) * (1 - Bc(x - 0.025, x, g)),
        _ = (g > 0.27 && g < 0.78 ? 1 : 0) * Bc(x, x + 0.004, g) * (1 - Bc(x + 0.02, x + 0.0417, g));   // v280: รุ้งหลังฝน 1 ชม.เกม (ขึ้น ~6 นาที ค้าง แล้วค่อยๆ จางหายช่วงครึ่งชม.หลัง)
      const pk = e.peak ?? 1;   // v272: ฝนธรรมดา (peak .5) ครึ้มไม่สุด ไม่มีฟ้าผ่า · พายุฝนฟ้าคะนอง peak 1
      return { o: Math.max(b * pk, e.light * (1 - b)), r: w * (pk > .6 ? 1 : .7), rb: _, flash: 0 };
    }
    let s = new Qt({
        transparent: !0,
        depthWrite: !1,
        fog: !1,
        blending: $i,
        side: Ke,
        uniforms: { uA: { value: 0 } },
        vertexShader:
          "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: `uniform float uA; varying vec2 vUv;
      vec3 hue(float h){ return clamp(abs(mod(h*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0, 0.0, 1.0); }
      void main(){
        float r = vUv.y;                      // 0 = ขอบใน, 1 = ขอบนอก
        vec3 c = hue(0.78 - r * 0.78);        // ม่วง→แดง จากในออกนอก
        float band = smoothstep(0.0, 0.18, r) * smoothstep(1.0, 0.82, r);
        float ends = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);   // ปลายรุ้งจางลงใกล้พื้น
        gl_FragColor = vec4(c * band * ends * uA * 0.7, 1.0); }`,
      }),
      o = new rr(150, 168, 96, 1, 0, Math.PI);
    {
      let g = o.attributes.position,
        y = o.attributes.uv;
      for (let x = 0; x < g.count; x++) {
        let b = g.getX(x),
          w = g.getY(x);
        y.setXY(x, Math.atan2(w, b) / Math.PI, (Math.hypot(b, w) - 150) / 18);
      }
    }
    let r = new R(o, s);
    ((r.frustumCulled = !1), (r.renderOrder = -1), (r.visible = !1), i.add(r));
    let a = null,
      c = null;
    function l(g) {
      if (a) return;
      let y = g.createBufferSource();
      ((y.buffer = E3(g)), (y.loop = !0));
      let x = g.createBiquadFilter();
      ((x.type = "highpass"),
        (x.frequency.value = 700),
        (c = g.createBiquadFilter()),
        (c.type = "lowpass"),
        (c.frequency.value = 6e3),
        (a = g.createGain()),
        (a.gain.value = 0),
        y.connect(x).connect(c).connect(a).connect(g.destination),
        y.start());
    }
    const rainTick = ccsMakeCoastalRain(i);
    // One world-space ribbon, depth tested against headlands. Reuse it between strikes.
    const boltMat=new Qt({
      uniforms:{strike:coastalStrike,seed:{value:0}},transparent:true,
      depthWrite:false,blending:$i,side:Ke,fog:false,
      vertexShader:`varying vec2 q;
        void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 q; uniform vec3 strike; uniform float seed;
        float jag(float x){
          vec2 h=fract(sin((floor(x)+vec2(0.,1.)+seed)*37.1)*4375.1);
          return mix(h.x,h.y,fract(x))-.5;
        }
        float arc(float y){return .24*jag(6.*y)+.093*jag(21.*y)+.041*jag(64.*y)+.016*jag(128.*y);}
        void main(){
          float y=q.y,x=q.x-.5;
          float trunk=abs(x-arc(y)*smoothstep(0.,.18,y));
          float aa=max(.002,fwidth(x));
          float light=1.-smoothstep(.003,.004+aa,trunk);
          light+=.46*exp(-trunk*55.)+.12*exp(-trunk*10.);
          for(int j=0;j<3;j++){
            float h=.82-.19*float(j),t=(h-y)*3.6;
            float branch=arc(h)+t*(j==1?-.31:.29)+.5*(arc(y+.3)-arc(h+.3));
            light+=.67*(1.-smoothstep(.001,.002+aa,abs(x-branch)))*step(0.,t)*(1.-smoothstep(.1,1.,t));
          }
          gl_FragColor=vec4(vec3(.73,.86,1.)*light*strike.z*(1.-smoothstep(.84,1.,y)),1.);
        }`
    });
    const bolt=new R(new Te(40,82),boltMat);
    bolt.visible=false;
    bolt.renderOrder=4;
    i.add(bolt);
    const lowFlash=window.matchMedia("(prefers-reduced-motion: reduce)");
    let h = document.getElementById("flash"),
      d = 3,
      u = 0,
      p = [],
      rbAt = null,
      m = { o: 0, r: 0, rb: 0, flash: 0 };
    function E(g, y, x, b, w, v) {
      let _ = n(y),
        S = Math.min(1, g * 0.8);
      if (
        ((m.o += (_.o - m.o) * S),
        (m.r += (_.r - m.r) * S),
        (m.rb += (_.rb - m.rb) * S),
        document.body.classList.toggle("raining", m.r > 0.25),
        rainTick(g, x, m.r, w, y),
        m.o > .6 && m.r > .3 && ((d -= g), d < 0))
      ) {
        d = 5 + Math.random() * 9;
        const bx=x.position.x+(Math.random()-.5)*146;
        const bz=Math.max(Rt+95,x.position.z+72)+Math.random()*60;
        bolt.position.set(bx,Ph+41,bz);
        bolt.lookAt(x.position.x,Ph+41,x.position.z);
        boltMat.uniforms.seed.value=Math.random()*100;
        coastalStrike.value.set(bx,bz,0);
        let M = 0.6 + Math.random() * 0.4;
        ((p = [0, 0.09 + Math.random() * 0.05, 0.25 + Math.random() * 0.1].slice(0, 2 + (Math.random() < 0.5 ? 1 : 0))),
          v && rH(v, Math.hypot(bx-x.position.x,bz-x.position.z)/343, M * Math.min(1, m.o), w));
      }
      if(m.o<.5 || m.r<.2){p.length=0;u=0;}
      if(lowFlash.matches && p.length>1)p.length=1;
      if (p.length) {
        for (let M = 0; M < p.length; M++) p[M] -= g;
        p[0] <= 0 && ((u = lowFlash.matches ? .22 : w ? .35 : 1), p.shift());
      }
      u*=Math.exp(-Math.min(g,.05)*13);
      if(u<.012)u=0;
      m.flash=u;
      bolt.visible=u>0 && !w;
      coastalStrike.value.z=bolt.visible?u:0;
      if(h)h.style.opacity=String(u*(w?.07:.17));
      if (v) {
        l(v);
        let M = w ? m.r * 0.035 : m.r * 0.11;
        (a.gain.setTargetAtTime(M, v.currentTime, 0.5),
          c.frequency.setTargetAtTime(w ? 1400 : 6e3, v.currentTime, 0.3));
      }
      m.rb < 0.004 && (rbAt = null);
      if (((r.visible = m.rb > 0.01 && !w), r.visible)) {
        let M = -b.x,
          T = -b.z,
          A = Math.hypot(M, T) || 1;
        // v280: รุ้งอยู่กับที่ในโลก (ตั้งจุดครั้งเดียวตอนเริ่มเกิด ฝั่งตรงข้ามดวงอาทิตย์ของเมือง) ไม่วิ่งตามกล้อง · หันหน้าหากล้องเฉพาะแนวนอน
        rbAt || (rbAt = { x: (M / A) * 260, z: (T / A) * 260 });
        r.position.set(rbAt.x, -38, rbAt.z);
        r.lookAt(x.position.x, -38, x.position.z);
        s.uniforms.uA.value = m.rb;
      }
      return m;
    }
    return { schedule: t, levels: n, update: E, cur: m, plan: e, rbMesh: r };
  }
  var Us = [
      { name: "ฤดูร้อน", icon: "☀️", rain: 0.05 },
      { name: "ฤดูฝน", icon: "🌧", rain: 0.6 },
      { name: "ฤดูหนาว", icon: "❄️", rain: 0.05 },
    ],
    PM = 5,
    IM = [
      {
        id: "melon",
        name: "แตงโม",
        icon: "🍉",
        season: 0,
        days: 4,
        seed: 30,
        sell: 90,
        color: 4103738,
        shape: "big",
      },
      {
        id: "corn",
        name: "ข้าวโพด",
        icon: "🌽",
        season: 0,
        days: 3,
        seed: 20,
        sell: 55,
        color: 16765503,
        shape: "corn",
      },
      {
        id: "tomato",
        name: "มะเขือเทศ",
        icon: "🍅",
        season: 0,
        days: 2,
        seed: 15,
        sell: 35,
        color: 14829119,
        shape: "berry",
      },
      {
        id: "morning",
        name: "ผักบุ้ง",
        icon: "🥬",
        season: 1,
        days: 2,
        seed: 10,
        sell: 28,
        color: 5221946,
        shape: "leafy",
      },
      {
        id: "pumpkin",
        name: "ฟักทอง",
        icon: "🎃",
        season: 1,
        days: 4,
        seed: 30,
        sell: 95,
        color: 15895592,
        shape: "big",
      },
      {
        id: "straw",
        name: "สตรอว์เบอร์รี",
        icon: "🍓",
        season: 2,
        days: 3,
        seed: 25,
        sell: 70,
        color: 16727386,
        shape: "berry",
      },
      {
        id: "cabbage",
        name: "กะหล่ำ",
        icon: "🥬",
        season: 2,
        days: 3,
        seed: 20,
        sell: 60,
        color: 10215773,
        shape: "ball",
      },
    ],
    es = [
      {
        name: "พี่มิ้นท์",
        face: "👩‍💼",
        like: "fish:tilapia",
        lines: [
          "ทำงานแคชเชียร์เหนื่อยแต่เห็นน้องแล้วหายเหนื่อย 💕",
          "วันนี้ร้านลูกค้าเยอะมาก",
          "ข้าวต้มขนฟูกว่าเมื่อวานอีกนะ",
          "ถ้าได้ปลานิลมาฝากจะดีใจมาก 🐟",
        ],
      },
      {
        name: "ลุงเสก",
        face: "🎩",
        like: "bug:beetle",
        lines: [
          "ดูนี่! ลุงเสกเหรียญหายได้นะ… อ้าว หายจริง",
          "หมวกม่วงใบนี้ใส่มา 30 ปีแล้ว",
          "เคยเห็นด้วงกว่างตัวใหญ่ในป่าไหม",
          "มายากลที่ดีที่สุดคือรอยยิ้มของน้องหมา",
        ],
      },
      {
        name: "เจ๊ดาว",
        face: "💃",
        like: "bug:butterfly",
        lines: [
          "คืนนี้มีโชว์ที่ลานน้ำพุ มาดูนะจ๊ะ ✨",
          "ชุดนี้เย็บเองทั้งตัวเลย",
          "ผีเสื้อสวย ๆ เอามาให้เจ๊ได้ไหม",
          "เต้นกับเจ๊หน่อยไหมข้าวต้ม",
        ],
      },
      {
        name: "พี่ต้น",
        face: "😎",
        like: "fish:catfish",
        lines: [
          "ร้อนจัด! ไปลงทะเลกันป่ะ 🏖",
          "พี่ชอบเตะบอลชายหาดที่สุด",
          "ไก่ย่างป้าแจ๋วอร่อยสุดในเมือง",
          "ปลาดุกย่างนี่ของโปรดเลย",
        ],
      },
      {
        name: "ยามบุญชัย",
        face: "👮",
        like: "egg",
        lines: [
          "ข้ามถนนระวังรถด้วยนะ 🚗",
          "ลุงเฝ้าเมืองนี้มาสิบปีแล้ว",
          "ตอนกลางคืนอย่าเดินไกลบ้าน",
          "มีไข่ไก่สด ๆ ไหม ลุงชอบไข่ต้ม 🥚",
        ],
      },
      {
        name: "น้องแพร",
        face: "👧",
        like: "bug:ladybug",
        lines: [
          "ลูก ๆ ของข้าวต้มน่ารักมาก!",
          "แพรอยากเลี้ยงเชาเชาบ้างจัง",
          "เต่าทองจุดดำ ๆ น่ารักเนอะ 🐞",
          "ไปสนามฝึกด้วยกันไหม",
        ],
      },
      {
        name: "ลุงหมึก",
        face: "👴",
        like: "fish:carp",
        lines: [
          "สมัยลุงหนุ่ม ๆ เมืองนี้ยังเป็นทุ่งนาอยู่เลย",
          "ตกปลาที่บ่อนี่ได้ปลาตะเพียนตัวโต",
          "ฝนตกแบบนี้ปวดเข่าจริง",
          "ชามน้ำมีทุกมุมเมืองนะ อย่าให้น้องกระหาย",
        ],
      },
      {
        name: "ป้าอู้ด",
        face: "👵",
        like: "egg",
        lines: [
          "ไก่ย่างป้าหอมไปทั้งเมือง 🍗",
          "อย่าลืมกินข้าวกินน้ำนะลูก",
          "ป้าทำไก่ย่างมา 20 ปีแล้ว",
          "เอาไข่มาแลกไก่ย่างได้นะ ล้อเล่น!",
        ],
      },
    ],
    Gt = { x: -24, z: 20, cols: 6, rows: 4, size: 1.7 },
    Ut = new H(-96, 0, 57),
    Oc = new H(Ut.x + 3.6, 0, Ut.z - 1.3),
    QP = new H(11.5, 0, -3.6),
    Bh = "ccs-farm-v1";
  function FM() {
    return {
      day: 1,
      season: 0,
      year: 1,
      money: 100,
      stamina: 100,
      inv: {},
      tiles: Array.from({ length: Gt.cols * Gt.rows }, (i, e) => ({
        state: e < 6 ? "soil" : "grass",
        crop: null,
        growth: 0,
        watered: !1,
        dead: !1,
      })),
      hearts: es.map(() => 0),
      talked: es.map(() => 0),
      gifted: es.map(() => 0),
      ship: {},
      found: [],
      score: 0,
      bones: 0,
      rainToday: !1,
      chickens: 0,
      fed: 0,
      eggs: 0,
      tools: { can: !1, hoe: !1, rod: !1 },
      request: null,
      music: !0,
      tutorial: 0,
    };
  }
  var zM = 3,
    M3 = Bh + "-bak",
    cH = [
      [
        2,
        (i) => {
          let e = {
            "dw:vest_det": "dw:folk_pirate",
            "dw:vest_cool": "dw:folk_bee",
            "dw:vest_lucky": "dw:folk_jester",
            "dw:boots_paw": "dw:kick_santa",
            "dw:boots_dig": "dw:folk_dino",
            "dw:boots_run": "dw:kick_viking",
          };
          Array.isArray(i.hats) && (i.hats = [...new Set(i.hats.map((t) => e[t] ?? t))]);
        },
      ],
      [
        3,
        (i) => {
          let e = i.inv ?? {};
          for (let t of Object.keys(e)) (!Number.isFinite(e[t]) || e[t] < 0) && (e[t] = 0);
          i.inv = e;
        },
      ],
    ];
  function lH(i) {
    let e = (n, s, o = 0, r = 1 / 0) => (typeof n == "number" && Number.isFinite(n) ? Math.max(o, Math.min(r, n)) : s);
    ((i.money = Math.floor(e(i.money, 0))),
      (i.day = e(i.day, 1, 1)),
      (i.season = e(i.season, 0, 0, 3)),
      (i.score = e(i.score, 0)),
      (i.bones = e(i.bones, 0)));
    for (let n of ["hearts", "talked", "gifted"]) {
      let s = Array.isArray(i[n]) ? i[n] : [];
      i[n] = es.map((o, r) => e(s[r], 0, 0, 10));
    }
    (!i.inv || typeof i.inv != "object") && (i.inv = {});
    for (let n of Object.keys(i.inv)) !n.startsWith("food:") && ti(n).icon === "❔" && delete i.inv[n];
    if (Array.isArray(i.tiles)) for (let n of i.tiles) n && n.crop && !so(n.crop) && ((n.crop = null), (n.growth = 0));
    let t = i;
    for (let n of ["energy", "hunger", "thirst"]) n in t && (t[n] = e(t[n], 100, 0, 100));
    return i;
  }
  function y3(i) {
    try {
      let e = JSON.parse(i || "null");
      if (!e || !e.tiles) return null;
      let t = FM(),
        n = typeof e.saveVer == "number" ? e.saveVer : 1;
      for (let [o, r] of cH) n < o && r(e);
      let s = { ...t, ...e, tools: { ...t.tools, ...(e.tools || {}) } };
      for (let o of Object.keys(s.inv)) o.startsWith("seed:") && delete s.inv[o];
      return ((s.saveVer = zM), lH(s));
    } catch {
      return null;
    }
  }
  var b3 = "fresh";
  function LM() {
    let i = null,
      e = null;
    try {
      ((i = localStorage.getItem(Bh)), (e = localStorage.getItem(M3)));
    } catch {}
    let t = y3(i);
    if (t) return ((b3 = "main"), t);
    let n = y3(e);
    return n ? ((b3 = "backup"), n) : ((b3 = "fresh"), FM());
  }
  var CM = 0;
  function _t(i) {
    try {
      i.saveVer = zM;
      if(i===z && typeof j!=="undefined" && j.started) i.clock=j.time;
      let e = JSON.stringify(i);
      if (!e || e.length < 20) return;
      let t = Date.now();
      if (t - CM > 6e4) {
        let n = localStorage.getItem(Bh);
        (n && y3(n) && localStorage.setItem(M3, n), (CM = t));
      }
      localStorage.setItem(Bh, e);
    } catch {}
  }
  function DM() {
    try {
      (localStorage.removeItem(Bh), localStorage.removeItem(M3));
    } catch {}
  }
  var so = (i) => IM.find((e) => e.id === i),
    Nc = (i) =>
      new H(
        Gt.x + ((i % Gt.cols) - (Gt.cols - 1) / 2) * Gt.size,
        0,
        Gt.z + (Math.floor(i / Gt.cols) - (Gt.rows - 1) / 2) * Gt.size,
      ),
    Oi = (i) => new bt({ color: i }),
    na = {
      grass: new bt({ color: 8240466 }),
      soil: Oi(11039818),
      wet: Oi(7227948),
      mound: Oi(9067059),
      leaf: Oi(6075454),
      dead: Oi(10123850),
      stem: Oi(4885040),
    },
    Pp = class {
      constructor(e, t = !1) {
        this.group = new J();
        this.tiles = [];
        if (t) {
          (this.buildBin(), e.add(this.group));
          return;
        }
        let n = Gt.cols * Gt.size + 1.2,
          s = Gt.rows * Gt.size + 1.2,
          o = new re(0.08, 0.08, 0.9, 6),
          r = new ee(1, 0.1, 0.06),
          a = Oi(13208139),
          c = (w, v, _, S) => {
            let M = Math.ceil(Math.hypot(_ - w, S - v) / 1.2);
            for (let T = 0; T <= M; T++) {
              let A = new R(o, a);
              if ((A.position.set(w + ((_ - w) * T) / M, 0.45, v + ((S - v) * T) / M), this.group.add(A), T < M))
                for (let F of [0.35, 0.7]) {
                  let C = new R(r, a);
                  ((C.scale.x = Math.hypot(_ - w, S - v) / M),
                    C.position.set(w + ((_ - w) * (T + 0.5)) / M, F, v + ((S - v) * (T + 0.5)) / M),
                    (C.rotation.y = -Math.atan2(S - v, _ - w)),
                    this.group.add(C));
                }
            }
          },
          l = Gt.x - n / 2,
          h = Gt.x + n / 2,
          f = Gt.z - s / 2,
          d = Gt.z + s / 2;
        (c(l, f, -21, f), c(-17.5, f, h, f), c(l, d, h, d), c(l, f, l, d), c(h, f, h, d));
        for (let w = 0; w < Gt.cols * Gt.rows; w++) {
          let v = Nc(w),
            _ = new R(new ee(Gt.size * 0.92, 0.08, Gt.size * 0.92), na.grass);
          _.position.set(v.x, 0.04, v.z);
          let S = new J();
          (S.position.set(v.x, 0.08, v.z), this.group.add(_, S), this.tiles.push({ base: _, plant: S }));
        }
        let u = new J(),
          p = new R(new ee(5, 3, 4), Oi(16773577));
        p.position.y = 1.5;
        let m = new R(new yt(4.1, 2.2, 4), Oi(12735807));
        ((m.position.y = 4.1), (m.rotation.y = Math.PI / 4));
        let E = new R(new ee(1.1, 1.9, 0.1), Oi(9067051));
        E.position.set(0, 0.95, -2.02);
        let g = new R(new ee(0.9, 0.8, 0.1), Oi(12577271));
        g.position.set(-1.6, 1.8, -2.02);
        let y = g.clone();
        y.position.x = 1.6;
        let x = new R(new ee(0.6, 1.4, 0.6), Oi(11685436));
        x.position.set(1.2, 4.3, 0.6);
        let b = new R(new ee(1.6, 0.04, 0.9), Oi(16748472));
        (b.position.set(0, 0.03, -2.6), u.add(p, m, E, g, y, x, b));
        for (let w of [p, m, x]) {
          let v = new R(w.geometry, new be({ color: 2366485, side: Wn }));
          (v.scale.setScalar(1.03), w.add(v));
        }
        (u.position.copy(Ut).setZ(Ut.z + 2.6), this.group.add(u), this.buildBin(), e.add(this.group));
      }
      buildBin() {
        // v351: ลังไม้ชายทะเล ฝาพับ หูเชือก (เดิมกล่องสีน้ำตาลเรียบ)
        const g = new J(), k = new WoodKit(77), y = 0.36; g.position.set(Oc.x, 0, Oc.z); this.group.add(g);
        k.box("wood", 1.18, .60, .74, 0, y + .33, 0, { c: 0x4a3322, v: 0 }); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { k.box("wood", 1.26, .145, .03, 0, y + .10 + i * .155, s * .385, { c: 0xc79a66, r: .008 }); k.box("wood", .03, .145, .76, s * .61, y + .10 + i * .155, 0, { c: 0xc79a66, r: .008 }); } for (const q of [-1, 1]) k.box("wood", .09, .64, .05, s * .56, y + .33, q * .41, { c: 0x8c5f3c, r: .01 }); k.tube("cloth", [[s * .63, y + .48, -.12], [s * .69, y + .40, -.07], [s * .70, y + .37, 0], [s * .69, y + .40, .07], [s * .63, y + .48, .12]], .016, { c: 0xd8bd8c }); }
        for (let i = 0; i < 5; i++) k.box("wood", 1.34, .035, .165, 0, y + .675, (i - 2) * .172, { c: 0xb98456, r: .008 }); for (const s of [-1, 1]) k.box("wood", .09, .03, .84, s * .45, y + .705, 0, { c: 0x8c5f3c, r: .008 }); k.box("metal", .10, .13, .02, 0, y + .60, .41, { c: 0xc9a14a, r: .006 });
        k.build(g);
      }
      render(e, t) {
        this.tiles.length &&
          e.forEach((n, s) => {
            let o = this.tiles[s];
            o.base.material = n.state === "grass" ? na.grass : n.watered ? na.wet : na.soil;
            let r = `${n.state}|${n.crop}|${Math.min(n.growth, 99)}|${n.dead}`;
            (o.plant.userData.key !== r && ((o.plant.userData.key = r), this.buildPlant(o.plant, n)),
              o.plant.userData.ripe && (o.plant.rotation.y = Math.sin(t * 2 + s) * 0.08));
          });
      }
      buildPlant(e, t) {
        if ((e.clear(), (e.userData.ripe = !1), !t.crop)) return;
        let n = so(t.crop);
        if (t.dead) {
          let a = new R(new yt(0.25, 0.4, 5), na.dead);
          ((a.position.y = 0.2), e.add(a));
          return;
        }
        let s = t.growth >= n.days ? 3 : t.growth === 0 ? 0 : t.growth >= n.days - 1 ? 2 : 1;
        if (s === 0) {
          let a = new R(new we(0.28, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), na.mound);
          e.add(a);
          return;
        }
        let o = s === 1 ? 0.5 : s === 2 ? 0.85 : 1,
          r = new R(new re(0.04, 0.05, 0.6 * o, 5), na.stem);
        ((r.position.y = 0.3 * o), e.add(r));
        for (let a = 0; a < (s === 1 ? 2 : 4); a++) {
          let c = new R(folCropGeo(), na.leaf);
          c.scale.setScalar(0.62 * o);
          let l = (a / 4) * Math.PI * 2;
          (c.position.set(Math.cos(l) * 0.22 * o, 0.35 * o + a * 0.05, Math.sin(l) * 0.22 * o),
            (c.rotation.y = -l),
            e.add(c));
        }
        if (s === 3) {
          e.userData.ripe = !0;
          let a = Oi(n.color),
            c = (h, f, d, u, p = 1) => {
              let m = new R(h, a);
              return (m.position.set(f, d, u), m.scale.setScalar(p), e.add(m), m);
            };
          if (n.shape === "big") {
            let h = c(new we(0.42, 14, 10), 0, 0.32, 0.12);
            h.scale.y = n.id === "pumpkin" ? 0.75 : 0.9;
          } else if (n.shape === "ball") c(new we(0.38, 12, 10), 0, 0.4, 0);
          else if (n.shape === "corn")
            for (let h of [-0.15, 0.15]) {
              let f = c(new re(0.1, 0.08, 0.45, 8), h, 0.75, 0);
              f.rotation.z = h * 1.2;
            }
          else if (n.shape === "berry")
            for (let h = 0; h < 5; h++)
              c(new we(0.11, 8, 6), Math.cos(h * 1.3) * 0.25, 0.4 + (h % 2) * 0.15, Math.sin(h * 1.3) * 0.25);
          else
            for (let h = 0; h < 6; h++)
              c(new we(0.2, 8, 6), Math.cos(h) * 0.2, 0.45 + h * 0.04, Math.sin(h) * 0.2).scale.set(0.5, 1.4, 0.5);
          let l = new R(new Ho(0.1), new be({ color: 16769126 }));
          ((l.position.y = 1.15), e.add(l));
        }
      }
    },
    T3 = [
      {id:"mackerel",name:"ปลาทู",icon:"🐟",sea:true,w:45,size:24,sell:38},
      {id:"reef",name:"ปลานกแก้ว",icon:"🐠",sea:true,w:27,size:36,sell:60},
      {id:"bass",name:"ปลากะพง",icon:"🐟",sea:true,w:19,size:64,sell:92},
      {id:"moon",name:"ปลาแสงจันทร์",icon:"✨",sea:true,w:3,size:78,sell:220},
      { id: "tilapia", name: "ปลานิล", icon: "🐟", sell: 40, w: 50 },
      {
        id: "carp",
        name: "ปลาตะเพียน",
        icon: "🐟",
        sell: 60,
        w: 28,
      },
      { id: "catfish", name: "ปลาดุก", icon: "🐡", sell: 85, w: 16 },
      {
        id: "gold",
        name: "ปลาทองเรืองแสง",
        icon: "🐠",
        sell: 250,
        w: 6,
      },
    ],
    Gc = [
      { id: "butterfly", name: "ผีเสื้อ", icon: "🦋", sell: 30 },
      { id: "ladybug", name: "เต่าทอง", icon: "🐞", sell: 45 },
      { id: "beetle", name: "ด้วงกว่าง", icon: "🪲", sell: 120 },
    ];
  function ti(i) {
    let [e, t] = i.split(":");
    if (e === "seed") {
      let n = so(t);
      return n
        ? { name: `เมล็ด${n.name}`, icon: "🌱", sell: 0, giftable: !1 }
        : { name: i, icon: "❔", sell: 0, giftable: !1 };
    }
    if (e === "crop") {
      let n = so(t);
      return n
        ? { name: n.name, icon: n.icon, sell: n.sell, giftable: !0 }
        : { name: i, icon: "❔", sell: 0, giftable: !1 };
    }
    if (e === "fish") {
      let n = T3.find((s) => s.id === t);
      return n
        ? { name: n.name, icon: n.icon, sell: n.sell, giftable: !0 }
        : { name: i, icon: "❔", sell: 0, giftable: !1 };
    }
    if (e === "bug") {
      let n = Gc.find((s) => s.id === t);
      return n
        ? { name: n.name, icon: n.icon, sell: n.sell, giftable: !0 }
        : { name: i, icon: "❔", sell: 0, giftable: !1 };
    }
    return e === "egg"
      ? { name: "ไข่ไก่สด", icon: "🥚", sell: 35, giftable: !0 }
      : e === "food" && Ip[i]
        ? Ip[i]
        : { name: i, icon: "❔", sell: 0, giftable: !1 };
  }
  var Ip = {},
    kn = new H(-46, 0, 40),
    Ti = new H(-30, 0, 61),
    eI = new H(23, 0, -3.6);
  function BM() {
    let i = new J(),
      e = new bt({ color: 16777215 }),
      t = new bt({ color: 14829119 }),
      n = new bt({ color: 16754224 }),
      s = new be({ color: 2366485, side: Wn }),
      o = new R(new we(0.42, 14, 10), e);
    (o.scale.set(1, 0.85, 1.1), (o.position.y = 0.5));
    let r = new R(o.geometry, s);
    (r.scale.setScalar(1.06), o.add(r));
    let a = new R(new we(0.27, 12, 10), e);
    a.position.set(0, 0.95, 0.3);
    let c = new R(a.geometry, s);
    (c.scale.setScalar(1.08), a.add(c));
    let l = new R(new yt(0.08, 0.18, 6), n);
    ((l.rotation.x = Math.PI / 2), l.position.set(0, 0.92, 0.6));
    let h = new J();
    for (let p of [-0.07, 0, 0.07]) {
      let m = new R(new we(0.07, 8, 6), t);
      (m.position.set(0, 1.2 + (p === 0 ? 0.04 : 0), 0.3 + p), h.add(m));
    }
    let f = new be({ color: 2366485 });
    for (let p of [-0.13, 0.13]) {
      let m = new R(new we(0.035, 6, 6), f);
      (m.position.set(p, 1, 0.52), i.add(m));
    }
    let d = new be({ color: 16748451 });
    for (let p of [-0.17, 0.17]) {
      let m = new R(new we(0.045, 6, 6), d);
      (m.position.set(p, 0.92, 0.48), i.add(m));
    }
    let u = new R(new yt(0.16, 0.3, 6), e);
    (u.position.set(0, 0.7, -0.45), (u.rotation.x = -0.9));
    for (let p of [-0.12, 0.12]) {
      let m = new R(new re(0.025, 0.025, 0.2, 5), n);
      (m.position.set(p, 0.12, 0), i.add(m));
    }
    return (i.add(o, a, l, h, u), i);
  }
  function OM() {
    let i = new J(),
      e = (r) => new bt({ color: r }),
      t = new R(new gt(1.3, 20), e(15254634));
    ((t.rotation.x = -Math.PI / 2), (t.position.y = 0.03), i.add(t));
    let n = new R(new ee(1.2, 0.25, 0.45), e(13208139));
    (n.position.set(-1.6, 0.13, 0.4), i.add(n));
    let s = new R(new ee(1.05, 0.04, 0.32), e(15913067));
    (s.position.set(-1.6, 0.26, 0.4), i.add(s));
    let o = new R(new vt(0.35, 0.15, 6, 12), e(15254634));
    return (
      (o.rotation.x = Math.PI / 2),
      o.position.set(0.4, 0.15, 0),
      i.add(o),
      (i.userData.nest = o),
      (i.userData.trough = n),
      i
    );
  }
  var zh = null;
  function _i() {
    if (!zh)
      try {
        zh = new AudioContext();
      } catch {}
    return (zh?.state === "suspended" && zh.resume(), zh);
  }
  function ke(i) {
    if (i === "coin" && typeof ccsKaSpent == "function" && ccsKaSpent()) return;   // v339: ตอนจ่ายเงินใช้เสียงเครื่องคิดเงินแทน (57s)
    let e = _i();
    if (!e) return;
    let t = {
        pop: [
          [660, 0.08, "triangle"],
          [990, 0.08, "triangle"],
        ],
        coin: [
          [988, 0.08, "square"],
          [1319, 0.18, "square"],
        ],
        water: [
          [520, 0.06, "sine"],
          [440, 0.06, "sine"],
          [600, 0.08, "sine"],
        ],
        dig: [
          [180, 0.08, "square"],
          [140, 0.08, "square"],
        ],
        catch: [
          [523, 0.08, "triangle"],
          [659, 0.08, "triangle"],
          [784, 0.08, "triangle"],
          [1047, 0.2, "triangle"],
        ],
        heart: [
          [784, 0.1, "sine"],
          [1047, 0.2, "sine"],
        ],
        nope: [
          [300, 0.12, "sawtooth"],
          [220, 0.16, "sawtooth"],
        ],
        splash: [
          [300, 0.05, "sine"],
          [900, 0.1, "sine"],
        ],
        shutter: [
          [2400, 0.025, "square"],
          [900, 0.04, "square"],
          [1800, 0.03, "square"],
        ],
        sparkle: [
          [1568, 0.06, "sine"],
          [2093, 0.06, "sine"],
          [2637, 0.08, "sine"],
          [3136, 0.22, "triangle"],
        ],
        // v127: เสียงฝึก — เป๊ะ / ผ่าน / พลาด / ไม่ผ่าน / ดาว / แฟนแฟร์
        trOk: [
          [1319, 0.07, "triangle"],
          [1760, 0.07, "triangle"],
          [2637, 0.22, "sine"],
        ],
        trGood: [
          [880, 0.09, "triangle"],
          [1175, 0.16, "triangle"],
        ],
        trBad: [
          [155, 0.16, "square"],
          [110, 0.32, "sawtooth"],
        ],
        trFail: [
          [392, 0.32, "sawtooth"],
          [370, 0.32, "sawtooth"],
          [349, 0.32, "sawtooth"],
          [294, 0.85, "sawtooth"],
        ],
        trStar1: [[1047, 0.3, "triangle"]],
        trStar2: [[1319, 0.3, "triangle"]],
        trStar3: [[1568, 0.36, "triangle"]],
        trChg: [[440, 0.05, "sine"]],
        trFan: [
          [523, 0.12, "square"],
          [523, 0.08, "square"],
          [523, 0.08, "square"],
          [698, 0.3, "square"],
          [880, 0.16, "square"],
          [784, 0.12, "square"],
          [880, 0.12, "square"],
          [1047, 0.7, "triangle"],
        ],
        // v106: เสียงแตรสำเร็จภารกิจ (ต่างจากเสียงอื่นชัดเจน)
        quest: [
          [523, 0.11, "square"],
          [659, 0.11, "square"],
          [784, 0.11, "square"],
          [1047, 0.16, "square"],
          [784, 0.09, "triangle"],
          [1047, 0.5, "triangle"],
        ],
      },
      n = e.currentTime;
    if (i === "sizzle") {   // v357: เสียงฉ่าบนเตาถ่าน (ไม่มีชื่อนี้มาก่อน กดซื้อแล้วสคริปต์สะดุด)
      let L = 1.1, b = e.createBuffer(1, (e.sampleRate * L) | 0, e.sampleRate), d = b.getChannelData(0), q = e.createBufferSource(), f = e.createBiquadFilter(), g = e.createGain();
      for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (Math.random() < 0.012 ? 1 : 0.32) * Math.pow(1 - k / d.length, 1.6);
      ((q.buffer = b), (f.type = "highpass"), (f.frequency.value = 3200), (g.gain.value = 0.16), q.connect(f).connect(g).connect(e.destination), q.start(n));
      return;
    }
    for (let [s, o, r] of t[i] ?? []) {
      let a = e.createOscillator(),
        c = e.createGain();
      ((a.type = r),
        (a.frequency.value = s),
        c.gain.setValueAtTime(0.12, n),
        c.gain.exponentialRampToValueAtTime(0.001, n + o),
        a.connect(c).connect(e.destination),
        a.start(n),
        a.stop(n + o + 0.02),
        (n += o * 0.8));
    }
  }
  var Dh = null,
    x3 = !1;
  async function NM(i) {
    if (!(Dh || x3)) {
      x3 = !0;
      try {
        let e = window,
          t;
        if (e.__BARK) {
          let n = atob(e.__BARK),
            s = new Uint8Array(n.length);
          for (let o = 0; o < n.length; o++) s[o] = n.charCodeAt(o);
          t = s.buffer;
        } else t = (await D4, await (await fetch(nb("dog_bark.mp3"))).arrayBuffer());
        Dh = await i.decodeAudioData(t);
      } catch (e) {
        console.warn("bark", e);
      } finally {
        x3 = !1;
      }
    }
  }
  function Uc(i = 2) {
    let e = _i();
    if (!e) return;
    if (!Dh) {
      NM(e).then(() => {
        Dh && Uc(i);
      });
      return;
    }
    let t = e.createBufferSource();
    ((t.buffer = Dh), (t.playbackRate.value = 0.94 + Math.random() * 0.12));
    let n = e.createGain();
    ((n.gain.value = 0.9),
      t.connect(n).connect(e.destination),
      i <= 1 ? t.start(e.currentTime + 0.01, 0.1, 0.34) : t.start(e.currentTime + 0.01, 0.08));
  }
  function GM() {
    let i = _i();
    i && NM(i);
  }
  var Lh = null;
  function kM(i) {
    if (Lh) return Lh;
    Lh = i.createBuffer(1, i.sampleRate * 2, i.sampleRate);
    let e = Lh.getChannelData(0),
      t = 0;
    for (let n = 0; n < e.length; n++) {
      let s = Math.random() * 2 - 1;
      ((t = (t + 0.02 * s) / 1.02), (e[n] = s * 0.6 + t * 3));
    }
    return Lh;
  }
  function Oh(i = 2, e = 0.5) {
    let t = _i();
    if (t)
      for (let n = 0; n < i; n++) {
        let s = t.currentTime + 0.05 + n * 2.2,
          o = t.createBufferSource();
        o.buffer = kM(t);
        let r = t.createBiquadFilter();
        ((r.type = "lowpass"), (r.frequency.value = 420), (r.Q.value = 4));
        let a = t.createGain();
        (a.gain.setValueAtTime(0, s),
          a.gain.linearRampToValueAtTime(0.5 * e, s + 0.35),
          a.gain.linearRampToValueAtTime(0.35 * e, s + 0.9),
          a.gain.linearRampToValueAtTime(0, s + 1.1));
        let c = t.createOscillator();
        c.frequency.value = 28;
        let l = t.createGain();
        ((l.gain.value = 0.25 * e), c.connect(l).connect(a.gain));
        let h = t.createOscillator();
        ((h.type = "sawtooth"), h.frequency.setValueAtTime(70, s), h.frequency.linearRampToValueAtTime(95, s + 1));
        let f = t.createGain();
        ((f.gain.value = 0.25),
          h.connect(f).connect(r),
          o.connect(r).connect(a).connect(t.destination),
          o.start(s),
          o.stop(s + 1.2),
          c.start(s),
          c.stop(s + 1.2),
          h.start(s),
          h.stop(s + 1.2));
        let d = t.createOscillator();
        ((d.type = "sine"),
          d.frequency.setValueAtTime(1100, s + 1.25),
          d.frequency.exponentialRampToValueAtTime(620, s + 1.9));
        let u = t.createBufferSource();
        u.buffer = kM(t);
        let p = t.createBiquadFilter();
        ((p.type = "bandpass"), (p.frequency.value = 2400), (p.Q.value = 0.8));
        let m = t.createGain();
        (m.gain.setValueAtTime(0, s + 1.2),
          m.gain.linearRampToValueAtTime(0.06 * e, s + 1.35),
          m.gain.exponentialRampToValueAtTime(5e-4, s + 1.95),
          d.connect(m),
          u.connect(p).connect(m),
          m.connect(t.destination),
          d.start(s + 1.2),
          d.stop(s + 2),
          u.start(s + 1.2),
          u.stop(s + 2));
      }
  }
  function Fp(i, e, t = 512, n = 500, s = 0.06) {
    let o = document.createElement("canvas");
    o.width = o.height = t;
    let r = o.getContext("2d");
    ((r.fillStyle = i), r.fillRect(0, 0, t, t));
    for (let l = 0; l < n; l++) {
      let h = Math.random() * t,
        f = Math.random() * t,
        d = 8 + Math.random() * t * 0.12,
        u = e[l % e.length];
      for (let [p, m] of [
        [0, 0],
        [t, 0],
        [-t, 0],
        [0, t],
        [0, -t],
      ]) {
        let E = r.createRadialGradient(h + p, f + m, 0, h + p, f + m, d);
        (E.addColorStop(0, u + "26"),
          E.addColorStop(0.7, u + "14"),
          E.addColorStop(1, u + "00"),
          (r.fillStyle = E),
          r.fillRect(h + p - d, f + m - d, d * 2, d * 2));
      }
    }
    let a = r.getImageData(0, 0, t, t);
    for (let l = 0; l < a.data.length; l += 4) {
      let h = (Math.random() - 0.5) * 255 * s;
      ((a.data[l] += h), (a.data[l + 1] += h), (a.data[l + 2] += h));
    }
    r.putImageData(a, 0, 0);
    let c = new ut(o);
    return ((c.wrapS = c.wrapT = gn), (c.colorSpace = Ye), (c.anisotropy = 4), c);
  }
  function UM(i) {
    const image = new Image();
    const density = new ut(image);
    density.wrapS = density.wrapT = gn;
    image.onload = () => { density.needsUpdate = true; };
    image.src = window.__IMG.cloud_density;
    let e = {
        top: { value: new ae(8177394) },
        bottom: { value: new ae(16773590) },
        sunDir: { value: new H(0, 1, 0) },
        sunCol: { value: new ae(16774344) },
        shorelineZ: { value: Rt },
        cloudDensity: { value: density }, cloudOffset: { value: new H() }, windHeading: { value: new H(1,0,0) },
        clock: { value: 0 }, storm: { value: 0 }, rain: { value: 0 },
        daylight: { value: 1 }, cloudCover: { value: .5 }, skyDetail: { value: GE ? 0 : 1 }, clarity: { value: .7 },
      },
      t = new Qt({
        side: Wn,
        depthWrite: !1,
        fog: !1,
        uniforms: e,
        vertexShader:
          `varying vec3 vP, horizonRay;
          void main(){
            // v293: ท้องฟ้าอยู่กับกล้องเสมอ → ดวงอาทิตย์บนฟ้าตรงกับแสงสะท้อนบนน้ำทุกตำแหน่ง (เดิมโดมอยู่กลางแผนที่ ว่ายออกไกลแล้วดวงอาทิตย์เลื่อน)
            vP=normalize(position);
            horizonRay=position;
            gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
          }`,
        fragmentShader: ccsCloudFragment,
      }),
      n = new R(new we(400, 32, 16), t);
    return ((n.renderOrder = 10000), (n.frustumCulled = !1), i.add(n), { dome: n, u: e });
  }
  var ccsPierLen = 24.5; // ความยาวท่าเรือ (จาก Rt-1 ถึง Rt+23.5)
  function jM() {
    return;   // v365: เลิกแผ่นลายกระดาษทับจอ — ทำให้ภาพหม่น เป็นเม็ด และถ่วงเฟรมเรต
    let i = document.createElement("canvas");
    i.width = i.height = 256;
    let e = i.getContext("2d"),
      t = e.createImageData(256, 256);
    for (let s = 0; s < t.data.length; s += 4) {
      let o = 200 + Math.random() * 55;
      ((t.data[s] = o), (t.data[s + 1] = o * 0.97), (t.data[s + 2] = o * 0.9), (t.data[s + 3] = 255));
    }
    e.putImageData(t, 0, 0);
    let n = document.createElement("div");
    ((n.className = "paper"),
      (n.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:2;background:url(${i.toDataURL()}) ,radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(60,40,20,.28) 100%);mix-blend-mode:multiply;opacity:.55`),
      document.body.appendChild(n));
  }
  var $M = [
      "สวัสดีจ้าน้องหมา!",
      "ขนฟูจังเลย ขอลูบหน่อยนะ",
      "โฮ่ง ๆ เหมือนกันนะ 😆",
      "น่ารักที่สุดในเมืองเลย",
      "ไปเดินเล่นที่ไหนมาจ๊ะ",
      "ตัวกลมเหมือนหมีน้อยเลย",
      "ลิ้นสีม่วงด้วย เท่มาก!",
      "วันนี้อารมณ์ดีจังนะ",
      "หางม้วนสวยจัง",
      "มาให้พี่กอดหน่อย",
      "ขนนุ่มเหมือนตุ๊กตาเลย",
      "กินข้าวหรือยังจ๊ะ",
      "อย่าวิ่งไปกลางถนนนะลูก",
      "ระวังรถด้วยนะ",
      "วันนี้แดดดี เดินเล่นสบายเลย",
      "เจ้าของต้องรักมากแน่ ๆ",
      "หน้าบึ้งแต่ใจดีใช่ไหม",
      "ชื่ออะไรเอ่ย ข้าวต้มเหรอ? น่ารักจัง",
      "ตาเล็ก ๆ ปิ๊ง ๆ",
      "เห็นแล้วหายเหนื่อยเลย",
      "ไปอาบน้ำมาหรือเปล่า หอมจัง",
      "ตัวนี้ชอบเล่นบอลไหมนะ",
      "ขอถ่ายรูปด้วยคนนะ 📸",
      "เดี๋ยวพี่ซื้อขนมมาฝาก",
      "ไปร้านไก่ย่างป้าอู้ดมาหรือยัง",
      "ร้อนไหมลูก ไปดื่มน้ำก่อนนะ",
      "อุ้งเท้านุ่มนิ่มแน่ ๆ",
      "เดินเตาะแตะน่ารักมาก",
      "เจอกันอีกแล้วนะ!",
      "ทุกวันต้องผ่านมาทักพี่นะ",
      "เป็นเชาเชาแท้เลยนะเนี่ย",
      "ขนสีส้มเหมือนพระอาทิตย์ตก",
      "วันนี้ไปทะเลมาเหรอ",
      "อย่าไปเล่นน้ำนานนะ เดี๋ยวไม่สบาย",
      "ระวังเปียกนะ ขนจะหนักเลย",
      "เก่งจัง รอข้ามถนนตอนไฟเขียวด้วย",
      "ไปสนามฝึกมาเหรอ เหนื่อยไหม",
      "กระโดดข้ามรั้วได้หรือยัง",
      "ฝึกบ่อย ๆ จะเก่งขึ้นนะ",
      "ขาสั้น ๆ แต่วิ่งเร็วนะเนี่ย",
      "อยากมีหมาแบบนี้สักตัวจัง",
      "ขอเป็นเพื่อนด้วยคนได้ไหม",
      "เดี๋ยวพาไปเดินเล่นด้วยกันนะ",
      "ยิ้มแป้นเลยวันนี้",
      "ทำหน้าง่วงจัง นอนน้อยเหรอ",
      "เมื่อคืนฝันดีไหมจ๊ะ",
      "ตื่นเช้าจังเลยนะ",
      "ไปตลาดกับพี่ไหม",
      "วันนี้มีลมเย็น ๆ สบายดี",
      "ฟ้าครึ้ม ๆ อย่าเพิ่งไปไกลนะ",
      "ฝนจะตกแล้ว รีบกลับบ้านนะ",
      "รุ้งขึ้นสวยมากเลยเห็นไหม",
      "คืนนี้พระจันทร์สวยนะ",
      "ดึกแล้วยังไม่นอนอีกเหรอ",
      "แสงไฟร้านค้าสวยจังตอนกลางคืน",
      "อ้าว มาคนเดียวเหรอ",
      "พาเพื่อนมาด้วยเหรอ น่ารักทั้งคู่เลย",
      "ขนพองฟูเหมือนสิงโตตัวน้อย",
      "แผงคอฟูมากกก",
      "มาเป็นนายแบบให้ร้านพี่ไหม",
      "ใส่หมวกแล้วหล่อขึ้นเยอะเลย",
      "ชุดวันนี้เข้ากันมาก",
      "แว่นเท่จัง!",
      "ปลอกคอสวยนะ ซื้อที่ไหนมา",
      "ผ้าพันคอน่ารักมาก",
      "สะอาดหอมกรุ่นเลยวันนี้",
      "ตัวมอมแมมนิดหน่อยนะ ไปอาบน้ำกัน",
      "แวะร้านอาบน้ำตัดขนสิ พี่เขาใจดี",
      "คลินิกหมอหมาอยู่ทางโน้นนะ ถ้าไม่สบาย",
      "ร้านของชำมีน้ำขวดใหญ่ขายนะ",
      "ไปลองตู้คีบตุ๊กตาหรือยัง",
      "พี่คีบได้ตุ๊กตาหมีมาเมื่อวานล่ะ",
      "แซลมอนแผงลุงทะเลริมหาดอร่อยนะ",
      "ไปเดินเล่นบนสะพานไม้มาหรือยัง",
      "ลมริมหาดเย็นสบายมาก",
      "ลุงปั้มอบขนมปังใหม่ทุกเช้าเลยนะ",
      "เพรทเซลลุงปั้มสูตรน้องหมาด้วย",
      "ป้าอู้ดย่างไก่ไม่ใส่เกลือให้น้อง ๆ",
      "บอร์ดงานมีงานใหม่มาแล้วนะ",
      "ช่วยงานในเมืองได้เงินด้วยนะ",
      "น้องเป็นคนดังของเมืองเลยนะ",
      "ใคร ๆ ก็รู้จักน้อง",
      "เด็ก ๆ ชอบน้องมากเลย",
      "ยืนสองขาให้ดูหน่อยสิ 🧍",
      "นั่ง! เก่งมาก 👏",
      "ยื่นมือ! โอ้ เก่งที่สุด",
      "หมุนตัวให้ดูหน่อยสิ",
      "เห่าทักทายดังดีนะ",
      "เสียงเห่าเท่มาก",
      "อย่าเห่าแมวนะลูก 😅",
      "เห็นนกพิราบแถวน้ำพุไหม",
      "น้ำพุวันนี้พุ่งสูงเชียว",
      "นั่งพักริมบ่อน้ำพุกันไหม",
      "แพนด้าแดงน่ารักไม่แพ้น้องเลย",
      "ไปทะเลระวังปูหนีบนะ",
      "เก็บเปลือกหอยมาฝากพี่บ้างสิ",
      "ได้ยินว่ามีไข่มุกในทะเลด้วยนะ",
      "ตกปลาได้ตัวโตไหมวันนี้",
      "จับผีเสื้อได้แล้วเหรอ เก่งจัง",
      "ระวังผึ้งนะ ต่อยเจ็บ",
      "ดอกไม้แถวนี้หอมมากเลย",
      "วิ่งเล่นในสนามหญ้าสนุกไหม",
      "ระวังอึเกะกะทางนะ 😆",
      "พี่ชอบหมาขนฟูที่สุดเลย",
      "อยากหอมแก้มสักฟอด",
      "หน้าตาเหมือนตุ๊กตาหมีที่บ้านพี่",
      "ขอบคุณที่มาทักนะ ใจฟูเลย",
      "วันนี้มีเรื่องดี ๆ แน่นอน",
      "เป็นกำลังใจให้พี่ทำงานนะ",
      "เห็นน้องแล้วหายเครียดเลย",
      "เดี๋ยวพี่ต้องไปทำงานก่อนนะ บ๊ายบาย",
      "ไว้เจอกันใหม่นะ!",
      "ดูแลตัวเองด้วยนะน้องหมา",
      "กลับบ้านดี ๆ นะ",
      "อย่าซนมากนะ เดี๋ยวเจ้าของห่วง",
      "ไปไหนก็ระวังตัวด้วยนะ",
      "รักน้องนะ 💕",
      "ฝันดีคืนนี้นะเจ้าตัวฟู",
    ],
    ia = [];
  function XM() {
    if (!ia.length) {
      ia = $M.map((i, e) => e);
      for (let i = ia.length - 1; i > 0; i--) {
        let e = Math.floor(Math.random() * (i + 1));
        [ia[i], ia[e]] = [ia[e], ia[i]];
      }
    }
    return $M[ia.pop()];
  }
  var zp = (i, e) => {
    let t = new Float32Array(i.count * e);
    for (let n = 0; n < i.count; n++)
      ((t[n * e] = i.getX(n)), e > 1 && (t[n * e + 1] = i.getY(n)), e > 2 && (t[n * e + 2] = i.getZ(n)));
    return new Je(t, e);
  };
  function fH(i, e, t = !1) {
    let n = new qe();
    if (t) {
      let o = i.getAttribute("color"),
        r = i.getAttribute("position").count;
      n.setAttribute("color", o ? zp(o, 3) : new Je(new Float32Array(r * 3).fill(1), 3));
    }
    (n.setAttribute("position", zp(i.getAttribute("position"), 3)),
      i.getAttribute("normal") && n.setAttribute("normal", zp(i.getAttribute("normal"), 3)),
      n.setAttribute(
        "uv",
        i.getAttribute("uv")
          ? zp(i.getAttribute("uv"), 2)
          : new Je(new Float32Array(n.getAttribute("position").count * 2), 2),
      ));
    let s = i.getIndex();
    return (
      n.setIndex(s ? Array.from(s.array) : Array.from({ length: n.getAttribute("position").count }, (o, r) => r)),
      n.getAttribute("normal") || n.computeVertexNormals(),
      n.applyMatrix4(e),
      n
    );
  }
  var uH = (i, e) => {
    for (let t = i; t && t !== e; t = t.parent) if (t.userData.noMerge) return !0;
    return !1;
  };
  function oo(i, e = !1) {
    i.updateMatrixWorld(!0);
    let t = i.matrixWorld.clone().invert(),
      n = new Map();
    i.traverse((o) => {
      let r = o;
      if (!r.isMesh || r.isSkinnedMesh || r.isInstancedMesh || Array.isArray(r.material)) return;
      let a = r.material;
      if (
        a.transparent ||
        !r.visible ||
        uH(r, i) ||
        Object.keys(r.geometry.morphAttributes).length ||
        r.onBeforeRender !== Wt.prototype.onBeforeRender
      )
        return;
      let c = a,
        h =
          (e && !a.onBeforeCompile.toString().includes("sh.")
            ? [
                a.type,
                c.color?.getHex(),
                c.map?.uuid,
                c.roughness,
                c.metalness,
                c.emissive?.getHex(),
                c.emissiveIntensity,
                c.emissiveMap?.uuid,
                a.side,
                c.vertexColors,
                c.flatShading,
                c.normalMap?.uuid,
              ].join("/")
            : a.uuid) +
          (r.castShadow ? "c" : "") +
          (r.receiveShadow ? "r" : ""),
        f = n.get(h);
      (f || ((f = { mat: a, geos: [], meshes: [], cast: r.castShadow, recv: r.receiveShadow }), n.set(h, f)),
        f.meshes.push(r));
    });
    let s = 0;
    for (let o of n.values())
      if (!(o.meshes.length < 2))
        try {
          let r = !!o.mat.vertexColors;
          for (let l of o.meshes) o.geos.push(fH(l.geometry, t.clone().multiply(l.matrixWorld), r));
          let a = ip(o.geos, !1);
          if (!a) continue;
          let c = new R(a, o.mat);
          ((c.castShadow = o.cast), (c.receiveShadow = o.recv), (c.userData.merged = !0), i.add(c));
          for (let l of o.meshes) (l.parent?.remove(l), s++);
        } catch (r) {
          console.warn("merge", r);
        }
    return s;
  }
