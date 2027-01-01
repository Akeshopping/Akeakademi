# Eşik 2.2 renkleri: dört palet (Baskı Kırmızısı, Çini Mavisi, Sedir Yeşili, Safran) × açık/koyu. python3 renk.py > renkler.css   (kontrast yetmezse hata verir)
import sys
def L(h): f=lambda v:(v/12.92 if v<=.03928 else ((v+.055)/1.055)**2.4); r=[f(int(h[i:i+2],16)/255) for i in(1,3,5)]; return .2126*r[0]+.7152*r[1]+.0722*r[2]
def K(a,b): x,y=L(a),L(b); return (max(x,y)+.05)/(min(x,y)+.05)
rgb=lambda h:",".join(str(int(h[i:i+2],16)) for i in(1,3,5))
def kar(a,b,k): return "#"+"".join("%02X"%round(int(a[i:i+2],16)*(1-k)+int(b[i:i+2],16)*k) for i in(1,3,5))
# paper, card, sunk, raised, ink, ink2, ink3, line, line2, line-strong
A={"mercan":("#F5F5F3","#FDFDFC","#EAEAE7","#FFFFFF","#1C1B1A","#4F4D4A","#5F5C59","#D8D7D3","#E5E4E1","#83807B"),
   "lavanta":("#F2F4F7","#FCFDFE","#E5E9EE","#FFFFFF","#171B21","#47505C","#576070","#D2D9E1","#E0E6EC","#76818F"),
   "zumrut":("#F2F5F1","#FBFDFA","#E4E9E2","#FFFFFF","#191F1B","#48524B","#56625A","#D1D9D0","#DFE6DD","#76847A"),
   "bakir":("#F8F6EF","#FDFCF8","#ECE8DC","#FFFFFF","#201D16","#544E41","#655E4F","#DCD6C6","#E9E4D7","#887F6B")}
G={"mercan":("#151515","#1D1D1C","#252423","#2D2C2A","#EDECE9","#BCB9B4","#9F9B95","#383735","#2A2928","#7D7973"),
   "lavanta":("#11151B","#191E26","#20262F","#29303B","#E8ECF2","#B3BCC9","#95A0B0","#323B47","#252C36","#727E8F"),
   "zumrut":("#121714","#1A201C","#202823","#28312B","#E8EEE9","#B2BEB5","#96A49A","#323C35","#252D28","#728177"),
   "bakir":("#171512","#201D18","#28241D","#312C23","#F0ECE2","#C2BAA8","#A69D89","#3B362B","#2B2720","#83796A")}
AD={"mercan":("Baskı Kırmızısı","baski-kirmizisi"),"lavanta":("Çini Mavisi","cini-mavisi"),"zumrut":("Sedir Yeşili","sedir-yesili"),"bakir":("Safran","safran")}
# vurgu: küçük yazı ve simge (açık, koyu) · dolgu: ana düğme (renk, üstündeki yazı) · deko: ince çizim ve logo · ilerleme: çubuk dolgusu = ana düğme rengi
# 1 Ocak 2027: ana düğme ve ilerleme tonları güncellendi. Küçük yazıda 4,5 : 1 sağlamayan iki açık ton (Baskı Kırmızısı gömük zeminde, Safran her yerde) yazı için kullanılmaz; yazı önceki koyu tonda kalır.
V={"mercan":("#B92E1D","#FF8066"),"lavanta":("#205DCE","#76A8FF"),"zumrut":("#157448","#62D39A"),"bakir":("#875104","#FFC048")}
F={"mercan":(("#C6382B","#FFFFFF"),("#FF8066","#151515")),"lavanta":(("#205DCE","#FFFFFF"),("#76A8FF","#11151B")),"zumrut":(("#157448","#FFFFFF"),("#62D39A","#121714")),"bakir":(("#F4AB23","#241B06"),("#FFC048","#171512"))}
X={"mercan":("#C6382B","#FF8066"),"lavanta":("#205DCE","#76A8FF"),"zumrut":("#157448","#62D39A"),"bakir":("#B87A0A","#FFC048")}
# ilerleme çubuğunun kenarı: dolgu sayfayla 3 : 1 ayrışmıyorsa (yalnız açık Safran) koyu kenar çizgisi alır · seçili menü zemini: sayfa + bu oranda ana renk
KE={"mercan":("#C6382B","#FF8066"),"lavanta":("#205DCE","#76A8FF"),"zumrut":("#157448","#62D39A"),"bakir":("#875104","#FFC048")}
SE={"mercan":(.12,.17),"lavanta":(.13,.17),"zumrut":(.11,.15),"bakir":(.28,.15)}
S={"tr":("#75507F","#C5A3CF"),"mat":("#3A6088","#94B7DA"),"fen":("#2F6F61","#86C3B2"),"sos":("#7A5B1E","#D2B071"),"dil":("#97476A","#E0A0BD")}
D={"ok":("#3F6B4A","#93C09C"),"bad":("#97204F","#F29AB4"),"warn":("#7E4C08","#E2B46A")}
o=[]; kotu=[]
def den(ad,a,b,m):
    k=K(a,b); 
    if k<m: kotu.append(f"{ad}: {k:.2f} < {m}")
for p in A:
    for t,(pa,ca,su,ra,i1,i2,i3,l1,l2,ls) in (("a",A[p]),("k",G[p])):
        v=V[p][0 if t=="a" else 1]; on="#FFFFFF" if t=="a" else i1 if False else pa if t=="k" else "#FFFFFF"
        for z in (pa,ca,su): den(p+t+" ink2",i2,z,4.5); den(p+t+" ink3",i3,z,4.5); den(p+t+" vurgu",v,z,4.5); den(p+t+" ls",ls,z,3)
        den(p+t+" düğme",on,v,4.5); f,fu=F[p][t=="k"]; dk=X[p][t=="k"]; den(p+t+" dolgu yazısı",fu,f,4.5); den(p+t+" ilerleme",dk,pa,3); den(p+t+" ilerleme/kart",dk,ca,3)
        ke=KE[p][t=="k"]; se=kar(pa,f,SE[p][t=="k"])
        for z in (pa,ca,l1): den(p+t+" ilerleme kenarı",ke,z,3)
        den(p+t+" seçili menü yazısı",i1,se,7); den(p+t+" seçili menü ikinci yazı",i2,se,4.5); den(p+t+" seçili menü simgesi",v,se,4.5)
        for s in S: 
            for z in(pa,ca,kar(pa,S[s][t=="k"],.11 if t=="a" else .16)): den(p+t+" "+s,S[s][t=="k"],z,4.5)
        for s in D:
            for z in(pa,ca,kar(pa,D[s][t=="k"],.11 if t=="a" else .16)): den(p+t+" "+s,D[s][t=="k"],z,4.5)
        hv=kar(v,"#000000",.16) if t=="a" else kar(v,"#FFFFFF",.18); so=kar(pa,v,.10 if t=="a" else .15)
        x=[f"--paper:{pa}",f"--card:{ca}",f"--sunk:{su}",f"--raised:{ra}",f"--ink:{i1}",f"--ink2:{i2}",f"--ink3:{i3}",f"--line:{l1}",f"--line2:{l2}",f"--line-strong:{ls}",
           f"--coral:{v}",f"--coral-hover:color-mix(in srgb,var(--coral) {84 if t=='a' else 82}%,{'black' if t=='a' else 'white'})",f"--coral-deco:{dk}",f"--coral-light:{V[p][1]}",f"--coral-soft:color-mix(in srgb,var(--paper) {90 if t=='a' else 85}%,var(--coral))",f"--coral-ink:{v}",f"--on-coral:{'#FFFFFF' if t=='a' else 'var(--ink-fixed)'}","--coral-pale:color-mix(in srgb,var(--coral-light) 40%,white)",f"--coral-deco-rgb:{rgb(dk)}",f"--coral-light-rgb:{rgb(V[p][1])}",f"--ink-rgb:{rgb(i1)}",
           f"--dolgu:{f}",f"--dolgu-ust:{fu}",f"--ilerleme:{f}",f"--ilerleme-kenar:{ke}",f"--secili:color-mix(in srgb,var(--paper) {round(100-100*SE[p][t=='k'])}%,var(--dolgu))",f"--on-ink:{pa}","--on-pri:var(--on-coral)",f"--pencil:{i1}",f"--ink-fixed:{kar(G[p][0],'#000000',0)}",f"--ink-lift:{G[p][3]}",f"--d-card:{G[p][1]}",f"--d-sunk:{G[p][2]}",f"--on-dark:{G[p][4]}",f"--on-dark-2:{G[p][5]}",f"--on-dark-3:{G[p][6]}",f"--porcelain-fixed:{G[p][4]}",
           "--top-bg:color-mix(in srgb,var(--paper) 95%,transparent)","--glass:color-mix(in srgb,var(--card) 94%,transparent)",f"--glass-line:{l1}",f"--av-ink:{i1}",f"--av-ink2:{i2}",f"--av-ink3:{i3}",f"--av-line:{l1}",f"--av-line2:{l2}",f"--av-card:{ca}",f"--av-sunk:{su}",f"--av-vurgu:{v}","--av-vurgu-ust:var(--on-coral)","--aura:none","--wm:none",f"--ake-odak:{i1}",f"--sahne:{'#DDD8CC' if t=='a' else '#1B1A18'}"]
        for s in S: c=S[s][t=="k"]; x+= [f"--s-{s}:{c}",f"--s-{s}-bg:color-mix(in srgb,var(--paper) {89 if t=='a' else 84}%,var(--s-{s}))"]
        for s in D: c=D[s][t=="k"]; x+= [f"--{s}:{c}",f"--{s}-soft:color-mix(in srgb,var(--paper) {89 if t=='a' else 84}%,var(--{s}))"]+([f"--ok-ink:{c}"] if s=="ok" else [])
        sec=("html:root" if p=="mercan" else f'html:root[data-pal="{p}"]')+('[data-theme="dark"]' if t=="k" else ('' if p=="mercan" else ':not([data-theme="dark"])'))
        o.append(sec+"{"+";".join(x)+"}")
if kotu: print("\n".join(kotu),file=sys.stderr); sys.exit(1)
print("\n".join(o))
