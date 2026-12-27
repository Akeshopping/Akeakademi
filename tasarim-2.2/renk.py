# Eşik 2.2 renkleri: dört avlu malzemesi × açık/koyu. python3 renk.py > renkler.css   (kontrast yetmezse hata verir)
import sys
def L(h): f=lambda v:(v/12.92 if v<=.03928 else ((v+.055)/1.055)**2.4); r=[f(int(h[i:i+2],16)/255) for i in(1,3,5)]; return .2126*r[0]+.7152*r[1]+.0722*r[2]
def K(a,b): x,y=L(a),L(b); return (max(x,y)+.05)/(min(x,y)+.05)
rgb=lambda h:",".join(str(int(h[i:i+2],16)) for i in(1,3,5))
def kar(a,b,k): return "#"+"".join("%02X"%round(int(a[i:i+2],16)*(1-k)+int(b[i:i+2],16)*k) for i in(1,3,5))
# paper, card, sunk, raised, ink, ink2, ink3, line, line2, line-strong
A={"mercan":("#F4F2EC","#FBFAF6","#E9E6DD","#FFFFFF","#1F1E1B","#54514A","#645F57","#D9D5CA","#E5E2D9","#878275"),
   "zumrut":("#F1F3ED","#FAFBF7","#E4E8DF","#FFFFFF","#1B1F1C","#4C534D","#5B635C","#D2D8CD","#E0E5DB","#7B857C"),
   "lavanta":("#F3F1F1","#FBFAFA","#E8E5E6","#FFFFFF","#1F1D21","#534F57","#625D67","#D8D4D7","#E4E1E3","#847E89"),
   "bakir":("#F5F2E9","#FCFAF4","#EAE5D8","#FFFFFF","#201E19","#555045","#655F52","#DBD5C5","#E7E2D5","#888068")}
G={"mercan":("#161513","#1E1D1A","#252320","#2C2A26","#EFEBE2","#BFB9AC","#A39C8F","#383530","#2A2824","#7F7A6E"),
   "zumrut":("#121614","#1A1F1C","#202723","#28302B","#E9EDE6","#B4BDB4","#98A399","#323B35","#252C28","#74807A"),
   "lavanta":("#151418","#1D1C22","#242229","#2C2A33","#EDEAEF","#BBB6C4","#9F99AA","#383541","#292730","#7D778A"),
   "bakir":("#171410","#201C16","#27221B","#302A21","#F1EBDF","#C4BAA6","#A89D88","#3C352A","#2C2720","#857A66")}
V={"mercan":("#A23F28","#E59A7C"),"zumrut":("#1F6457","#86C7B5"),"lavanta":("#5F4C8A","#B9ABE4"),"bakir":("#855012","#DDAC6B")}
S={"tr":("#75507F","#C5A3CF"),"mat":("#3A6088","#94B7DA"),"fen":("#2F6F61","#86C3B2"),"sos":("#7A5B1E","#D2B071"),"dil":("#97476A","#E0A0BD")}
D={"ok":("#3F6B4A","#93C09C"),"bad":("#A02347","#F08FA8"),"warn":("#7E4C08","#E2B46A")}
o=[]; kotu=[]
def den(ad,a,b,m):
    k=K(a,b); 
    if k<m: kotu.append(f"{ad}: {k:.2f} < {m}")
for p in A:
    for t,(pa,ca,su,ra,i1,i2,i3,l1,l2,ls) in (("a",A[p]),("k",G[p])):
        v=V[p][0 if t=="a" else 1]; on="#FFFFFF" if t=="a" else i1 if False else pa if t=="k" else "#FFFFFF"
        for z in (pa,ca,su): den(p+t+" ink2",i2,z,4.5); den(p+t+" ink3",i3,z,4.5); den(p+t+" vurgu",v,z,4.5); den(p+t+" ls",ls,z,3)
        den(p+t+" düğme",on,v,4.5)
        for s in S: 
            for z in(pa,ca,kar(pa,S[s][t=="k"],.11 if t=="a" else .16)): den(p+t+" "+s,S[s][t=="k"],z,4.5)
        for s in D:
            for z in(pa,ca,kar(pa,D[s][t=="k"],.11 if t=="a" else .16)): den(p+t+" "+s,D[s][t=="k"],z,4.5)
        hv=kar(v,"#000000",.16) if t=="a" else kar(v,"#FFFFFF",.18); so=kar(pa,v,.10 if t=="a" else .15)
        x=[f"--paper:{pa}",f"--card:{ca}",f"--sunk:{su}",f"--raised:{ra}",f"--ink:{i1}",f"--ink2:{i2}",f"--ink3:{i3}",f"--line:{l1}",f"--line2:{l2}",f"--line-strong:{ls}",
           f"--coral:{v}",f"--coral-hover:color-mix(in srgb,var(--coral) {84 if t=='a' else 82}%,{'black' if t=='a' else 'white'})",f"--coral-deco:{v}",f"--coral-light:{V[p][1]}",f"--coral-soft:color-mix(in srgb,var(--paper) {90 if t=='a' else 85}%,var(--coral))",f"--coral-ink:{v}",f"--on-coral:{'#FFFFFF' if t=='a' else 'var(--ink-fixed)'}","--coral-pale:color-mix(in srgb,var(--coral-light) 40%,white)",f"--coral-deco-rgb:{rgb(v)}",f"--coral-light-rgb:{rgb(V[p][1])}",f"--ink-rgb:{rgb(i1)}",
           f"--on-ink:{pa}","--on-pri:var(--on-coral)",f"--pencil:{i1}",f"--ink-fixed:{kar(G[p][0],'#000000',0)}",f"--ink-lift:{G[p][3]}",f"--d-card:{G[p][1]}",f"--d-sunk:{G[p][2]}",f"--on-dark:{G[p][4]}",f"--on-dark-2:{G[p][5]}",f"--on-dark-3:{G[p][6]}",f"--porcelain-fixed:{G[p][4]}",
           "--top-bg:color-mix(in srgb,var(--paper) 95%,transparent)","--glass:color-mix(in srgb,var(--card) 94%,transparent)",f"--glass-line:{l1}",f"--av-ink:{i1}",f"--av-ink2:{i2}",f"--av-ink3:{i3}",f"--av-line:{l1}",f"--av-line2:{l2}",f"--av-card:{ca}",f"--av-sunk:{su}",f"--av-vurgu:{v}","--av-vurgu-ust:var(--on-coral)","--aura:none","--wm:none",f"--ake-odak:{i1}",f"--sahne:{'#DDD8CC' if t=='a' else '#1B1A18'}"]
        for s in S: c=S[s][t=="k"]; x+= [f"--s-{s}:{c}",f"--s-{s}-bg:color-mix(in srgb,var(--paper) {89 if t=='a' else 84}%,var(--s-{s}))"]
        for s in D: c=D[s][t=="k"]; x+= [f"--{s}:{c}",f"--{s}-soft:color-mix(in srgb,var(--paper) {89 if t=='a' else 84}%,var(--{s}))"]+([f"--ok-ink:{c}"] if s=="ok" else [])
        sec=("html:root" if p=="mercan" else f'html:root[data-pal="{p}"]')+('[data-theme="dark"]' if t=="k" else ('' if p=="mercan" else ':not([data-theme="dark"])'))
        o.append(sec+"{"+";".join(x)+"}")
if kotu: print("\n".join(kotu),file=sys.stderr); sys.exit(1)
print("\n".join(o))
