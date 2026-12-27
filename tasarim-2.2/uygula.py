# avlu.css + renkler + yazı tiplerini index.html'deki TEK stil sistemine (<style id="ake-ritmi">) işler. python3 tasarim-2.2/uygula.py
#  - ayrı <style> bloğu açmaz; bölüm "avlu:bas … avlu:son" işaretleri arasındadır, yeniden çalıştırınca yerine yazılır.
#  - avlu.css'te !important yalnız "bu kural eski kurala üstün gelsin" notudur: buradan özgüllüğe (:root:root:root) çevrilir, sayfaya !important olarak girmez.
#  - eski palet bloklarındaki, yeni palette karşılığı olan renkler silinir (aynı belirteç iki kez tanımlanmaz).
import re,subprocess,sys,os
K=os.path.dirname(os.path.abspath(__file__)); I=os.path.join(K,"..","index.html"); h=open(I,encoding="utf-8").read()
renk=subprocess.run([sys.executable,K+"/renk.py"],capture_output=True,text=True,check=True).stdout
yz="".join(f'@font-face{{font-family:"{a}";src:url(/icons/avlu/{f}.woff2) format("woff2");font-weight:{w};font-display:swap{e}}}\n' for a,f,w,e in(("AKE Arayüz","ake-arayuz","400 800",";size-adjust:107%"),("AKE Metin","ake-metin","400 700","")))
def bol(s,ay=","):
    o=[];d=0;b="";q=""
    for c in s:
        if q: b+=c; q="" if c==q else q; continue
        if c in "\"'": q=c
        if c in "([": d+=1
        if c in ")]": d-=1
        if c==ay and d==0: o.append(b); b=""
        else: b+=c
    return o+[b] if b.strip() else o
def ust(s):
    s=s.strip(); m=re.match(r"(html:root|:root|html)",s); R=":root:root:root"
    return (("html"+R) if m.group(1).startswith("html") else R)+s[m.end():] if m else R+" "+s
def cevir(css):
    css=re.sub(r"/\*.*?\*/",lambda m:"" ,css,flags=re.S); o=[];i=0
    while i<len(css):
        j=css.find("{",i)
        if j<0: break
        sec=css[i:j].strip(); d=1;k=j+1
        while d: d+={"{":1,"}":-1}.get(css[k],0); k+=1
        ic=css[j+1:k-1]; i=k
        if sec.startswith("@media") or sec.startswith("@container") or sec.startswith("@supports"): o.append(sec+"{"+cevir(ic)+"}"); continue
        dek=[x.strip() for x in bol(ic,";") if x.strip()]; a=[x for x in dek if "!important" not in x]; b=[x.replace("!important","").strip() for x in dek if "!important" in x]
        if a: o.append(sec+"{"+";".join(a)+"}")
        if b: o.append(",".join(ust(x) for x in bol(sec))+"{"+";".join(b)+"}")
    return "\n".join(o)
if '<style id="avlu">' in h: h=re.sub(r'<style id="avlu">.*?</style>\n',"",h,flags=re.S)
h=re.sub(r"/\* avlu:bas \*/.*?/\* avlu:son \*/\n","",h,flags=re.S)
# eski palet blokları
def oz(sec,css): m=re.search(re.escape(sec)+r"\{([^}]*)\}",css); return set(re.findall(r"(--[\w-]+):",m.group(1))) if m else set()
yeni={":root":oz("html:root",renk),':root[data-theme="dark"]':oz('html:root[data-theme="dark"]',renk)}
for p in("zumrut","lavanta","bakir"): yeni[f':root[data-pal="{p}"]:not([data-theme="dark"])']=yeni[":root"]; yeni[f':root[data-pal="{p}"][data-theme="dark"]']=yeni[":root"]
def temiz(m):
    css=m.group(2)
    def blok(b):
        s=re.sub(r"/\*.*?\*/","",b.group(1),flags=re.S).strip()
        if s not in yeni or b.group(2).count("#")<1: return b.group(0)
        d=[x for x in bol(re.sub(r"/\*.*?\*/","",b.group(2),flags=re.S),";")]; kal=[x for x in d if not((t:=re.sub(r"/\*.*?\*/","",x,flags=re.S).strip()) and t.split(":")[0].strip() in yeni[s])]
        return b.group(1)+"{"+";".join(kal)+"}"
    return m.group(1)+re.sub(r"(?m)^((?:\s|/\*[^{}]*?\*/)*:root[^{},]*)\{([^{}]*)\}",lambda b:blok(b) if re.sub(r"/\*.*?\*/","",b.group(1),flags=re.S).strip() in yeni else b.group(0),css)+m.group(3)
h=re.sub(r"(<style[^>]*>)(.*?)(</style>)",temiz,h,flags=re.S)
s="/* avlu:bas */\n/* ===== Eşik 2.2 · Avlu · kaynak: tasarim-2.2/avlu.css ve renk.py; elle değiştirme ===== */\n"+yz+renk+cevir(open(K+"/avlu.css",encoding="utf-8").read())+"\n/* avlu:son */\n"
i=h.index('<style id="ake-ritmi">'); j=h.index("</style>",i); h=h[:j]+s+h[j:]
open(I,"w",encoding="utf-8").write(h); print(len(s))
