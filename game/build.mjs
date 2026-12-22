// ประกอบเกมกลับเป็นไฟล์เดียว: game/ → public/farm/index.html
//   node game/build.mjs          build (ย่อโค้ด) แล้วเขียนทับ public/farm/index.html
//   node game/build.mjs --dev    ไม่ย่อโค้ด (ดีบักง่าย ไฟล์ใหญ่ขึ้น) — อย่า commit แบบนี้
// ต้องมี esbuild: npm i --no-save esbuild   (หรือ npx จะติดตั้งให้เอง)
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "public", "farm", "index.html");
const version = readFileSync(join(here, "..", "public", "farm", "sw.js"), "utf8").match(/Farm-v(\d+[a-z]?)/)?.[1];
if (!version) throw new Error("Missing game version in public/farm/sw.js");
const dev = process.argv.includes("--dev");

// 1) รูปไอคอน (window.__IMG) — ลำดับตาม img/_order.json, รูปใหม่ที่ไม่มีในรายการต่อท้ายตามชื่อ
const order = JSON.parse(readFileSync(join(here, "img", "_order.json"), "utf8"));
const files = readdirSync(join(here, "img")).filter((f) => /\.(png|jpe?g|webp)$/.test(f));
const all = [...order.filter((f) => files.includes(f)), ...files.filter((f) => !order.includes(f)).sort()];
const mime = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp" };
const img = {};
for (const f of all) {
  const ext = f.split(".").pop();
  img[f.replace(/\.[^.]+$/, "")] = `data:${mime[ext]};base64,${readFileSync(join(here, "img", f)).toString("base64")}`;
}

// 2) โค้ดเกม (Three.js r170 + ตัวเกม รวมอยู่ในไฟล์เดียว)
// v125: โค้ดแบ่งเป็นหลายไฟล์ตามระบบใน src/parts/ (ต่อกันตามลำดับชื่อไฟล์ = โค้ดเดิมทุกตัวอักษร)
//   ทุกไฟล์อยู่ใน scope เดียวกัน (IIFE เปิดใน 00 ปิดใน 90) จึงเรียกฟังก์ชันข้ามไฟล์ได้ตามปกติ
//   อย่าย้ายโค้ดข้ามไฟล์โดยไม่ดูลำดับ: var ที่มีค่าเริ่มต้นต้องถูกประกาศก่อนถูกใช้ตอนเริ่มเกม
const partsDir = join(here, "src", "parts");
const src = readdirSync(partsDir)
  .filter((f) => f.endsWith(".js"))
  .sort()
  .map((f) => readFileSync(join(partsDir, f), "utf8"))
  .join("");
const { code } = await transform(src, {
  loader: "js",
  minify: !dev,
  target: "es2020",
  charset: "ascii",
  legalComments: "none",
});
if (code.includes("</script")) throw new Error("โค้ดมีคำว่า </script ทำให้ HTML พัง");

// 3) ประกอบ
const html = readFileSync(join(here, "index.template.html"), "utf8")
  .replace("<!--VERSION-->", version)
  .replace("<!--STYLE-->", () => readFileSync(join(here, "style.css"), "utf8"))
  .replace("<!--IMG-->", () => `<script>window.__IMG=${JSON.stringify(img)}</script>`)
  // v190: รอฟอนต์ Mitr (ไทย+อังกฤษ ทุกน้ำหนัก) ก่อนเริ่มสร้างโลก — ป้ายร้าน/ป้ายในฉากวาดตัวอักษรลงภาพตอนเริ่มเกม
  //        ถ้าฟอนต์ยังไม่มาจะได้ฟอนต์สำรองของเครื่องติดถาวร (เช่นป้ายร้านปลาลุงทะเล) · รอไม่เกิน 3 วิ
  .replace("<!--MAIN-->", () =>
    `(function(){var go=function(){${code.trimEnd()}\n},d=0,run=function(){if(!d){d=1;go()}};` +
    `try{var f=document.fonts;Promise.all(["700 64px Mitr","600 64px Mitr","500 64px Mitr","400 64px Mitr"].map(function(s){return f.load(s,"\\u0e01\\u0e33\\u0e40\\u0e1b\\u0e25 ChowChow 0123")})).then(run,run);setTimeout(run,3000)}catch(e){run()}})();`);
writeFileSync(out, html);
console.log(`เขียน ${out} (${(html.length / 1e6).toFixed(2)} MB, รูป ${all.length}${dev ? ", โหมด dev" : ""})`);
console.log("อย่าลืม: เพิ่มเลข VERSION ใน public/farm/sw.js ก่อน commit");
