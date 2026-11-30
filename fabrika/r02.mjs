import fs from "node:fs";
import { sifirla, tumu } from "./lib.mjs";
sifirla();
await import("./yazim/r02-sayilar.mjs"); await import("./yazim/r02-problemler.mjs"); await import("./yazim/r02-paragraf.mjs");
const L = tumu().map(e => e.soru);
fs.mkdirSync("cikti", { recursive: true });
fs.writeFileSync("cikti/r02-zor60.json", JSON.stringify(L, null, 1));
const say = (f) => L.reduce((m, q) => (m[f(q)] = (m[f(q)] || 0) + 1, m), {});
console.log("toplam", L.length, JSON.stringify(say(q => q.s + "/" + q.t + "/d" + q.d)), "konum", JSON.stringify(say(q => "ABCDE"[q.a])));
