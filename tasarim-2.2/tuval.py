# Eşik 2.2 · tasarım tuvalini üretir. python3 tuval.py <cikti> [adresler.json]
# Adres dosyası yoksa görseller yerel dosyaya bağlanır (önizleme).
import json, os, re, sys, datetime
KOK = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [KOK, KOK + "/logo"]
import ekranlar as E, stil as S
from logolar import *
CIK = sys.argv[1]; ADR = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else {}
YEREL = os.environ.get("GORSEL", KOK + "/gorsel")
JS = open(KOK + "/hareket.js").read()
CSS = {"avlu": S.AVLU, "kalem": S.KALEM, "salon": S.SALON}; AD = {"avlu": "Avlu", "kalem": "Kalem", "salon": "Okuma Salonu"}
FONT = {"avlu": "family=Hanken+Grotesk:wght@400..700", "kalem": "family=Archivo:wdth,wght@62..125,400..800", "salon": "family=Literata:opsz,wght@7..72,400..700&family=Source+Sans+3:wght@400..700"}
def gorsel(ad):
    if ad in ADR: return ADR[ad]
    return "file://" + next((f"{YEREL}/{ad}{u}" for u in (".webp", ".jpg", ".png") if os.path.exists(f"{YEREL}/{ad}{u}")), f"{YEREL}/{ad}.webp")
def bagla(h): return re.sub(r"@@([\w.-]+)@@", lambda m: gorsel(m[1]), h)
tahta, sira, notlar = {}, [], {}
def yaz(ad, baslik, w, h, govde, css, font, sayfa, x, y, betik=None, etk=False):
    fl = "".join(f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{f}&display=swap">' for f in font)
    betik = betik or "class Component extends DCLogic {\nrenderVals() { return {}; }\n}"
    s = f'''<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>{baslik}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{fl}
<style>
body{{margin:0}}
{css.strip()}
</style>
</helmet>
{bagla(govde)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
{bagla(betik)}
</script>
</body>
</html>
'''
    os.makedirs(CIK + "/project", exist_ok=True); open(f"{CIK}/project/{ad}.dc.html", "w").write(s)
    tahta[f"{ad}.dc.html"] = {"x": x, "y": y, "w": w, "h": h, "title": baslik, "page": sayfa, **({"is_interactive": True} if etk else {})}; sira.append(f"{ad}.dc.html")
def baslik(k, sayfa, x, y, t, w=1440): notlar[k] = {"x": x, "y": y, "text": t, "kind": "title1", "maxW": w, "page": sayfa}
def yapiskan(k, sayfa, x, y, t, w=420, renk="gray"): notlar[k] = {"x": x, "y": y, "w": w, "text": t, "page": sayfa, "fill": renk, "size": "m"}

# ---------- 1 · karşılaştırma ----------
KCSS = '.kr{box-sizing:border-box;width:1440px;height:2330px;background:#8B8B88;display:flex;flex-direction:column;gap:32px}.kr img{display:block}.kr .d{width:1440px;height:900px}.kr .t{display:flex;gap:39px;justify-content:space-between}.kr .t img{width:215px;height:466px;flex:1;object-fit:contain}'
KCSS = '.kr{width:1440px;height:2732px;background:#8B8B88;display:grid;row-gap:44px;align-content:start}.kr img{display:block}.kr .d{width:1440px;height:900px}.kr .t{display:grid;grid-template-columns:repeat(3,390px);justify-content:space-between}.kr .t img{width:390px;height:844px}'
for i, (k, t) in enumerate((("21", "Eşik 2.1, bugün"), ("avlu", "Yön 1, Avlu"), ("kalem", "Yön 2, Kalem"), ("salon", "Yön 3, Okuma Salonu"))):
    g = f'<div class="kr" style="width:1440px;height:2732px"><img class="d" src="@@g-{k}-ana-masa-acik@@" alt="{t}: ana sayfa, masaüstü"><img class="d" src="@@g-{k}-soru-masa-acik@@" alt="{t}: soru ekranı, masaüstü"><div class="t"><img src="@@g-{k}-ana-telefon-acik@@" alt="{t}: ana sayfa, telefon"><img src="@@g-{k}-soru-telefon-acik@@" alt="{t}: soru ekranı, telefon"><img src="@@g-{k}-ana-telefon-koyu@@" alt="{t}: ana sayfa, telefon, koyu tema"></div></div>'
    yaz("Main" if i == 0 else f"K-{k}", t, 1440, 2732, g, KCSS, [], "karsilastir", i * 1560, 0); baslik(f"kb{i}", "karsilastir", i * 1560, -260, t)

# ---------- 2-4 · yönler ----------
SW = {
 "avlu": ([("Zemin","#F2F2EF"),("Yüzey","#FCFCFA"),("Mürekkep","#1F1E1C"),("İkincil","#5F5C56"),("Çizgi","#DAD9D3"),("Kiremit","#A33A2A")], [("Zemin","#191816"),("Yüzey","#22201E"),("Mürekkep","#F0EEE9"),("İkincil","#B4AFA6"),("Çizgi","#393632"),("Kiremit","#E39178")],
   [("Mercan ve Mürekkep","#A33A2A","#fff"),("Zümrüt ve Krem","#1F6A50","#fff"),("Lavanta ve Gece","#5E4A86","#fff"),("Bakır ve Kömür","#8A5320","#fff")], [("Hanken Grotesk","Bütün arayüz ve sorular","")]),
 "kalem": ([("Kâğıt","#FFFFFF"),("Mürekkep","#121212"),("İkincil","#595959"),("Çizgi","#D6D6D6"),("İşaret","#FFDE3D")], [("Kâğıt","#141414"),("Mürekkep","#F5F5F3"),("İkincil","#ABABA7"),("Çizgi","#3A3A3A"),("İşaret","#F2CF35")],
   [("Mercan ve Mürekkep","#FFB4A2","#121212"),("Zümrüt ve Krem","#A3E6BE","#121212"),("Lavanta ve Gece","#D3C4FF","#121212"),("Bakır ve Kömür","#F2C48D","#121212")], [("Archivo","Tek aile; sayılarda dar ve kalın kesim","")]),
 "salon": ([("Zemin","#EDF0E9"),("Yüzey","#FAFBF7"),("Mürekkep","#18231D"),("İkincil","#4F5E55"),("Çizgi","#CDD5C9"),("Çam","#22513A")], [("Zemin","#101814"),("Yüzey","#18231D"),("Mürekkep","#ECF0E9"),("İkincil","#A8B6AC"),("Çizgi","#2D3B33"),("Çam","#A9CFB5")],
   [("Mercan ve Mürekkep","#8E3427","#fff"),("Zümrüt ve Krem","#22513A","#fff"),("Lavanta ve Gece","#4C3F78","#fff"),("Bakır ve Kömür","#7A4A1E","#fff")], [("Literata","Başlık ve soru metni","var(--s)"),("Source Sans 3","Arayüz","")])}
PCSS = '''.p{padding:56px 64px;display:grid;grid-template-columns:1fr 1fr;gap:48px 72px;align-content:start}.p h2{font-size:20px;margin:0 0 16px!important;padding:0!important;border:0!important}.p .s{display:grid;grid-template-columns:repeat(6,1fr);border:1px solid var(--c)}.p .s div{height:112px;padding:10px;display:flex;flex-direction:column;justify-content:flex-end;font-size:13px;line-height:1.3}.p .s b{font-size:14px}.p .y{font-size:15px;color:var(--m2);margin-top:4px}
.p .yb{font-size:52px;line-height:1.1;letter-spacing:-.02em;font-weight:600}.p .ys{font-size:20px;line-height:1.5;margin-top:12px}.p .pl{display:grid;grid-template-columns:1fr 1fr;gap:20px 32px}.p .pl div{display:flex;align-items:center;gap:16px}.p .pl i{display:inline-flex;align-items:center;justify-content:center;width:112px;height:44px;font-style:normal;font-weight:600;border-radius:var(--r)}'''
def lum(h):
    h = "#" + h[1] * 2 + h[2] * 2 + h[3] * 2 if len(h) == 4 else h
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; v=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in v]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def kont(a,b): a,b=sorted((lum(a),lum(b)),reverse=True); return (a+.05)/(b+.05)
def palet(y):
    ac, ko, pl, fo = SW[y]
    kare = lambda l: f'<div class="s" style="grid-template-columns:repeat({len(l)},1fr)">' + "".join(f'<div style="background:{h};color:{"#111" if lum(h)>.3 else "#fff"}"><b>{n}</b>{h}</div>' for n,h in l) + '</div>'
    f = "".join(f'<div style="{"font-family:"+st if st else ""}"><p class="yb">Çalışma planı 12/20</p><p class="ys">Iğdır’dan İğneada’ya öğün, şık, ağaç. 0123456789</p><p class="y" style="font-family:var(--f)">{n}. {a}.</p></div>' for n,a,st in fo)
    d = "".join(f'<div><i style="background:{r};color:{m}">{"Çöz" if y!="kalem" else "12/20"}</i><span>{n}</span></div>' for n,r,m in pl)
    st = f'style="width:1440px;height:640px"'
    return f'<div class="e {y} p" {st}><section><h2>Açık tema</h2>{kare(ac)}</section><section><h2>Koyu tema</h2>{kare(ko)}</section><section style="display:grid;gap:36px"><h2 style="margin-bottom:-20px!important">Yazı</h2>{f}</section><section><h2>Bugünkü dört palet bu yönde</h2><div class="pl">{d}</div><p class="y" style="margin-top:24px">{"Palet yalnız işaret kalemini değiştirir; sarı, yeni varsayılan önerisidir." if y=="kalem" else "Palet yalnız ana düğmeyi ve ilerlemeyi değiştirir."} Zemin, yazı ve ders renkleri sabit kalır.</p></section></div>'
for y in E.YON:
    sy = y; css = S.ORTAK + CSS[y]
    baslik(f"{y}b", sy, 0, -260, {"avlu": "Avlu: gün ışığı, ahşap, tek kiremit düğme", "kalem": "Kalem: beyaz kâğıt, siyah mürekkep, işaret kalemi", "salon": "Okuma Salonu: çam yeşili, kitap yazısı"}[y], 2820)
    yy = 0
    for e, en in ((0, "Ana sayfa"), (1, "Soru")):
        for k, kn in ((0, "açık"), (1, "koyu")):
            x = 0
            for d, dn in (("masa", "masaüstü"), ("tablet", "tablet"), ("telefon", "telefon")):
                w, h = E.OLCU[d]
                yaz(f"{y}-{'soru' if e else 'ana'}-{d}-{'koyu' if k else 'acik'}", f"{en}, {dn}, {kn}", w, h, f'<div class="e {y} {d}{" koyu" if k else ""} {"soru" if e else "ana"}" style="width:{w}px;height:{h}px">{E.YON[y][e](d, k)}</div>', css, [FONT[y]], sy, x, yy); x += w + 80
            yy += 1112 + 120
    yaz(f"{y}-renk-yazi", "Renk ve yazı", 1440, 640, palet(y), css + PCSS, [FONT[y]], sy, 2904, 0)

# ---------- 5 · logolar ----------
AHARF = '<svg viewBox="0 0 98 100" height="{h}" width="{w}" fill="currentColor" role="img" aria-label="AKE"><path d="M0 100 33 0h32l33 100H61V52a12 12 0 0 0-24 0v48z"/></svg>'
aharf = lambda h: AHARF.format(h=h, w=round(h*.98, 1))
LCSS = '''.l,.l *{box-sizing:border-box;margin:0;padding:0}.l{font-family:"Hanken Grotesk",sans-serif;background:#F2F2EF;color:#1F1E1C;--l2:#F2F2EF;font-size:16px}.l svg{display:block}.l p{color:#5F5C56;font-size:15px;margin-bottom:12px}.l .bir{height:360px;display:grid;grid-template-columns:1fr 1fr}.l .bir>div{display:grid;place-items:center}.l .bir>div+div{background:#191816;color:#F2F2EF;--l2:#191816}
.l .al{display:grid;grid-template-columns:repeat(12,1fr);gap:36px 40px;padding:44px 48px}.l .cb{height:64px;display:flex;align-items:center;gap:12px;padding:0 20px;background:#fff;--l2:#fff}.l .cb span{font-weight:600;font-size:18px}.l .cb em{margin-left:auto;font-style:normal;color:#5F5C56}.l .ik{display:flex;gap:20px;align-items:center}.l .ik div{width:104px;height:104px;border-radius:24px;display:grid;place-items:center;overflow:hidden}.l .sek{display:flex;align-items:center;gap:10px;background:#fff;height:44px;padding:0 16px;width:240px;font-size:14px;--l2:#fff}.l .bw{display:flex}.l .bw div{width:50%;height:104px;display:grid;place-items:center}.l .pr{width:104px;height:104px;border-radius:50%;display:grid;place-items:center;overflow:hidden}'''
def logo_tahta(ad, buyuk, kucuk, ikon, fav, yazili, r1, m1, l1, r2, m2, l2):
    ks = lambda r,m,l,ic: f'<div style="background:{r};color:{m};--l2:{l}">{ic}</div>'
    return f'''<div class="l" style="width:1440px;height:700px"><div class="bir"><div>{buyuk}</div><div>{buyuk}</div></div><div class="al">
<div style="grid-column:span 7"><p>Web üst menüsü</p><div class="cb">{kucuk}{yazili}<em>YKS’ye <b>174</b> gün</em></div></div>
<div style="grid-column:span 5"><p>Mobil üst çubuk</p><div class="cb" style="width:390px;background:#191816;color:#F2F2EF;--l2:#191816">{kucuk}<em style="color:#B4AFA6">YKS’ye <b style="color:#F2F2EF">174</b> gün</em></div></div>
<div style="grid-column:span 4"><p>Uygulama ikonu, açık ve koyu</p><div class="ik">{ks(r1,m1,l1,ikon)}{ks(r2,m2,l2,ikon)}</div></div>
<div style="grid-column:span 3"><p>Favicon, 48, 32 ve 16 piksel</p><div class="ik" style="gap:18px;height:52px">{fav(48)}{fav(32)}{fav(16)}</div><div class="sek">{fav(16)}AKE Akademi</div></div>
<div style="grid-column:span 3"><p>Siyah beyaz</p><div class="bw"><div style="background:#fff;color:#000;--l2:#fff">{kucuk}</div><div style="background:#000;color:#fff;--l2:#000">{kucuk}</div></div></div>
<div style="grid-column:span 2"><p>Sosyal medya</p><div class="pr" style="background:{r1};color:{m1};--l2:{l1}">{ikon}</div></div></div></div>'''
LG = [("monogram", "Monogram", logo_tahta("m", monogram(200), monogram(38), monogram(66), lambda h: monogram(h), "<span>Akademi</span>", "#22513A","#F2F2EF","#22513A","#101814","#A9CFB5","#101814"), "E’nin alt kolu uzayıp eşik oluyor; A ve K bu eşiğin üstünde duruyor."),
      ("yazi", "Yazı logosu", logo_tahta("y", yazi(130), yazi(24), aharf(58), aharf, '<span style="font-weight:500">Akademi</span>', "#FFDE3D","#121212","#FFDE3D","#121212","#FFDE3D","#121212"), "Harfler özel çizildi. A’nın içi bir kapı boşluğu; küçük alanlarda A tek başına kullanılıyor."),
      ("simge", "Marka simgesi", logo_tahta("s", simge(200), simge(38), simge(104), simge, "<span>AKE Akademi</span>", "#A33A2A","#A33A2A","#F6E3CF","#191816","#191816","#F3C79A"), "Aralanan kapı ve zemine düşen ışık. Işık, günlük hedef ilerledikçe genişleyebilir.")]
baslik("lb", "logolar", 0, -260, "Üç logo yaklaşımı", 2960)
for i, (k, t, g, n) in enumerate(LG): yaz(f"logo-{k}", t, 1440, 700, g, LCSS, [FONT["avlu"]], "logolar", i * 1520, 0); yapiskan(f"ln{i}", "logolar", i * 1520, 780, n, 520)
yapiskan("lson", "logolar", 0, 1020, "Logo ile tasarım yönü ayrı ayrı seçilebilir. Bugünkü logo, sen onaylayana kadar değişmez.", 520, "orange")

# ---------- 6 · hareket ----------
LP = {"monogram": (re.findall(r'd="([^"]+)"', MONO), 100, 100), "yazi": (re.findall(r'd="([^"]+)"', YAZI), 268, 100)}
sp = re.findall(r'd="([^"]+)"', SIMGE)
HCSS = '''.h,.h *{box-sizing:border-box;margin:0;padding:0}.h{position:relative;overflow:hidden;font-family:var(--f);font-size:16px}.h canvas{display:block;width:100%;height:100%}.h button{font:600 16px var(--f);min-height:44px;padding:0 18px;border:0;cursor:pointer;background:var(--b);color:var(--by)}.h .u{position:absolute;right:16px;top:20px}.h .a{position:absolute;left:0;right:0;bottom:28px;display:flex;justify-content:center;gap:10px}'''
def betik(kur, ek=""): return JS + "\nclass Component extends DCLogic {\ncomponentDidMount() { this.o = " + kur + "; this.o.oyna(); }\ncomponentWillUnmount() { if (this.o) this.o.dur(); }\nrenderVals() { return { cv: el => { if (el) this.cv = el; }, oyna: () => this.o.oyna(), atla: () => this.o.atla()" + ek + " }; }\n}"
def cerceve(w, h, cw, ch, y, etiket, b, by): return f'<div class="h" style="width:{w}px;height:{h}px;--f:{y};--b:{b};--by:{by}"><canvas width="{cw}" height="{ch}" ref="{{{{ cv }}}}" role="img" aria-label="{etiket}"></canvas><button type="button" class="u" onClick="{{{{ atla }}}}">Atla</button><div class="a"><button type="button" onClick="{{{{ oyna }}}}">Yeniden oynat</button></div></div>'
F1, F2, F3 = '&quot;Hanken Grotesk&quot;,sans-serif', 'Archivo,sans-serif', '&quot;Source Sans 3&quot;,sans-serif'
SUT, SAT, KARE = json.load(open(YEREL + "/dizi.json")) if os.path.exists(YEREL + "/dizi.json") else (8, 5, 40)
g1 = f'acilisGorsel(this.cv, "@@dizi-mese@@", {{ sure: 4200, kare: {KARE}, sutun: {SUT}, satir: {SAT}, zemin: "#F2F2EF", murekkep: "#1F1E1C", logoG: 100, logoY: 100, logo: {json.dumps([[sp[0], "#1F1E1C"], [sp[1], "#F2F2EF"]])} }})'
g3 = f'acilisGorsel(this.cv, "@@dizi-yesil@@", {{ sure: 4200, kare: {KARE}, sutun: {SUT}, satir: {SAT}, zemin: "#EDF0E9", murekkep: "#22513A", logoG: 100, logoY: 100, logo: {json.dumps([[p] for p in LP["monogram"][0]])} }})'
g2 = f'acilisCizim(this.cv, {{ zemin: "#FFFFFF", murekkep: "#121212", isik: "#FFDE3D", logo: {json.dumps([[p] for p in LP["yazi"][0]])} }})'
baslik("hb1", "hareket", 0, -260, "Açılış: Eşik Kapısı", 1800)
for i, (k, t, g, f, fo, b, by) in enumerate((("avlu", "Avlu, ahşap kapı", g1, F1, "avlu", "#1F1E1C", "#F2F2EF"), ("kalem", "Kalem, düz çizim", g2, F2, "kalem", "#121212", "#fff"), ("salon", "Okuma Salonu, yeşil kapı", g3, F3, "salon", "#22513A", "#fff"))):
    yaz(f"hareket-acilis-{k}", t, 390, 844, cerceve(390, 844, 780, 1688, f, "Eşik Kapısı açılış animasyonu", b, by), HCSS, [FONT[fo]], "hareket", i * 470, 0, betik(g), True)
yaz("hareket-bugun", "Eşik 2.1’deki açılıştan altı kare", 1500, 400, '<div style="width:1500px;height:400px;background:#28232C"><img src="@@kapi21@@" alt="Bugünkü açılış: karanlıkta parlayan kapı, boşlukta uçan kartlar ve ışıklı çizgiler" style="display:block;width:1500px;height:400px;object-fit:cover"></div>', "", [], "hareket", 1490, 0)
baslik("hb2", "hareket", 0, 1120, "Günlük hedef kapısı", 1800)
GCSS = HCSS + '''.g{display:grid;grid-template-columns:300px 1fr;align-items:stretch}.g .m{padding:36px 0 32px 36px;display:flex;flex-direction:column;align-items:flex-start;gap:10px}.g .m p{font-size:20px}.g .m b{font-size:80px;line-height:1;letter-spacing:-.04em;font-weight:600;font-variant-numeric:tabular-nums}.g .m div{margin-top:auto;display:flex;gap:10px}.g .m .ince{background:none;color:inherit;padding:0 6px}.g .k{position:relative;overflow:hidden}.g .k img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:100% 60%;transition:opacity .7s cubic-bezier(.2,.7,.2,1)}@media (prefers-reduced-motion:reduce){.g .k img{transition:none}}'''
ims = ["mese-p0","mese-p.2","mese-p.4","mese-gun","mese-p.8","mese-p1"]
gb = '''class Component extends DCLogic {
state = { n: 12 };
renderVals() {
  const n = this.state.n, k = n / 4, i = Math.floor(k), a = k - i, r = {};
  for (let j = 0; j < 6; j++) r["s" + j] = "opacity:" + (j <= i ? 1 : j === i + 1 ? a : 0);
  return { ...r, n: String(n), soz: n >= 20 ? "Hedefin tamam." : "Hedefine " + (20 - n) + " soru kaldı.", coz: () => this.setState({ n: Math.min(20, n + 1) }), bas: () => this.setState({ n: 0 }) };
}
}'''
govde = '<div class="h g" style="width:1240px;height:480px;--f:' + F1 + ';--b:#A33A2A;--by:#fff;background:#F2F2EF;color:#1F1E1C"><div class="m"><p><b>{{ n }}</b> / 20</p><p>{{ soz }}</p><div><button type="button" onClick="{{ coz }}">Soru çöz</button><button type="button" class="ince" onClick="{{ bas }}">Başa al</button></div></div><div class="k">' + "".join(f'<img src="@@{m}@@" alt="" style="{{{{ s{j} }}}}">' for j, m in enumerate(ims)) + '</div></div>'
yaz("hareket-hedef-avlu", "Avlu: her soru kapıyı biraz daha açar", 1240, 480, govde, GCSS, [FONT["avlu"]], "hareket", 0, 1380, gb, True)
baslik("hb3", "hareket", 0, 2120, "Dersler: çöz, tekrar et, geliş", 1800)
for i, (k, t, f, fo, c) in enumerate((("avlu", "Avlu", F1, "avlu", ("#F2F2EF","#1F1E1C","#B9B6AD","#A33A2A",'"Hanken Grotesk", sans-serif')), ("kalem", "Kalem", F2, "kalem", ("#FFFFFF","#121212","#B5B5B5","#FFDE3D","Archivo, sans-serif")), ("salon", "Okuma Salonu", F3, "salon", ("#EDF0E9","#22513A","#AEBBAF","#B98A3E","Literata, serif")))):
    kr = f"dersler(this.cv, {{ zemin: \"{c[0]}\", murekkep: \"{c[1]}\", cizgi: \"{c[2]}\", vurgu: \"{c[3]}\", soz: [\"Çöz\", \"Tekrar et\", \"Geliş\"], yazi: '{c[4]}' }})"
    yaz(f"hareket-ders-{k}", f"{t}: 120 soruluk deneme", 600, 660, cerceve(600, 660, 1200, 1320, f, "Yüz yirmi soru çözülür, boş kalanlar ayrılıp çalışılır, hepsi haftalara dizilip yükselir", c[1], "#fff").replace('class="u"', 'class="u" style="top:auto;bottom:24px;right:186px"').replace('class="a"', 'class="a" style="justify-content:flex-end;right:24px;bottom:24px"'), HCSS, [FONT[fo]], "hareket", i * 680, 2380, betik(kr), True)
yapiskan("hn1", "hareket", 1490, 480, "Yeni kapıda parçacık, parlak çizgi ve boş uzay yok. Kol iner, ağır kapı hızlı başlayıp yavaşlayarak açılır, gün ışığı zemine yayılır, kamera eşikten geçer. Atla düğmesi baştan görünür.", 620)
yapiskan("hn2", "hareket", 2120, 2380, "Dönen ders adlarının yerine: her kare bir soru. Boş kalanlar ayrılır, üzerinde çalışılır, sonra hepsi haftalara dizilip yükselir.", 480)
yapiskan("hn3", "hareket", 1320, 1380, "Kapının ilerleme işlevi aynı: 0’da kapalı, hedefte tam açık. Soru çöz’e bas.", 420)

PG = [("karsilastir","Karşılaştırma"),("avlu","1 Avlu"),("kalem","2 Kalem"),("salon","3 Okuma Salonu"),("logolar","Logolar"),("hareket","Hareket")]
json.dump({"v":3,"createdOnFiles":{"v":1,"at":datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")},"title":"Eşik 2.2 tasarım yönleri","launch":{"view":"canvas","page":"karsilastir"},"pages":[{"id":a,"name":b} for a,b in PG],"boards":tahta,"order":sira,"notes":notlar,"designSystems":[]}, open(CIK + "/project/canvas.json","w"), ensure_ascii=False, indent=1)
print(len(sira), "tahta")
for y in SW:
    a,k,p,_ = SW[y]; print(y, [round(kont(p1,m),1) for _,p1,m in p], "ikincil/zemin", round(kont(a[3 if y!="kalem" else 2][1],a[0][1]),1), round(kont(k[3 if y!="kalem" else 2][1],k[0][1]),1))
