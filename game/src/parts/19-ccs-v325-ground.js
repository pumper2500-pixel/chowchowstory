  // v325: พื้นหญ้าและหาดทรายใหม่ — texture วาดใหม่ (ใบหญ้าทีละเส้น · เม็ดทราย ริ้วคลื่นทราย) + normal map
  //   ปูซ้ำแบบไม่เห็นรอยต่อ (สุ่มสองชั้นหมุนมุม ผสมด้วย noise) · หญ้าค่อย ๆ กลายเป็นทรายใกล้หาด (ไม่มีขอบแข็ง)
  //   ทรายเปียกเข้มขึ้นใกล้น้ำ · มือถือ/ภาพต่ำ: รูป 512 และสุ่มชั้นเดียว
  var ccsGroundTex = null;
  // สีเฉลี่ย (linear) ของ texture ใช้หารให้สีพื้นเดิม (vertex color) ยังคุมโทนหลักไว้
  var CCS_GRASS_AVG = "vec3(.1063,.2296,.034)", CCS_SAND_AVG = "vec3(.7424,.5913,.3434)";
  function ccsGroundLite() {
    return (typeof v3 == "function" && v3() === "low") || innerWidth < 900 || /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
  }
  function ccsGroundTexs() {
    if (ccsGroundTex) return ccsGroundTex;
    const lite = ccsGroundLite(), size = lite ? 512 : 1024, loader = new jr();
    const load = (name, color) => {
      const t = loader.load(`tex/${name}-${size}.webp`);
      t.wrapS = t.wrapT = gn;
      t.anisotropy = lite ? 2 : 8;
      if (color) t.colorSpace = Ye;
      return t;
    };
    return (ccsGroundTex = { lite, grassC: load("grass_c", 1), grassN: load("grass_n"), sandC: load("sand_c", 1), sandN: load("sand_n") });
  }
  function ccsGroundGL(lite) {
    return `${lite ? "#define G_LITE\n" : ""}
      uniform sampler2D gGrassC, gGrassN, gSandC, gSandN;
      varying vec3 gWP;
      float gHs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float gVn(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(gHs(i),gHs(i+vec2(1,0)),u.x), mix(gHs(i+vec2(0,1)),gHs(i+vec2(1,1)),u.x), u.y); }
      // ปูซ้ำไม่ให้เห็นลายซ้ำ: ชั้นที่สองหมุน 37° ย่อขยายต่างกัน แล้วผสมตาม noise
      const mat2 gRot = mat2(.8,-.6,.6,.8);
      float gMix(vec2 wp){ return smoothstep(.3,.7, gVn(wp*.11)*.75 + gVn(wp*.37)*.35 - .05); }
      vec3 gTex(sampler2D t, vec2 uv, float k){
        #ifdef G_LITE
          return texture2D(t, uv).rgb;
        #else
          return mix(texture2D(t, uv).rgb, texture2D(t, gRot*uv*1.31 + vec2(.37,.61)).rgb, k);
        #endif
      }
      vec2 gNrm(sampler2D t, vec2 uv, float k){
        vec2 a = texture2D(t, uv).xy*2.0-1.0;
        #ifdef G_LITE
          return a;
        #else
          vec2 b = texture2D(t, gRot*uv*1.31 + vec2(.37,.61)).xy*2.0-1.0;
          return mix(a, b*gRot, k);   // หมุนทิศ normal กลับให้ตรงโลก
        #endif
      }
      // แนวขอบทราย (ตรงกับ Ap() ใน JS) — ทรายบนหาดเริ่มที่นี่
      float gShore(float x){
        return min(${Rt.toFixed(1)}-7.0-2.0*sin(x*.07)-1.2*sin(x*.19+1.7)-.7*sin(x*.53+.4)-.35*sin(x*1.3), ${(Rt - 3.25).toFixed(2)});
      }
      float shoreMoisture346(vec2 gp){
        float wl = ${(Rt - 4.3).toFixed(2)} + (gVn(vec2(gp.x*.23,3.1))-.5)*1.6 + (gVn(gp*.9)-.5)*.6;
        return smoothstep(wl,wl+2.6,gp.y);
      }
      vec3 gTone(float g){ float a = smoothstep(.24,.76,g); return mix(vec3(.86,.96,.82), vec3(1.62,1.34,.92), a); }
      vec3 gSandCol(vec2 wp, float k){ return gTex(gSandC, wp/3.1, k) / ${CCS_SAND_AVG}; }
    `;
  }
  function ccsGroundVS(vs) {
    return "varying vec3 gWP;\n" + vs.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\ngWP=(modelMatrix*vec4(transformed,1.0)).xyz;");
  }
  function ccsGroundUniforms(shader, tx) {
    Object.assign(shader.uniforms, { gGrassC: { value: tx.grassC }, gGrassN: { value: tx.grassN }, gSandC: { value: tx.sandC }, gSandN: { value: tx.sandN } });
  }
  // สนามหญ้าทั้งเมือง (แผ่นใหญ่ 560 ม.) — สีจาก texture ทั้งหมด ใกล้หาดค่อย ๆ เป็นทรายสีเดียวกับหาด
  function ccsGrassMaterial(sandColor) {
    const tx = ccsGroundTexs(), mat = new bt({ color: 0xffffff });
    mat.onBeforeCompile = (shader) => {
      ccsGroundUniforms(shader, tx);
      shader.uniforms.gSandTint = { value: sandColor };
      shader.vertexShader = ccsGroundVS(shader.vertexShader);
      shader.fragmentShader = ccsGroundGL(tx.lite) + "uniform vec3 gSandTint;\nfloat gSandy;\n" + shader.fragmentShader
        .replace("#include <map_fragment>", `
          vec2 gp = gWP.xz;
          float gk = gMix(gp);
          vec3 gc = gTex(gGrassC, gp/3.6, gk);
          // โทนหญ้าเปลี่ยนเป็นหย่อม ๆ (เขียวเข้ม/เขียวอมเหลือง) กันลายซ้ำจากระยะไกล
          float gm = gVn(gp*.019)*.6 + gVn(gp*.061)*.4;
          gc *= gTone(gm) * 1.35;   // v351: หย่อมสีต่างกันชัดขึ้น ตรงกับใบหญ้าจริง
          // ใกล้หาด: หญ้าบางลงเป็นกระจุก ๆ แล้วกลายเป็นทราย (ไม่มีเส้นขอบ)
          float dz = gShore(gp.x) - gp.y;
          float edge = gVn(gp*1.6)*.75 + gVn(gp*4.3)*.4 - .58;
          gSandy = 1.0 - smoothstep(.15, 1.9, dz + edge*1.1);
          // ใบหญ้าที่สว่าง (ยอดใบ) ยังอยู่ ช่องว่างระหว่างใบกลายเป็นทรายก่อน = หญ้าบางลงทีละใบ
          float lumN = dot(gc/1.35, vec3(.2126,.7152,.0722)) / dot(${CCS_GRASS_AVG}, vec3(.2126,.7152,.0722));
          float gBl = clamp(lumN*.5, 0.0, 1.0)*.7 + gVn(gp*7.0)*.3;
          gSandy = smoothstep(gBl-.09, gBl+.09, gSandy*1.2 - .1);
          gSandy = max(gSandy, 1.0 - smoothstep(.05, .45, dz));
          vec3 sc = gSandCol(gp, gk) * gSandTint * mix(vec3(1.), vec3(.70,.69,.72),shoreMoisture346(gp));
          diffuseColor.rgb *= mix(gc, sc, gSandy);`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
          {
            vec2 gp = gWP.xz; float gk = gMix(gp);
            vec2 n2 = mix(gNrm(gGrassN, gp/3.6, gk)*.9, gNrm(gSandN, gp/3.1, gk)*.5*(1.-.55*shoreMoisture346(gp)), gSandy);
            normal = normalize(normal + (viewMatrix*vec4(n2.x, 0.0, -n2.y, 0.0)).xyz);
          }`);
    };
    mat.customProgramCacheKey = () => "ccsGrass325" + (tx.lite ? "L" : "H");
    return mat;
  }
  // หาดทราย (พื้นทะเลแผ่นเดียวกับหาด) — เพิ่มเม็ดทราย ริ้วคลื่นทราย และทรายเปียกใกล้น้ำ
  //   เรียกต่อจาก onBeforeCompile เดิมของพื้นทะเล (ใช้ bedP ที่มีอยู่)
  function ccsSandOnCompile(shader) {
    const tx = ccsGroundTexs();
    ccsGroundUniforms(shader, tx);
    shader.vertexShader = ccsGroundVS(shader.vertexShader);
    shader.fragmentShader = ccsGroundGL(tx.lite) + "float gDamp, gDeep;\n" + shader.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
        {
          vec2 gp = gWP.xz; float gk = gMix(gp);
          gDeep = smoothstep(${(Rt + 1).toFixed(1)}, ${(Rt + 9).toFixed(1)}, gp.y);
          diffuseColor.rgb *= mix(gSandCol(gp, gk), vec3(1.0), gDeep*.7);
          // ทรายเปียก: เข้มและฉ่ำขึ้นเป็นแถบใกล้แนวน้ำ ขอบไม่เรียบ
          gDamp = shoreMoisture346(gp);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(.70,.69,.72), gDamp);
        }`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        {
          vec2 gp = gWP.xz; float gk = gMix(gp);
          vec2 n2 = gNrm(gSandN, gp/3.1, gk) * .5 * (1.0 - .55*gDamp) * (1.0 - gDeep*.8);
          normal = normalize(normal + (viewMatrix*vec4(n2.x, 0.0, -n2.y, 0.0)).xyz);
        }`);
  }
