# Eşik 2.2 · üç özgün logo. Hazır şablon, hazır simge ya da yazı tipi yok: bütün çizimler aşağıdaki ölçülerden üretilir.  python3 uret.py
import math,os,json
K=os.path.dirname(os.path.abspath(__file__)); F=lambda v:(f"{v:.2f}".rstrip("0").rstrip("."))
P=lambda p:"M"+"L".join(f"{F(x)} {F(y)}" for x,y in p)+"Z"
def kapi(a,h,d,x0=0,y0=0):          # sivri kemerli kapı silueti: yarı genişlik a, yükseklik h, kemer dikliği d
    R=a+d; ap=math.sqrt(R*R-d*d); yb=y0+h; o=yb-(h-ap); return f"M{F(x0)} {F(yb)}V{F(o)}A{F(R)} {F(R)} 0 0 1 {F(x0+a)} {F(y0)}A{F(R)} {F(R)} 0 0 1 {F(x0+2*a)} {F(o)}V{F(yb)}Z"
def isik(cx,yt,yb,wb,wt,k1,k2):      # kapıdan yere düşen ışık = A'nın içi; k1–k2 arası A'nın kolu
    g=lambda y:wt/2+(wb-wt)/2*(y-yt)/(yb-yt); q=lambda a,b:P([(cx-g(a),a),(cx+g(a),a),(cx+g(b),b),(cx-g(b),b)]); return q(yt,k1)+q(k2,yb)
def A(a=41,h=100,d=22,yt=29,wb=41,wt=5,k1=57,k2=69): return kapi(a,h,d)+isik(a,yt,h,wb,wt,k1,k2)
# Harflerin bütün boşlukları aynı ışık huzmesidir: dışa doğru hafif açılır, iç ucu künttür (sivri uç küçük boyutta kaybolur).
KB=lambda s=24,w=73,m=50:[[(0,0),(w,0),(w,100),(0,100)],[(s,0),(s+20,0),(s+7,m-11),(s,m-11)],[(s,100),(s+22,100),(s+7,m+12),(s,m+12)],[(w,11),(w,89),(s+24,m+4),(s+24,m-4)]]
EB=lambda k=24,w=57:[[(0,0),(w,0),(w,100),(0,100)],[(w,21),(w,39),(k,36),(k,25)],[(w,61),(w,79),(k,75),(k,64)]]
def yer(b,x,y,sx=1,sy=1): return "".join(P([(x+a*sx,y+c*sy) for a,c in q]) for q in b)
L={}
g=7.5; L["tas-ve-isik"]=dict(ad="Taş ve Işık",w=82+73+57+2*g,h=100,d=A()+yer(KB(),82+g,0)+yer(EB(),82+g+73+g,0)); L["tas-ve-isik-simge"]=dict(w=82,h=100,d=A())
L["tas-ve-isik-k"]=dict(w=82,h=100,d=A(yt=27,wb=46,wt=7,k1=56,k2=69))      # 24 px altı: ışık daha geniş
def yigin(w=104,ha=62,g=6,hb=46):    # A kapının üstü, K ve E alt taş sırası: üçü birlikte tek bir kapı
    a=w/2; kw=(w-g)*.54; ew=w-g-kw; R=a+13; ap=math.sqrt(R*R-13*13)*.98
    kemer=f"M0 {F(ha)}V{F(ap)}A{F(R)} {F(R)} 0 0 1 {F(a)} 0A{F(R)} {F(R)} 0 0 1 {F(w)} {F(ap)}V{F(ha)}Z"
    k=[[(0,0),(76,0),(76,100),(0,100)],[(26,0),(50,0),(31,37),(26,37)],[(26,100),(53,100),(31,65),(26,65)],[(76,14),(76,86),(47,54),(47,47)]]
    e=[[(0,0),(64,0),(64,100),(0,100)],[(64,20),(64,40),(27,33),(27,27)],[(64,60),(64,80),(27,73),(27,67)]]
    return kemer+isik(a,19,ha,42,4,37,45)+yer(k,0,ha+g,kw/76,hb/100)+yer(e,kw+g,ha+g,ew/64,hb/100),w,ha+g+hb
d,w,h=yigin(); L["kemer"]=dict(ad="Kemer",w=w,h=h,d=d); L["kemer-simge"]=L["kemer"]; L["kemer-k"]=L["tas-ve-isik-k"]
def bas(s,a=42,d=26): return kapi(a,100,d)+P(s)
L["basamak-simge"]=dict(ad="Basamak",w=84,h=100,d=bas([(14,100),(14,84),(32,84),(32,66),(50,66),(50,48),(70,48),(70,100)]))
L["basamak-k"]=dict(w=84,h=100,d=bas([(13,100),(13,82),(32,82),(32,62),(51,62),(51,42),(71,42),(71,100)]))
g=6.5; L["basamak"]=dict(ad="Basamak",w=84+2*(76+g)+8,h=100,d=L["basamak-simge"]["d"]) # yazılı hâli sitede AKE Arayüz ile dizilir
json.dump({k:{"w":round(v["w"],2),"h":round(v["h"],2),"d":v["d"]} for k,v in L.items() if k!="basamak"},open(K+"/cizimler.json","w"),separators=(",",":"))
VUR="#B92E1D"; KOYU="#1C1B1A"; ACIK="#F5F5F3"
def svg(k,renk="currentColor"): v=L[k]; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {F(v["w"])} {F(v["h"])}" fill="{renk}"><path fill-rule="evenodd" d="{v["d"]}"/></svg>'
def simge(k,zemin,renk,oran=.62,kose=0):   # kare uygulama simgesi (mağaza köşeyi kendi yuvarlar)
    v=L[k]; s=1024*oran/v["h"]; x=(1024-v["w"]*s)/2; y=(1024-v["h"]*s)/2; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" rx="{kose}" fill="{zemin}"/><path fill="{renk}" fill-rule="evenodd" transform="translate({F(x)} {F(y)}) scale({s:.4f})" d="{v["d"]}"/></svg>'
if __name__=="__main__":
    for k in L:
        if k!="basamak": open(f"{K}/{k}.svg","w").write(svg(k,KOYU))
    for k,o in(("tas-ve-isik",.62),("kemer",.64),("basamak",.62)):
        open(f"{K}/{k}-uygulama.svg","w").write(simge(k+"-simge",VUR,"#FFFFFF",o)); open(f"{K}/{k}-uygulama-koyu.svg","w").write(simge(k+"-simge","#161513","#E59A7C",o)); open(f"{K}/{k}-favicon.svg","w").write(simge(k+"-k",VUR,"#FFFFFF",.76,180))
