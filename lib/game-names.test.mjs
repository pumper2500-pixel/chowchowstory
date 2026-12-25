// กันชื่อฟังก์ชันซ้ำกันข้ามไฟล์ (ไฟล์เกมถูกต่อเป็นก้อนเดียว ตัวหลังจะทับตัวแรกเงียบ ๆ)
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
const dir = new URL("../game/src/parts/", import.meta.url);
test("ไม่มีฟังก์ชันชื่อซ้ำในเกม", () => {
  const seen = new Map(), dup = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".js") && !f.startsWith("00-")).sort())
    readFileSync(new URL(f, dir), "utf8").split("\n").forEach((l, i) => {
      const m = l.match(/^ {2}(?:async )?function\*? ([\w$]+)\(/); if (!m) return;
      const at = f + ":" + (i + 1); seen.has(m[1]) ? dup.push(m[1] + " " + seen.get(m[1]) + " ↔ " + at) : seen.set(m[1], at);
    });
  assert.deepEqual(dup, []);
});
test("ตัวอาคารร้านทุกหลังถูกวางลงเมือง และมินิเกมไม่ใช้ชื่อตัวแปรชนกับระบบกลาง", () => {
  const rd = (p) => readFileSync(new URL(readdirSync(dir).find((f) => f.startsWith(p)), dir), "utf8");
  assert.match(rd("59w"), /g\.userData\.prop = "shop";[^\n]*scene\.add\(g\)/);
  for (const f of readdirSync(dir).filter((f) => /^(59[h-o]|6\d)/.test(f))) { const s = readFileSync(new URL(f, dir), "utf8"); if (s.includes("ccsArcStart(")) assert.doesNotMatch(s, /\bA\.(last|padPrev|cfg|wrap|keys|scene|fx|bar|aim) = /, f); }
});
