# Etkileşimli önizleme paketi: index.html'in kendisi + örnek sunucu + önizleme çubuğu.  python3 yap.py <hedef klasör>
# Çıkarılanlar: gömülü soru bankası (yerine 22 örnek soru), hizmet çalışanı, dış bağlantılar. Site kodu değişmez.
import sys,os,re,json,shutil
K=os.path.dirname(os.path.abspath(__file__)); KOK=os.path.join(K,"../.."); C=sys.argv[1]; shutil.rmtree(C,ignore_errors=True); os.makedirs(C)
h=open(KOK+"/index.html",encoding="utf-8").read()
def r(a,b,k=1):
    global h; assert h.count(a)==k,(h.count(a),a[:80]); h=h.replace(a,b)
i=h.index("\nconst BANK = [")+1; j=h.index("\n",i); h=h[:i]+"const BANK = [];"+h[j:]
h=re.sub(r'<link rel="(manifest|apple-touch-icon[^"]*|canonical)"[^>]*>\n',"",h); h=re.sub(r'<meta (property|name)="(og|twitter):[^>]*>\n',"",h); h=re.sub(r'<script type="application/ld\+json">.*?</script>\n',"",h); h=h.replace('<script src="/ayar.js"></script>\n',"")
h,n_=re.subn(r"const CLAUDE_PANELI = [^;\n]*;","const CLAUDE_PANELI = false;",h); assert n_==1
r('if ("serviceWorker" in navigator && (location.protocol','if (false && (location.protocol')
r("const logoTile = (id, cls) => ","const logoTile0 = (id, cls) => "); r("const WORDMARK = `<b class=\"wm\">AKE <span>Akademi</span></b>`;","const WORDMARK0 = `<b class=\"wm\">AKE <span>Akademi</span></b>`; window.__tile = logoTile0; window.__wm = WORDMARK0; window.__durum = () => S;\nconst logoTile = (id, cls) => window.__logoUygula ? window.__logoUygula(id, cls) : logoTile0(id, cls);")
h=h.replace("${WORDMARK}","${window.__wmUygula ? window.__wmUygula() : WORDMARK0}")
r("logo: LOGO_CIZIM,","logo: window.AKE_LOGO_CIZIM || LOGO_CIZIM,")
r('["klasik", "Önceki kapı", "3B, daha ağır"]','["klasik", "Önceki kapı", "önizlemede yok"]')
r("const avluGorsel = ad => `/icons/avlu/${ad}.webp`;","const avluGorsel = ad => window.AKE_GORSEL[ad];")
h=h.replace("/icons/","icons/").replace('"/acilis/','"acilis/').replace("url(icons/","url(icons/")
L=json.load(open(KOK+"/tasarim-2.2/logo-2/cizimler.json")); L["basamak-simge"]=L.get("basamak-simge")
o=open(K+"/ornek.js",encoding="utf-8").read()
h=h.replace("<head>","<head>\n<script>window.AKE_LOGOLAR="+json.dumps(L)+";\n"+o+"</script>\n<script src=\"gorsel.js\"></script>",1).replace("</body>","<script>"+open(K+"/kur.js",encoding="utf-8").read()+"</script>\n</body>",1)
h=re.sub(r"<title>[^<]*</title>","<title>AKE Akademi Eşik 2.2 önizleme</title>\n<meta name=\"claude:search\" content=\"AKE Akademi YKS çalışma sitesinin Eşik 2.2 Avlu tasarım önizlemesi. Örnek öğrenci ve örnek sorularla bütün ekranlar gezilir; tema, dört palet, üç logo adayı ve dört açılış animasyonu denenir. Kırık beyaz zemin, büyük sayılar, ahşap kapılı taş avlu.\">",h,count=1)
open(C+"/index.html","w",encoding="utf-8").write(h)
kul=set(re.findall(r"icons/[\w./-]+\.(?:webp|png|svg|woff2|ico)",h)); 
for f in kul:
    if os.path.exists(f"{KOK}/{f}"): os.makedirs(os.path.dirname(f"{C}/{f}"),exist_ok=True); shutil.copy(f"{KOK}/{f}",f"{C}/{f}")
import base64   # yalnız önizleme: görseller tek dosyada (yayımlanacak dosya sayısı az kalsın). Sitede ayrı ayrı ve gerektiğinde yüklenir.
G={f[:-5]:"data:image/webp;base64,"+base64.b64encode(open(f"{KOK}/icons/avlu/{f}","rb").read()).decode() for f in sorted(os.listdir(KOK+"/icons/avlu")) if f.endswith(".webp")}
open(C+"/gorsel.js","w").write("window.AKE_GORSEL="+json.dumps(G,separators=(",",":")).replace('","','",\n"')+";\n"); os.makedirs(C+"/acilis/avlu"); s=open(KOK+"/acilis/avlu/acilis.js",encoding="utf-8").read(); open(C+"/acilis/avlu/acilis.js","w",encoding="utf-8").write(s.replace('i.src = KOK + ad + ".webp"',"i.src = window.AKE_GORSEL[ad]"))
for f in("alternatifler.css","ritim-canli.css"): open(f"{C}/acilis/{f}","w").write(open(f"{KOK}/acilis/{f}",encoding="utf-8").read().replace("/acilis/",""))
t=sum(os.path.getsize(os.path.join(a,b)) for a,_,c in os.walk(C) for b in c); print(round(len(h)/1e6,2),"MB sayfa,",round(t/1e6,2),"MB toplam,",sum(len(c) for _,_,c in os.walk(C)),"dosya")
