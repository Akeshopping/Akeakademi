# Eşik 2.2 · avlu kapısı (Blender/Cycles; tamamı kodla kurulur, dış doku ya da hazır model yok).
# python3 avlu.py <gun|gece> <klasor> <yukseklik> <ornek> <is> [is...]      is: avlu | duvar | kare:<ilk>-<son>/<N> | maske:<ilk>-<son>/<N> | dene:<0-1>
# Katmanlar: avlu = kapının ardı; kare = kapı çevresi (açıklık saydam); duvar = sabit duvar. Yaklaşma, katmanları ayrı büyüterek yapılır.
import bpy, sys, math, os, random
from mathutils import Vector
isik, KL, H, SPP, isler = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; os.makedirs(KL,exist_ok=True)
def hexc(h): return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5)))+(1,)
# ---------- malzeme: renk + iki ölçekli leke + ince kabartma; nesne başına küçük ton farkı
def mat(ad, renk, puruz=.7, leke=.06, olc=6, kab=.15, kabolc=60, metal=0, ahsap=None, tonf=.05, iki=None):
    m=bpy.data.materials.new(ad); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n["Principled BSDF"]
    b.inputs["Roughness"].default_value=puruz; b.inputs["Metallic"].default_value=metal
    tc=n.new("ShaderNodeTexCoord"); oi=n.new("ShaderNodeObjectInfo"); mp=n.new("ShaderNodeMapping"); l.new(tc.outputs["Object"],mp.inputs["Vector"])
    cb=n.new("ShaderNodeCombineXYZ"); s=n.new("ShaderNodeMath"); s.operation="MULTIPLY"; s.inputs[1].default_value=53; l.new(oi.outputs["Random"],s.inputs[0]); [l.new(s.outputs[0],cb.inputs[i]) for i in range(3)]; l.new(cb.outputs[0],mp.inputs["Location"])
    if ahsap: v=[olc*6]*3; v[ahsap-1]=olc*.42; mp.inputs["Scale"].default_value=v
    def gur(o,d,r,dis=0): x=n.new("ShaderNodeTexNoise"); x.inputs["Scale"].default_value=o; x.inputs["Detail"].default_value=d; x.inputs["Roughness"].default_value=r; x.inputs["Distortion"].default_value=dis; l.new(mp.outputs[0],x.inputs["Vector"]); return x.outputs["Fac"]
    def ara(f,a,b_,lo=.3,hi=.7): x=n.new("ShaderNodeMapRange"); x.inputs["From Min"].default_value=lo; x.inputs["From Max"].default_value=hi; x.inputs["To Min"].default_value=a; x.inputs["To Max"].default_value=b_; l.new(f,x.inputs[0]); return x.outputs[0]
    buyuk=gur(1.4 if ahsap else olc,6,.62,.6 if ahsap else .2)
    if iki: r=n.new("ShaderNodeValToRGB"); e=r.color_ramp.elements; e[0].position=.32; e[0].color=hexc(iki[0]); e[1].position=.7; e[1].color=hexc(iki[1]); k=e.new(.5); k.color=hexc(renk); l.new(buyuk,r.inputs[0]); taban=r.outputs[0]
    else: rg=n.new("ShaderNodeRGB"); rg.outputs[0].default_value=hexc(renk); taban=rg.outputs[0]
    hv=n.new("ShaderNodeHueSaturation"); l.new(taban,hv.inputs["Color"]); t=n.new("ShaderNodeMath"); t.operation="MULTIPLY"; l.new(ara(buyuk,1-leke,1+leke*.6),t.inputs[0]); l.new(ara(oi.outputs["Random"],1-tonf,1+tonf,0,1),t.inputs[1]); l.new(t.outputs[0],hv.inputs["Value"]); l.new(hv.outputs[0],b.inputs["Base Color"])
    bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=kab; bp.inputs["Distance"].default_value=.004; l.new(gur(kabolc if not ahsap else 5,8,.7),bp.inputs["Height"]); l.new(bp.outputs[0],b.inputs["Normal"])
    l.new(ara(buyuk,min(1,puruz+.08),puruz-.06),b.inputs["Roughness"]); return m
M=dict(
 siva=mat("siva","#E8E4DA",.94,.035,2.2,.22,46), tas=mat("tas","#CFC6B4",.8,.07,7,.3,80,tonf=.07,iki=("#BDB29E","#DBD3C3")), esik=mat("esik","#8E877B",.5,.08,9,.14,70),
 dos=mat("dos","#B9B0A0",.52,.07,5,.12,60,tonf=.06,iki=("#A99F8E","#C7BFB0")), derz=mat("derz","#8D8575",.95,.05,20),
 kapi=mat("kapi","#8C5F3A",.55,.05,1,.14,60,ahsap=3,tonf=.10,iki=("#5E3B22","#AE7E50")), demir=mat("demir","#6A4E33",.34,.08,30,.08,90,metal=1),
 avd=mat("avd","#D2C7B2",.8,.08,4,.2,50,tonf=.07,iki=("#C2B69F","#DDD4C2")), dis=mat("dis","#BF6B50",.93,.07,1.6,.35,30,iki=("#B05D44","#CB7B60")), tac=mat("tac","#D8CFBF",.85,.06,8,.2,60),
 gol=mat("gol","#6E3526",.95), govde=mat("govde","#6B5C4B",.9,.15,14,.9,24), yap=mat("yap","#728058",.85,.1,40,tonf=0), saksi=mat("saksi","#CBBFA9",.75,.07,10,.2,60), toprak=mat("toprak","#5B4A3A",1))
b=M["yap"].node_tree.nodes["Principled BSDF"]; b.inputs["Specular IOR Level"].default_value=.12
IC=[]; DIS=[]; KAPI=[]
def koy(o,m,grup,pah=0,ust=None):
    if o.name not in sc.collection.objects: sc.collection.objects.link(o)
    o.data.materials.append(M[m]); grup.append(o); o["m"]=m
    if pah: q=o.modifiers.new("b","BEVEL"); q.width=pah; q.segments=2; q.limit_method="ANGLE"; q.angle_limit=.6
    if ust: o.parent=ust
    return o
def prizma(ad,p,y0,y1,m,grup,pah=.004,ust=None):   # p: (x,z) çokgeni, saat yönünün tersine
    n=len(p); v=[(x,y0,z) for x,z in p]+[(x,y1,z) for x,z in p]; f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[i,i+n,(i+1)%n+n,(i+1)%n] for i in range(n)]
    me=bpy.data.meshes.new(ad); me.from_pydata(v,[],f); me.validate(); me.update()
    o=bpy.data.objects.new(ad,me); bpy.context.view_layer.update(); import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); return koy(o,m,grup,pah,ust)
kutu=lambda ad,x0,x1,y0,y1,z0,z1,m,grup,pah=.004,ust=None: prizma(ad,[(x0,z0),(x1,z0),(x1,z1),(x0,z1)],y0,y1,m,grup,pah,ust)
# ---------- sivri kemer: yarı genişlik a, üzengi zs, merkez kayması d
a,zs,d=.80,1.56,.13; KAL=.46
def kem(x,ek=0): x=abs(x); R=a+d+ek; return zs+math.sqrt(max(0,R*R-(x+d)**2))
tepe=kem(0)
def yay(ek,n=26):   # sağ üzengiden tepeye, sonra sola
    R=a+d+ek; t1=math.acos(d/R); s=[(R*math.cos(t1*i/n)-d, zs+R*math.sin(t1*i/n)) for i in range(n+1)]; return s+[(-x,z) for x,z in reversed(s[:-1])]
# duvar: kemer açıklığı çevresinde dilimler (kusursuz düz yüz, ek yeri yok)
yc=yay(0); UST=4.2; GEN="genis" in isler; WX=-11 if GEN else -6.4   # genis: duvarın sola uzayan bölümü (geniş ekranlar)
dis_=[(5.2,0),(a,0)]+yc+[(-a,0),(WX,0),(WX,UST),(5.2,UST)]
cu=bpy.data.curves.new("duvar","CURVE"); cu.dimensions="2D"; cu.fill_mode="BOTH"; sp=cu.splines.new("POLY"); sp.points.add(len(dis_)-1)
for i,(x,z) in enumerate(dis_): sp.points[i].co=(x,z,0,1)
sp.use_cyclic_u=True; cu.extrude=KAL/2; o=bpy.data.objects.new("duvar",cu); o.rotation_euler=(math.pi/2,0,0); o.location=(0,KAL/2,0); koy(o,"siva",IC)
# taş söve ve kemer taşları: ayrı taşlar, ince derz
G=.13; OY=-.014
z=.0; hs=[.52,.52,.52]
for s in (-1,1):
    z=0
    for h in hs: x0,x1=sorted((s*a,s*(a+G))); x0,x1=(x0-.008,x1) if s>0 else (x0,x1+.008); kutu("sove",x0,x1,OY,.22,z+.0012,z+h-.0012,"tas",IC,.004); z+=h
R0,R1=a+d-.008,a+d+G; t1=math.acos(d/R0); N=4
def nok(R,t,s): return (s*(R*math.cos(t)-d), zs+R*math.sin(t))
for s in (-1,1):
    for i in range(N):
        g=.0013/R0; t0,t2=t1*i/N+g,t1*(i+1)/N-(g if i<N-1 else 0); k=5
        ic=[nok(R0,t0+(t2-t0)*j/k,s) for j in range(k+1)]
        if i==N-1: dg=[(s*.0012,ic[-1][1])]; ust=[(s*.0012, zs+math.sqrt(R1*R1-d*d)+.02)]; dst=[nok(R1,t0+(math.acos((d)/R1)-t0)*j/k,s) for j in range(k,-1,-1)]; p=ic[:-1]+dg+ust+dst[1:]
        else: p=ic+[nok(R1,t0+(t2-t0)*j/k,s) for j in range(k,-1,-1)]
        prizma("kemer",p,OY,.22,"tas",IC,.004)
kutu("esik",-a+.001,a-.001,-.20,KAL+.05,-.02,.028,"esik",IC,.008)
# iç zemin: iri kireçtaşı döşeme
kutu("derz",WX,5.2,-9,KAL,-.08,-.007,"derz",IC,0)
y=-.205
for r in range(11):
    dy=.62; x=-6.4-((r*.37)%1.0)
    while x<5.2: w=random.choice((.86,1.02,1.2)); kutu("dos",x+.0022,x+w-.0022,y-dy+.0022,y-.0022,-.05,0,"dos",IC,.0035); x+=w
    y-=dy
if GEN:   # sahnenin rastgele sırasını bozmadan, soldaki taşlar ayrı diziyle eklenir
    rs=random.Random(3); y=-.205
    for r in range(11):
        x=-6.4-((r*.37)%1.0)
        while x>WX: w=rs.choice((.86,1.02,1.2)); durum=random.getstate(); kutu("dos",x-w+.0022,x-.0022,y-.62+.0022,y-.0022,-.05,0,"dos",IC,.0035); random.setstate(durum); x-=w
        y-=.62
for q in ((WX,WX+.1,-9,0),(5.1,5.2,-9,0),(WX,5.2,-9.1,-9)): kutu("oda",q[0],q[1],q[2],q[3],0,UST,"siva",IC,0)
kutu("tavan",WX,5.2,-9,0,UST,UST+.1,"siva",IC,0)
# ---------- avlu
kutu("avderz",-8,8,KAL+.05,14,-.1,-.012,"derz",DIS,0); y=KAL+.055
for r in range(14):
    x=-7-((r*.41)%.9); dy=.55 if r%2 else .72
    while x<7: w=random.choice((.7,.84,1.05)); kutu("avd",x+.003,x+w-.003,y+.003,y+dy-.003,-.06,random.uniform(-.004,.002),"avd",DIS,.006); x+=w
    y+=dy
YD=7.4; HD=2.75
# arka duvar: iki sivri niş
def nis(cx,ay,zz,dd=.2):
    R=ay+dd; t=math.acos(dd/R); s=[(cx+R*math.cos(t*i/14)-dd, zz+R*math.sin(t*i/14)) for i in range(15)]; return [(cx+ay,.42)]+s+[(2*cx-x,z) for x,z in reversed(s[:-1])]+[(cx-ay,.42)]
cu=bpy.data.curves.new("arka","CURVE"); cu.dimensions="2D"; cu.fill_mode="BOTH"
for p in ([(-8,0),(8,0),(8,HD),(-8,HD)],nis(-1.55,.52,1.25),nis(0.05,.52,1.25),nis(1.65,.52,1.25),nis(3.25,.52,1.25),nis(-3.15,.52,1.25)):
    sp=cu.splines.new("POLY"); sp.points.add(len(p)-1); sp.use_cyclic_u=True
    for i,(x,z) in enumerate(p): sp.points[i].co=(x,z,0,1)
cu.extrude=.16; o=bpy.data.objects.new("arka",cu); o.rotation_euler=(math.pi/2,0,0); o.location=(0,YD+.16,0); koy(o,"dis",DIS)
kutu("nisar",-8,8,YD+.30,YD+.4,0,HD,"dis",DIS,0); kutu("tac",-8,8,YD-.05,YD+.45,HD,HD+.09,"tac",DIS,.012); kutu("sekiu",-8,8,YD-.42,YD,.0,.42,"tac",DIS,.014)
kutu("yan",-4.4,-4.1,KAL,14,0,HD,"dis",DIS,0); kutu("yant",-4.45,-4.05,KAL,14,HD,HD+.09,"tac",DIS,.01); kutu("yan2",4.6,4.9,KAL,14,0,HD,"dis",DIS,0)
# zeytin ağacı: eğri gövde, dallar, tek tek yapraklar
import bmesh
tx,ty=-.92,5.0
bpy.ops.mesh.primitive_cylinder_add(radius=.52,depth=.40,location=(tx,ty,.20),vertices=64); o=bpy.context.object; o.name="saksi"; koy(o,"saksi",DIS,.02); bpy.ops.mesh.primitive_cylinder_add(radius=.45,depth=.02,location=(tx,ty,.395),vertices=48); koy(bpy.context.object,"toprak",DIS)
uc=[]
def dal(p,yon,boy,r,der):
    cu=bpy.data.curves.new("dal","CURVE"); cu.dimensions="3D"; cu.bevel_depth=1; cu.bevel_resolution=3; sp=cu.splines.new("POLY"); n=7; sp.points.add(n); q=Vector(p); v=Vector(yon).normalized(); son=[]
    for i in range(n+1): sp.points[i].co=(*q,1); sp.points[i].radius=r*(1-.55*i/n); son.append(q.copy()); v=(v+Vector((random.uniform(-.16,.16),random.uniform(-.16,.16),random.uniform(-.05,.12)))).normalized(); q=q+v*boy/n
    koy(bpy.data.objects.new("dal",cu),"govde",DIS)
    if der==0: uc.extend(son[2:]); return
    for k in range(4 if der==2 else 4): i=random.randint(3 if der==2 else 2,n); dal(son[i],v+Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.1,.7))),boy*random.uniform(.5,.72),r*.45,der-1)
    uc.extend(son[5:] if der==1 else [])
dal((tx,ty,.38),(.10,-.02,1),1.35,.062,2)
def yaprak(noktalar,adet,yay_,ad,boy=.062):
    bm=bmesh.new()
    for i in range(adet):
        c=Vector(random.choice(noktalar))+Vector((random.gauss(0,yay_),random.gauss(0,yay_),random.gauss(0,yay_*.8))); u=Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-.6,.8))).normalized(); w=u.cross(Vector((random.uniform(-1,1),random.uniform(-1,1),random.uniform(-1,1)))).normalized(); L=boy*random.uniform(.7,1.25); g=L*.17
        bm.faces.new([bm.verts.new(c+q) for q in (-u*L/2, w*g, u*L/2, -w*g)])
    me=bpy.data.meshes.new(ad); bm.to_mesh(me); bm.free(); return koy(bpy.data.objects.new(ad,me),"yap",DIS)
yaprak(uc,15000,.105,"yap")
# kadrajda görünmeyen dal: içeri düşen ışığı kırar
g=yaprak([(random.uniform(-1.6,.1),random.uniform(3.2,4.4),random.uniform(3.9,5.2)) for _ in range(46)],5200,.16,"golge",.10); g.visible_camera=False
# ---------- kapı: çift kanat, tahta tahta; ileri (avluya) açılır
kt=.052; KY=.25; piv=[]
for s in (-1,1):
    pv=bpy.data.objects.new("mentese",None); sc.collection.objects.link(pv); pv.location=(s*(a-.006),KY,0); piv.append(pv); w=a-.0085; n=6; e=w/n
    for j in range(n):   # yerel x: menteşeden ortaya doğru (−s yönü)
        x0,x1=j*e+.0014,(j+1)*e-.0014; q=[x0+(x1-x0)*i/6 for i in range(7)]; ust=[(x,kem(a-.006-x)-.010) for x in q]
        p=[(-s*x,z) for x,z in [(x0,.036),(x1,.036)]+list(reversed(ust))]; prizma("tahta",p,0,kt,"kapi",KAPI,.0045,pv)
    hx=-s*(w-.075)   # dikey tunç kol, iki ayakla
    bpy.ops.mesh.primitive_cylinder_add(radius=.0115,depth=.62,location=(hx,-.052,1.10),vertices=40); koy(bpy.context.object,"demir",KAPI,.003,pv)
    for z in (.87,1.33): bpy.ops.mesh.primitive_cylinder_add(radius=.008,depth=.052,location=(hx,-.026,z),rotation=(math.pi/2,0,0),vertices=28); koy(bpy.context.object,"demir",KAPI,0,pv)
for grup in (IC,DIS,KAPI):
    for o in grup:
        if o.type=="MESH" and o["m"] in("demir","saksi","toprak"): [setattr(f,"use_smooth",True) for f in o.data.polygons]
# ---------- kamera: göz yüksekliği, ufuk düz, dikeyler dik (kaydırmalı mercek)
EN,YUK=7.4,3.7; X0,Z0=-.4,1.08; UZ=5.4
c=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c); sc.collection.objects.link(co); sc.camera=co; co.location=(0,-UZ,1.45); co.rotation_euler=(math.pi/2,0,0)
c.sensor_fit="HORIZONTAL"; c.sensor_width=36; c.lens=36*UZ/EN; c.shift_x=X0/EN; c.shift_y=(Z0-1.45)/EN
def aci(p): return 1.2+p*84
def kur(p):
    for s,pv in zip((-1,1),piv): pv.rotation_euler[2]=math.radians(-s*-aci(p)) if False else math.radians(s*-aci(p))
# ---------- ışık
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes["Background"]
sun=bpy.data.lights.new("g","SUN"); so=bpy.data.objects.new("g",sun); sc.collection.objects.link(so)
def alan(ad,loc,hedef,boy,guc,renk):
    q=bpy.data.lights.new(ad,"AREA"); q.size=boy; q.energy=guc; q.color=hexc(renk)[:3]; o=bpy.data.objects.new(ad,q); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(hedef)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); o.visible_camera=False; return o
if isik=="gun":
    bg.inputs[0].default_value=hexc("#B4CDE2"); bg.inputs[1].default_value=1.0
    sun.energy=7.5; sun.color=hexc("#FFEBD0")[:3]; sun.angle=math.radians(.6); so.rotation_euler=Vector((-.24,-1.0,-.86)).to_track_quat("-Z","Y").to_euler()
    alan("oda1",(-3.4,-5.2,3.6),(-.6,0,1.0),3.4,300,"#FFF6EA"); alan("oda2",(3.6,-4.8,3.6),(.4,0,.9),2.6,130,"#E8EFF8"); sc.view_settings.exposure=.25
else:
    bg.inputs[0].default_value=hexc("#1C2C44"); bg.inputs[1].default_value=.35
    sun.energy=.10; sun.color=hexc("#9DB6DC")[:3]; so.rotation_euler=Vector((-.24,-1.0,-.86)).to_track_quat("-Z","Y").to_euler()
    alan("fener",(1.1,4.3,3.3),(-.25,-1.8,0),.45,420,"#FFD2A0"); alan("fener2",(2.6,6.6,2.3),(-.8,7.2,.8),.3,70,"#FFC48A"); alan("oda1",(-3.4,-5.2,3.6),(-.6,0,1.0),3.4,40,"#BFCDE2"); sc.view_settings.exposure=.45
# ---------- çıktı
sc.render.engine="CYCLES"; cy=sc.cycles; cy.device="CPU"; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser="OPENIMAGEDENOISE"; cy.max_bounces=5; cy.diffuse_bounces=4; cy.glossy_bounces=2; cy.transmission_bounces=1; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=4; cy.seed=1
sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"
sc.render.resolution_y=H; sc.render.resolution_x=H*2; sc.render.image_settings.file_format="PNG"; sc.render.image_settings.color_mode="RGBA"; sc.render.use_persistent_data=True; sc.render.use_border=False
def bolge(x0,x1): sc.render.use_border=True; sc.render.use_crop_to_border=True; sc.render.border_min_x=(x0-X0)/EN+.5; sc.render.border_max_x=(x1-X0)/EN+.5; sc.render.border_min_y=0; sc.render.border_max_y=1
def gorun(grup,v): [setattr(o,"visible_camera",v) for o in grup if o.name!="golge"]
def ciz(yol):
    if not os.path.exists(yol): sc.render.filepath=yol; bpy.ops.render.render(write_still=True)
for i in isler:
    ad,_,ar=i.partition(":"); sc.render.use_border=False; sc.render.film_transparent=False; gorun(IC,True); gorun(DIS,True); gorun(KAPI,True)
    if ad=="dene": kur(float(ar)); ciz(f"{KL}/dene-{ar}.png")
    elif ad=="avlu": kur(1); gorun(IC,False); gorun(KAPI,False); ciz(f"{KL}/avlu.png")
    elif ad=="duvar": kur(float(ar or .5)); gorun(DIS,False); sc.render.film_transparent=True; ciz(f"{KL}/duvar.png")
    elif ad=="genis":   # x −8.1 … −3.0 (aynı kamera, geniş pencere); hazirla2.py duvarın soluna yumuşakça ekler
        en=11.4; x0=-2.4; c.lens=36*UZ/en; c.shift_x=x0/en; c.shift_y=(Z0-1.45)/en; sc.render.resolution_x=round(H*en/YUK); gorun(DIS,False); kur(.5); sc.render.use_border=True; sc.render.use_crop_to_border=True; sc.render.border_min_x=0; sc.render.border_max_x=5.1/en; sc.render.border_min_y=0; sc.render.border_max_y=1; ciz(f"{KL}/genis.png")
    elif ad in("kare","maske"):
        rr,N=ar.split("/"); p,q=map(int,rr.split("-")); N=int(N); bolge(-2.5,1.3); gorun(DIS,False); sc.render.film_transparent=True
        if ad=="maske":
            cy.samples=8; cy.use_denoising=False; sc.view_settings.view_transform="Raw"; sc.view_settings.look="None"; sc.view_settings.exposure=0
            for m in M.values(): nt=m.node_tree; em=nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value=(1,1,1,1) if m.name=="kapi" else (0,0,0,1); nt.links.new(em.outputs[0],nt.nodes["Material Output"].inputs[0])
        for f in range(p,q+1): kur(f/(N-1)); ciz(f"{KL}/{ad}-{f:02d}.png")
