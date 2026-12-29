# Blender çıktılarını sitenin kullandığı webp dosyalarına çevirir → icons/avlu/   python3 hazirla2.py [kaynak=/tmp/av]
import sys,os
from PIL import Image
A=sys.argv[1] if len(sys.argv)>1 else "/tmp/av"; C=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../icons/avlu"); top=0; eksik=[]
def gren(i):
    # webp, düz sıvada renk basamağı yapar; çok ince ve sabit bir gren bunu dağıtır (her karede aynı tohum: titremez)
    import numpy as np
    r=np.random.default_rng(3); a=np.asarray(i).astype("float32").copy(); h,w=a.shape[:2]; a[...,:3]+=r.normal(0,1.2,(h,w,1))+r.normal(0,1,(h//4+1,w//4+1,3)).repeat(4,0).repeat(4,1)[:h,:w]
    return Image.fromarray(np.clip(a,0,255).round().astype("uint8"),i.mode)
def ton(i):
    # gece sıvasına düşen lamba ışığı: çamur kahvesi yerine sıcak kehribar
    import numpy as np
    a=np.asarray(i).astype("float32")*np.array([1.62,1.38,1.2],"float32"); return Image.fromarray(np.clip(a,0,255).round().astype("uint8"),"RGB")
def yumusak(i):
    # kapı karesinin iki yanı duvara karışır: gece ışığı duvarda kesik çizgi yapmaz (sahne 3,8 m; söve dışı pay 0,7 m)
    import numpy as np
    a=np.asarray(i).copy(); w=i.width; n=round(w*.6/3.8); r=np.ones(w); t=np.linspace(0,1,n); r[:n]=t*t*(3-2*t); r[-n:]=r[:n][::-1]; a[...,3]=(a[...,3]*r).round().astype("uint8"); return Image.fromarray(a,"RGBA")
def yaz(src,ad,w,q,alfa=False,kes=None):
    global top
    for s in (src if isinstance(src,list) else [src]):
        if os.path.exists(f"{A}/{s}") and os.path.getsize(f"{A}/{s}"):
            i=Image.open(f"{A}/{s}").convert("RGBA" if alfa else "RGB"); i=i.crop(kes(i)) if kes else i; i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS); i=ton(i) if ad=='siva-isik-koyu' else i; i=i.point(lambda v:round(v*.88)) if ad.startswith('odak-') and ad.endswith('-koyu-1') else i; i=gren(i); i=yumusak(i) if ad.startswith('kapi-') else i; i.save(f"{C}/{ad}.webp",quality=q,method=6,alpha_quality=88); top+=os.path.getsize(f"{C}/{ad}.webp"); return
    eksik.append(ad)
for e,t in(("gun","acik"),("gece","koyu")):
    for k in range(24): yaz(f"{e}/kare-{round(k*29/23):02d}.png",f"kapi-{t}-{k:02d}",820,80,True)
    
    # avlu: zemin kameranın altında biter; açılışta kapıya yaklaşınca görünmesin diye son döşeme sırası aşağı doğru yumuşakça sürdürülür
    if os.path.exists(f"{A}/{e}b/avlu.png"):
        i=Image.open(f"{A}/{e}b/avlu.png").convert("RGB"); w,h=i.size; b=round(h*.722); u=round(h*.045); p=i.crop((0,b-u,w,b)).transpose(Image.FLIP_TOP_BOTTOM).resize((w,h-b),Image.BICUBIC); i.paste(p,(0,b)); os.makedirs(f"{A}/son",exist_ok=True); i.save(f"{A}/son/avlu-{e}.png")
    yaz(f"son/avlu-{e}.png",f"avlu-{t}",2000,86)
    # genis: x −8,1 … 3,3 (duvar −4,1 … 3,3; solu "genis" ile 0,7 m boyunca kaynaştırılır)
    g,d=f"{A}/{e}b/genis.png",f"{A}/{e}b/duvar.png"
    if os.path.exists(g) and os.path.exists(d):
        import numpy as np
        G,D=Image.open(g).convert("RGBA"),Image.open(d).convert("RGBA"); m=D.width/7.4; W=round(11.4*m); T=Image.new("RGBA",(W,D.height)); G=G.resize((round(5.1*m),D.height),Image.LANCZOS)
        a0,a1=round(4.0*m),round(5.1*m); gs=np.asarray(G,float)[:,a0:a1]; ds=np.asarray(D,float)[:,:a1-a0]; n=min(gs.shape[1],ds.shape[1]); kaz=ds[:,:n,:3].mean((0,1))/gs[:,:n,:3].mean((0,1)); Ga=np.asarray(G,float).copy(); Ga[...,:3]=np.clip(Ga[...,:3]*kaz,0,255); G=Image.fromarray(Ga.round().astype("uint8"),"RGBA")
        T.paste(G,(0,0)); f=np.zeros((D.height,D.width)); f[:]=255; r=round(.9*m); f[:,:r]=np.linspace(0,255,r); T.paste(D,(round(4.0*m),0),Image.fromarray(f.astype("uint8")));  # yumuşak geçiş; saydam açıklık aşağıda geri alınır
        al=np.full((D.height,W),255,"uint8"); x0=round(4.0*m); al[:,x0:x0+D.width]=np.asarray(D)[...,3]; T.putalpha(Image.fromarray(al));
        if e=="gun":   # sol uçtaki ışık düşüşü yumuşatılır: üstündeki ikincil yazı 4,5:1'in altına inmesin
            q=np.asarray(T).astype("float32"); s0=round(5.6*m); kol=np.convolve(np.pad(q[:round(D.height*.6),:s0,:3].mean((0,2)),200,mode="edge"),np.ones(401)/401,"valid")[:s0]; he=np.linspace(196,kol[-1],s0); q[:,:s0,:3]*=np.clip(he/kol,1,1.5)[None,:,None]; T=Image.fromarray(np.clip(q,0,255).astype("uint8"),"RGBA")
        os.makedirs(f"{A}/son",exist_ok=True); T.save(f"{A}/son/genis-{e}.png")
        yaz(f"son/genis-{e}.png",f"duvar-{t}",2700,84,True)
        # tanıtım: açık kapı, tek görüntü
        kk=Image.open(f"{A}/{e}/kare-29.png").convert("RGBA").resize((round(3.8*m),D.height),Image.LANCZOS); kk=yumusak(kk); S=Image.new("RGBA",(W,D.height)); S.paste(Image.open(f"{A}/son/avlu-{e}.png").convert("RGBA").resize(D.size),(x0,0)); S.alpha_composite(T); S.alpha_composite(kk,(x0+round(1.6*m),0)); S.convert("RGB").save(f"{A}/son/tanitim-{e}.png")
        yaz(f"son/tanitim-{e}.png",f"tanitim-{t}",2600,84); yaz(f"son/tanitim-{e}.png",f"tanitim-dikey-{t}",1100,84,kes=lambda i:i.crop((0,0,1,1)).size and (round((8.1-1.45)*i.width/11.4),0,round((8.1+1.35)*i.width/11.4),i.height))
    for s in("isik","golge"): yaz([f"acilis/siva-{s}-{e}.png",f"adene/siva-{s}-{e}.png"],f"siva-{s}-{t}",1400,84)
    yaz([f"acilis/masa-{e}.png",f"adene/masa-{e}.png"],f"masa-{t}",1300,72)
    for k in range(24): yaz([f"acilis/saat-{k:02d}-{e}.png",f"adene/saat-{min(3,k*4//24):02d}-{e}.png"],f"saat-{t}-{k:02d}",1300,72)
    for a in(0,1): yaz([f"odak/yatay-{e}-{a}.png"],f"odak-yatay-{t}-{a}",1700,86); yaz([f"odak/dikey-{e}-{a}.png"],f"odak-dikey-{t}-{a}",820,86)
print(round(top/1e6,2),"MB  eksik:",len(eksik),eksik[:6])
# duvara işlenen sabit kapı kaldırılır (çift kapı olmasın): tek_kapi.py
import subprocess; subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),"tek_kapi.py")],check=True)
