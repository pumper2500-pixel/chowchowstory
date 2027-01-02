// เก็บเกมไว้ในเครื่อง เล่นได้แม้ไม่มีเน็ต (ยกเว้นฟอนต์) — เปลี่ยน VERSION เมื่ออัปเดตเกม
const VERSION = "Farm-v408-news-tower-low-tide";
const FILES = ["./ui/cmd_sitrest.webp","./squeak344.mp3","./ui/cmd_loaf343.webp","./ui/cmd_side343.webp","./ui/cmd_donut343.webp","./ui/cmd_up343.webp","./", "./manifest.webmanifest", "./credits/", "./icon-192.png", "./icon-512.png", "./sea_turtle_low_poly.glb", "./the-fall.glb.gz", "./cat-food.glb.gz", "./sashimi-plate.glb.gz", "./winter-props.glb.gz", "./salmon-steak.glb.gz", "./coastal/meadow-flowers.glb", "./coastal/harbor-porpoise.glb", "./coastal/dugong.glb", "./island/limestone.bin", "./island/isle.bin", "./toys/spikeball.glb", "./toys/croc.glb", "./toys/kong.glb", "./toys/pizzaset.glb"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== "ccs-cdn").map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // ไฟล์โมเดล/เพลงจาก Cloudflare (มี ?v=แฮช ไม่เปลี่ยนแล้ว) → ใช้ของในเครื่องก่อน ไม่ต้องโหลดซ้ำ + เล่นออฟไลน์ได้
  if (u.hostname === "chowchowstory-cdn.pumper2500.workers.dev" || u.hostname === "chowchowstory-cdn.pages.dev") {
    e.respondWith(caches.open("ccs-cdn").then((c) => c.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok && u.searchParams.has("v")) { c.put(e.request, r.clone()); c.keys().then((ks) => ks.forEach((k) => { const ku = new URL(k.url); if (ku.pathname === u.pathname && ku.search !== u.search) c.delete(k); })); } return r; }))));   // ลบไฟล์รุ่นเก่าชื่อเดียวกัน
    return;
  }
  if (u.origin !== location.origin) return;
  if (u.pathname.includes("/news/")) return;   // v408: คลิปข่าวโหลดแบบเป็นช่วง ๆ เก็บแคชไม่ได้ ปล่อยให้เบราว์เซอร์จัดการเอง
  // เครือข่ายก่อน ถ้าออฟไลน์ค่อยใช้ของในเครื่อง จะได้เวอร์ชันใหม่เสมอเมื่อมีเน็ต
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then((m) => m || caches.match("./"))));
});
