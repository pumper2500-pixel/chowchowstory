// v395: เหลือหน้าน้อง 7 แบบ (A–G) · เซฟเก่าที่เป็นหน้า H I J ต้องโหลดเป็นหน้า G โดยไม่พัง และส่วนอื่นในเซฟไม่เปลี่ยน
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
const dir = new URL("../game/src/parts/", import.meta.url);
const src = readFileSync(new URL(readdirSync(dir).find((f) => f.startsWith("50ka")), dir), "utf8");
const cut = src.slice(0, src.indexOf("  function chowCanPick("));
const mk = () => new Function("z", cut + "\nreturn { chowFaces, chowProfile, chowInit };")({});
test("หน้าน้องเหลือ A–G", () => {
  const { chowFaces } = mk();
  assert.deepEqual(chowFaces.map((r) => r[0]), ["A", "B", "C", "D", "E", "F", "G"]);
  assert.deepEqual(chowFaces[6][8], [1.9, .9, 0, 0]);   // หน้า G ได้ขนแก้มฟูแบบหน้า J เดิม
});
test("เซฟหน้า H I J โหลดเป็น G ส่วนอื่นไม่เปลี่ยน", () => {
  const { chowProfile, chowInit } = mk();
  for (const id of ["H", "I", "J"]) {
    const save = { chowFace: id, coat: "cream", chowInk: [10, 20, 30], money: 77 };
    chowInit(save, "load");
    assert.deepEqual(save, { chowFace: "G", coat: "cream", chowInk: [10, 20, 30], money: 77 });
    assert.equal(chowProfile(id)[0], "G");
  }
  for (const id of ["A", "B", "C", "D", "E", "F", "G"]) assert.equal(chowProfile(id)[0], id);
});
