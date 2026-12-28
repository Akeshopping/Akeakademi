# Eşik 2.2 · üç yönün ana sayfa ve soru ekranları (açık/koyu × masaüstü/tablet/telefon). Çıktı: düz HTML parçaları.
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "logo"))
from logolar import monogram, yazi, simge
I = {k: f'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{v}</svg>' for k, v in {
 "ev": '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/>', "soru": '<path d="M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h7"/>', "deneme": '<circle cx="12" cy="13.5" r="7"/><path d="M12 9.8v3.7l2.4 1.6M9.8 3.5h4.4"/>',
 "ai": '<path d="M4 5h16v11H11l-4.5 4V16H4z"/>', "tekrar": '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L20 9.4M20 4.5v4.9h-4.9M19.5 12a7.5 7.5 0 0 1-13 5.1L4 14.6M4 19.5v-4.9h4.9"/>', "plan": '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7"/>',
 "gelisim": '<path d="M4 20h16M6.5 16.5v-4M12 16.5V9M17.5 16.5V5"/>', "lig": '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3.4 2.6-5.4 6-5.4s6 2 6 5.4M15.6 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.5c2.2.7 3.5 2.5 3.5 5"/>', "hesap": '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c0-3.8 3-6 7-6s7 2.2 7 6"/>',
 "ayar": '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', "ay": '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>', "gunes": '<circle cx="12" cy="12" r="3.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
 "geri": '<path d="M14.5 5.5 8 12l6.5 6.5"/>', "ileri": '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>', "bayrak": '<path d="M6 20.5V4h11l-2.4 4L17 12H6"/>', "ses": '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>', "kagit": '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>'}.items()}
NAV = [("ev","Ana sayfa"),("soru","Soru çöz"),("deneme","Denemeler"),("ai","AI öğretmen"),None,("tekrar","Tekrar"),("plan","Planım"),("gelisim","Gelişimim"),("lig","Arkadaş ligi")]
SEKME = [("ev","Ana sayfa"),("soru","Soru çöz"),("deneme","Deneme"),("ai","AI"),("menu","Menü")]
SIRADAKI = [("fen","Hareket","Fizik","10 soru"),("mat","Eşitsizlikler","Matematik","20 soru"),("tr","Cümlede anlam","Türkçe","25 soru")]
TEKRAR = [("mat","Kümeler",38),("tr","Paragraf",55),("kim","Mol kavramı",64)]
HAFTA = [("Pzt",26),("Sal",25),("Çar",24),("Per",23),("Cum",22),("Cmt",21),("Paz",12)]
SORU = ("Bir kitaplıktaki 48 kitabın bir kısmı roman, kalanı şiir kitabıdır. Roman sayısı, şiir kitabı sayısının 2 katından fazla, 3 katından azdır.", "Buna göre, şiir kitabı sayısı kaç farklı değer alabilir?", ["2","3","4","5","6"], 1)
DURUM = "dddbdd" + "a" + "i"*13   # d: çözüldü, b: boş, a: bu soru, i: ileride

def ic(k): return I[k]
def tus(etiket, k, ek=""): return f'<button class="ikon" type="button" aria-label="{etiket}">{ic(k)}</button>'
def tema_tus(koyu): return tus("Açık temaya geç" if koyu else "Koyu temaya geç", "gunes" if koyu else "ay")
def kalan(): return '<p class="kalan">YKS’ye <b>174</b> gün</p>'
def sekmeler(aktif=0): return '<nav class="sekme" aria-label="Ana gezinme">' + "".join(f'<a href="#" class="{"on" if i==aktif else ""}">{ic(k)}<span>{t}</span></a>' for i,(k,t) in enumerate(SEKME)) + '</nav>'
def yan(marka, aktif="ev", ikon=True):
    o=f'<nav class="yan" aria-label="Ana gezinme"><a href="#" class="marka">{marka}</a><div class="liste">'
    for x in NAV: o += '<span class="ara"></span>' if x is None else f'<a href="#" class="{"on" if x[0]==aktif else ""}" aria-label="{x[1]}">{ic(x[0]) if ikon else ""}<span>{x[1]}</span></a>'
    return o + f'</div><a href="#" class="ayr" aria-label="Ayarlar">{ic("ayar") if ikon else ""}<span>Ayarlar</span></a><a href="#" class="ben" aria-label="Hesabım: Deniz"><i>D</i><span>Deniz</span></a></nav>'
def harita(): return '<ol class="harita" aria-label="Sorular">' + "".join(f'<li class="{c}">{i+1}</li>' for i,c in enumerate(DURUM)) + '</ol>'
def satirlar(dugme="Çöz", saat=False):
    return "".join(f'<li><i class="ders {d}"></i><div><b>{t}</b><span>{s}, {n}</span></div>' + (f'<button type="button" class="ince">{dugme}</button>') + '</li>' for i,(d,t,s,n) in enumerate(SIRADAKI))
def tekrarlar(): return "".join(f'<li><i class="ders {d}"></i><b>{t}</b><span class="cubuk"><em style="width:{p}%"></em></span><span class="yuz">%{p}</span></li>' for d,t,p in TEKRAR)
def siklar(): return '<div class="siklar" role="radiogroup" aria-label="Seçenekler">' + "".join(f'<button type="button" role="radio" aria-checked="{"true" if i==SORU[3] else "false"}" class="{"sec" if i==SORU[3] else ""}"><i>{"ABCDE"[i]}</i><span>{s}</span></button>' for i,s in enumerate(SORU[2])) + '</div>'
def soru_metni(): return f'<div class="metin"><p>{SORU[0]}</p><p class="kok">{SORU[1]}</p></div>'
ALT = lambda: f'<div class="alt"><button type="button" class="ince">{ic("geri")}<span>Önceki</span></button><button type="button" class="ince">{ic("bayrak")}<span>İşaretle</span></button><button type="button" class="ince kagit">{ic("kagit")}<span>Sorular</span></button><button type="button" class="tus">Sonraki{ic("ileri")}</button></div>'
UST = lambda marka="": f'<header class="ust"><a href="#" class="ikon" aria-label="Testten çık">{ic("geri")}</a><p class="ad"><b>Eşitsizlikler</b><span>Matematik</span></p><p class="say"><b>7</b> / 20</p><p class="sure">12:40</p>{tus("Soruyu sesli oku","ses")}<button type="button" class="ince bitir">Bitir</button></header>'

# ---------- Yön 1 · Avlu ----------
def avlu_ana(d, k):
    img = "mese-gece" if k else "mese-gun"
    hero = f'<section class="kapi" aria-label="Günlük hedef"><img src="@@{img}@@" alt="Günlük hedef kapısı, yüzde 60 açık"><div><p class="buyuk"><b>12</b> / 20</p><p class="hedef">Hedefine 8 soru kaldı.</p><button type="button" class="tus">Devam et</button></div></section>'
    alt = f'<div class="iki"><section><h2>Sıradaki adım</h2><ul class="satir">{satirlar()}</ul></section><section><h2>Tekrar et</h2><ul class="tek">{tekrarlar()}</ul><p class="net"><span>Son deneme</span><b>64 net</b><span class="art">3 net arttı</span></p></section></div>'
    if d == "telefon": return f'<header class="tepe"><a href="#" class="marka">{simge(30)}</a>{kalan()}{tema_tus(k)}</header><main>{hero}{alt}</main>{sekmeler()}'
    return yan(f'{simge(34)}<span class="soz">AKE Akademi</span>') + f'<main><header class="tepe"><h1>Bugün</h1>{kalan()}{tema_tus(k)}</header>{hero}{alt}</main>'
def avlu_soru(d, k): return UST() + f'<main><article>{soru_metni()}{siklar()}</article>' + ("" if d=="telefon" else f'<aside>{harita()}</aside>') + f'</main>{ALT()}'

# ---------- Yön 2 · Kalem ----------
def duz_kapi(p=.6):   # düz çizim kapı: açıklık ve ışık, ilerlemeyle büyür
    import math
    a = math.radians(8+72*p); w=150; x0=70; x1=x0+w; ux=x0+w*math.cos(a); dy=46*math.sin(a)
    return f'<svg class="duzkapi" viewBox="0 0 360 330" role="img" aria-label="Günlük hedef kapısı, yüzde {round(p*100)} açık"><path class="isik" d="M{ux:.1f} 270H{x1}L{x1+90} 330H{ux-20:.1f}z"/><path class="isik" d="M{x0} 20H{x1}V270H{x0}z"/><path class="kanat" d="M{x0} 20 {ux:.1f} {20+dy*.55:.1f}V{270-dy*.0+dy*.55:.1f}L{x0} 270z"/><circle class="kol" cx="{ux-9:.1f}" cy="{152+dy*.55:.1f}" r="4"/><path class="cerceve" d="M{x0} 270V20H{x1}V270M0 270H{x0}M{x1} 270H360"/></svg>'
def kalem_ana(d, k):
    hero = f'<section class="hedefb" aria-label="Günlük hedef"><div><p class="dev"><mark>12</mark><span>/20</span></p><p class="hedef">Hedefine 8 soru kaldı.</p><button type="button" class="tus">Devam et</button></div>{duz_kapi()}</section>'
    hafta = '<ul class="hafta">' + "".join(f'<li class="{"on" if i==6 else ""}"><span>{g}</span><b>{n}</b></li>' for i,(g,n) in enumerate(HAFTA)) + '</ul>'
    alt = f'<div class="uc"><section><h2>Sıradaki adım</h2><ul class="satir">{satirlar()}</ul></section><section><h2>Tekrar et</h2><ul class="tek">{tekrarlar()}</ul></section><section><h2>Bu hafta</h2>{hafta}</section></div>'
    if d == "telefon": return f'<header class="tepe"><a href="#" class="marka">{yazi(18)}</a>{kalan()}{tema_tus(k)}</header><main>{hero}{alt}</main>{sekmeler()}'
    return yan(f'{yazi(24)}', ikon=(d=="tablet")) + f'<main><header class="tepe"><h1>Bugün</h1>{kalan()}{tema_tus(k)}</header>{hero}{alt}</main>'
def kalem_soru(d, k): return UST() + ("" if d=="telefon" else harita()) + f'<main><p class="no" aria-hidden="true">7</p><article>{soru_metni()}{siklar()}</article></main>{ALT()}'

# ---------- Yön 3 · Okuma Salonu ----------
def salon_ana(d, k):
    dik = "yesil-dik-gece" if k else "yesil-dik-gun"; yat = "yesil-gece" if k else "yesil-gun"
    kapi = f'<figure class="kapi"><img src="@@{yat if d!="masa" else dik}@@" alt="Günlük hedef kapısı, yüzde 60 açık"></figure>'
    ozet = '<section class="ozet" aria-label="Günlük hedef"><h1>Hedefine 8 soru kaldı.</h1><div class="cubuk genis"><em style="width:60%"></em></div><p class="sayi"><b>12</b> / 20 soru</p><button type="button" class="tus">Devam et</button></section>'
    prog = f'<section class="prog"><h2>Sıradaki adım</h2><ul class="satir">{satirlar()}</ul></section><section class="tekr"><h2>Tekrar et</h2><ul class="tek">{tekrarlar()}</ul></section>'
    if d == "telefon": return f'<header class="tepe"><a href="#" class="marka">{monogram(30)}</a>{kalan()}{tema_tus(k)}</header><main>{kapi}{ozet}{prog}</main>{sekmeler()}'
    return yan(f'{monogram(38)}<span class="soz">Akademi</span>') + f'<main><header class="tepe">{kalan()}{tema_tus(k)}</header>{kapi}<div class="sag">{ozet}{prog}</div></main>'
def salon_soru(d, k): return UST() + f'<main><article>{soru_metni()}{siklar()}</article>' + ("" if d=="telefon" else f'<aside><h2>Sorular</h2>{harita()}</aside>') + f'</main>{ALT()}'

YON = {"avlu": (avlu_ana, avlu_soru), "kalem": (kalem_ana, kalem_soru), "salon": (salon_ana, salon_soru)}
OLCU = {"masa": (1440, 900), "tablet": (834, 1112), "telefon": (390, 844)}
