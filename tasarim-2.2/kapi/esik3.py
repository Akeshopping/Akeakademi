# Eşik Kapısı'nın katmanları (Blender/Cycles). Kapı hazır karelerle değil, tarayıcıda ve uygulamada gerçek perspektifle döndürülür; burada yalnız yüzeyler üretilir.
#   python3 esik3.py <gun|gece> <klasor> <px/m> <ornek> <is...>     is: duvar | zemin | avlu | kanat | dene:<0-1>
# Geometri avlu.py'dendir; farklar:
#   kemer taşı 25 cm derin, arkasında düz başlı ve 6 cm geniş bir yuva var (kemerli kanat dönerken taşa girmez) · kanadın arkası kapalı (tahta arası ışık sızmaz) · kol ayrı çizilir.
import sys,os
K_=os.path.dirname(os.path.abspath(__file__)); isik_,KL_,PM,SPP_,ISLER=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4],sys.argv[5:]
S=open(K_+"/avlu.py",encoding="utf-8").read()
def deg(a,b):
    global S
    assert S.count(a)==1,(S.count(a),a[:60]); S=S.replace(a,b)
KO=.25
deg('cu.extrude=KAL/2; o=bpy.data.objects.new("duvar",cu); o.rotation_euler=(math.pi/2,0,0); o.location=(0,KAL/2,0); koy(o,"siva",IC)',
'''cu.extrude=KO/2; o=bpy.data.objects.new("duvar",cu); o.rotation_euler=(math.pi/2,0,0); o.location=(0,KO/2,0); koy(o,"siva",IC)
ara_=[(5.2,0),(a+.06,0),(a+.06,2.62),(-a-.06,2.62),(-a-.06,0),(WX,0),(WX,UST),(5.2,UST)]; cu=bpy.data.curves.new("duvar2","CURVE"); cu.dimensions="2D"; cu.fill_mode="BOTH"; sp=cu.splines.new("POLY"); sp.points.add(len(ara_)-1)
for i,(x,z) in enumerate(ara_): sp.points[i].co=(x,z,0,1)
sp.use_cyclic_u=True; cu.extrude=(KAL-KO-.001)/2; o=bpy.data.objects.new("duvar2",cu); o.rotation_euler=(math.pi/2,0,0); o.location=(0,(KAL+KO+.001)/2,0); koy(o,"siva",IC)''')
i0=S.index("kt=.052; KY=.25; piv=[]"); i1=S.index("for grup in (IC,DIS,KAPI):")
S=S[:i0]+'''kt=.052; KY=KO+.004; piv=[]; PAY=.03
for s in (-1,1):
    pv=bpy.data.objects.new("mentese",None); sc.collection.objects.link(pv); pv.location=(s*(a+PAY),KY,0); piv.append(pv); w=a+PAY-.0025; n=6; e=w/n
    sir=lambda x0,x1,ek=0: [(-s*x,z) for x,z in [(x0,.032),(x1,.032)]+list(reversed([(x,kem(a+PAY-x,PAY)-ek) for x in [x0+(x1-x0)*i/8 for i in range(9)]]))]
    for j in range(n): prizma("tahta",sir(j*e+.0014,(j+1)*e-.0014),0,kt*.62,"kapi",KAPI,.0045,pv)
    prizma("arka",sir(.0015,w-.0005,.003),kt*.5,kt,"kapi",KAPI,0,pv)
'''+S[i1:]
exec(S[:S.index("for i in isler:")].replace("isik, KL, H, SPP, isler = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]","isik,KL,H,SPP,isler=isik_,KL_,100,int(SPP_),['genis']"))
HZ=1.45; gunes=so if isik=="gun" else bpy.data.objects["fener"]
# kapı açıklığını yalnız GÜNEŞ için kapatan görünmez levha: avlunun yansıyan ışığı içeri girer, doğrudan leke düşmez
lev=kutu("levha",-a-.3,a+.3,KAL+.06,KAL+.07,0,3,"siva",[],0); lev.visible_camera=False; lev.visible_diffuse=False; lev.visible_glossy=False; lev.visible_transmission=False
def pencere(x0,x1,z0,z1,pm):   # duvar düzlemindeki pencere (metre): kamera yeri hep aynı
    en,yk=x1-x0,z1-z0; sc.render.resolution_x=round(en*pm); sc.render.resolution_y=round(yk*pm); c.type="PERSP"; co.location=(0,-UZ,HZ); co.rotation_euler=(math.pi/2,0,0); g=max(en,yk); c.sensor_fit="HORIZONTAL" if en>=yk else "VERTICAL"; c.sensor_width=c.sensor_height=36; c.lens=36*UZ/g; c.shift_x=(x0+x1)/2/g; c.shift_y=((z0+z1)/2-HZ)/g
def kapi_gor(kamera,golge): [(setattr(o,"visible_camera",kamera),setattr(o,"visible_shadow",golge),setattr(o,"visible_diffuse",golge),setattr(o,"visible_glossy",golge)) for o in KAPI]
# avlunun döşemesi kapının önüne doğru sürer: yürürken duvar kadrajdan çıkınca altta boşluk kalmaz (yalnız "avlu" katmanında görünür)
ONE=[]; rs=random.Random(5); y=KAL+.05
for r in range(7):
    x=-4-((r*.37)%.9); dy=.55 if r%2 else .72
    while x<4: w=rs.choice((.7,.84,1.05)); kutu("avd",x+.003,x+w-.003,y-dy+.003,y-.003,-.06,rs.uniform(-.004,.002),"avd",ONE,.006); x+=w
    y-=dy
for o in ONE: o.hide_render=True
odalar=[bpy.data.objects[n] for n in("oda1","oda2") if n in bpy.data.objects]
for i in ISLER:
    ad,_,ar=i.partition(":"); sc.render.film_transparent=False; gorun(IC,True); gorun(DIS,True); lev.hide_render=True; yol=f"{KL}/{ad}.png"
    for o in IC+odalar: o.hide_render=False; o.visible_shadow=True
    for o in ONE: o.hide_render=True
    kur(1); kapi_gor(False,False)
    if ad=="duvar": lev.hide_render=False; gorun(DIS,False); pencere(-8.1,3.3,-.77,2.93,PM); ciz(yol)   # güneş lekesi yok; avlunun yansıyan ışığı var
    elif ad=="zemin": gorun(DIS,False); pencere(-3.2,1.5,-.77,.17,PM); ciz(yol)                       # güneş ya da lamba lekesiyle zemin
    elif ad=="avlu":
        gorun(IC,False)
        for o in IC: o.visible_shadow=False   # duvarın yansıttığı ışık kalır, gölgesi öndeki döşemeye düşmez
        for o in odalar: o.hide_render=True
        for o in ONE: o.hide_render=False
        pencere(-1.8,1.8,-.5,2.45,PM); ciz(yol)
    elif ad=="kanat":
        for ar in("k","a"):
            for s,pv,ek in zip((-1,1),piv,("sol","sag")):
                gorun(IC,False); gorun(DIS,False); kapi_gor(True,True); kur(0 if ar=="k" else 1); [setattr(o,"visible_camera",o.parent is pv) for o in KAPI]
                t=pv.rotation_euler[2]; yon=Vector((math.cos(t),math.sin(t),0))*(-s); nr=Vector((math.sin(t),-math.cos(t),0)); ort=Vector(pv.location)+yon*.415+Vector((0,0,1.28)); co.location=ort+nr*.45; co.rotation_euler=(-nr).to_track_quat("-Z","Y").to_euler()
                c.type="ORTHO"; c.shift_x=c.shift_y=0; c.clip_start=.01; c.sensor_fit="VERTICAL"; c.ortho_scale=2.56; sc.render.resolution_x=round(.83*PM); sc.render.resolution_y=round(2.56*PM); ciz(f"{KL}/kanat-{ar}-{ek}.png")
        c.type="PERSP"
    elif ad=="dene": kapi_gor(True,True); kur(float(ar)); pencere(-1.4,1.4,-.77,2.93,PM); ciz(f"{KL}/dene-{ar}.png")
