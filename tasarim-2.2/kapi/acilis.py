# Eşik 2.2 · açılış sahnelerinin yüzeyleri (Blender/Cycles).  python3 acilis.py <gun|gece> <is> [is…]
#   siva    : aynı sıva duvar iki ışıkta (güneş + zeytin gölgesi / gölgede)            → Işık İzi
#   saat:N  : ders saati — tunç çubuğun gölgesi yedi dersin üzerinden geçer, N kare    → Ders Yörüngesi
#   masa    : üstten meşe masa, pencereden vuran ışık                                  → Sayfa Akışı
import sys,os,math
isik_,isler_=sys.argv[1],sys.argv[2:]; K_=os.path.dirname(os.path.abspath(__file__)); CIK="/tmp/av/acilis"; os.makedirs(CIK,exist_ok=True)
sys.argv=["avlu.py",isik_,CIK,"900","20"]; exec(open(K_+"/avlu.py",encoding="utf-8").read().split("IC=[]; DIS=[]; KAPI=[]")[0])
exec("IC=[]; DIS=[]; KAPI=[]\n"+open(K_+"/avlu.py",encoding="utf-8").read().split("IC=[]; DIS=[]; KAPI=[]")[1].split("# ---------- sivri kemer")[0])
gun=isik_=="gun"
M["tunc"]=mat("tunc","#5A432C",.38,.10,30,.10,90,metal=1); M["harf"]=M["tunc"] if gun else mat("harf","#F1E8D6",.6,.03,20)
M["mese"]=mat("mese","#A9845A",.52,.05,1,.16,60,ahsap=1,tonf=.05,iki=("#8E6A44","#BE9B70"))
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes["Background"]
sun=bpy.data.lights.new("g","SUN"); so=bpy.data.objects.new("g",sun); sc.collection.objects.link(so)
def alan(loc,hedef,boy,guc,renk): q=bpy.data.lights.new("a","AREA"); q.size=boy; q.energy=guc; q.color=hexc(renk)[:3]; o=bpy.data.objects.new("a",q); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(hedef)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); return o
yon=lambda d: setattr(so,"rotation_euler",Vector(d).to_track_quat("-Z","Y").to_euler())
bg.inputs[0].default_value=hexc("#C3D4E2" if gun else "#24344C"); bg.inputs[1].default_value=.5 if gun else .20; sun.energy=6.4 if gun else 1.0; sun.color=hexc("#FFEBD0" if gun else "#FFE6CC")[:3]; sun.angle=math.radians(.7)
sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"; sc.view_settings.exposure=.12 if gun else -.35
sc.render.engine="CYCLES"; cy=sc.cycles; cy.device="CPU"; cy.samples=20; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser="OPENIMAGEDENOISE"; cy.max_bounces=3; cy.diffuse_bounces=2; cy.seed=1; sc.render.use_persistent_data=True
c=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c); sc.collection.objects.link(co); sc.camera=co; c.sensor_width=36
def kadraj(x,y,z,en,uz,px,ust=False): co.location=(x,y,z) ; co.rotation_euler=(0,0,0) if ust else (math.pi/2,0,0); c.lens=36*uz/en; sc.render.resolution_x=sc.render.resolution_y=px
def ciz(ad):
    y=f"{CIK}/{ad}-{isik_}.png"
    if not os.path.exists(y): sc.render.filepath=y; bpy.ops.render.render(write_still=True)
import bmesh
DALK=A_SRC=open(K_+"/avlu.py",encoding="utf-8").read(); exec(DALK[DALK.index("uc=[]\ndef dal("):DALK.index("dal((tx,ty,.38)")]); exec(DALK[DALK.index("def yaprak("):DALK.index('yaprak(uc,15000')])
def golge_dali(baslar,tohum,adet):      # kadraj dışındaki zeytin dalı: yalnız gölgesi görünür
    random.seed(tohum); uc.clear(); n0=len(DIS)
    for p,v,b in baslar: dal(p,v,b,.018,2)
    yaprak(uc,adet,.05,"golge",.075)
    for o in DIS[n0:]: o.visible_camera=False
for i in isler_:
    ad,_,ar=i.partition(":")
    if ad=="siva":
        kutu("d",-4,4,0,.2,-4,4,"siva",IC,0); kadraj(0,-5,0,3.0,5,1400); yon((.62,1,-.72))
        golge_dali([((-3.1,-1.9,2.5),(.9,0,-.10),1.5),((-3.2,-1.9,1.3),(.8,0,.25),1.1)],11,1500); ciz("siva-isik"); sun.energy=0; bg.inputs[1].default_value=.62 if gun else .22; ciz("siva-golge")
    if ad=="saat":
        N=int(ar); M["duvark"]=M["siva"] if gun else mat("duvark","#57534A",.94,.05,2.2,.22,46); kutu("d",-4,4,0,.2,-4,4,"duvark",IC,0); sun.energy*=1 if gun else 4.6; kadraj(0,-5,0,2.6,5,1000); sc.render.resolution_x=1600; BZ=.36
        DERS=["Türkçe","Matematik","Fizik","Kimya","Biyoloji","Tarih","Edebiyat"]; f=bpy.data.fonts.load("/tmp/av/arayuz600.ttf"); ACI=[-72+24*k for k in range(7)]
        for k,(d_,a_) in enumerate(zip(DERS,ACI)):
            t=math.radians(a_); ux,uz=math.sin(t),-math.cos(t)
            r0,r1=.20,.50; me=[(ux*r0,BZ+uz*r0),(ux*r1,BZ+uz*r1)]; nx,nz=-uz*.0022,ux*.0022
            prizma("cizgi",[(me[0][0]+nx,me[0][1]+nz),(me[0][0]-nx,me[0][1]-nz),(me[1][0]-nx,me[1][1]-nz),(me[1][0]+nx,me[1][1]+nz)],-.0006,.002,"harf",IC,0)
            tx=bpy.data.curves.new("t","FONT"); tx.body=d_; tx.font=f; tx.size=.092; tx.extrude=.0005; tx.bevel_depth=0;   # yazı duvara boyalı gibi: alçak güneşte gölgesi harfi çiftlemesin
            tx.align_y="CENTER"; sol=a_<0; tx.align_x="CENTER" if a_==0 else "RIGHT" if sol else "LEFT"
            o=bpy.data.objects.new("t",tx); sc.collection.objects.link(o); o.data.materials.append(M["harf"]); dx_=0 if a_==0 else (-.012 if sol else .012); dz_=-.04 if abs(a_)<30 else 0
            o.location=(ux*.535+dx_,-.0006,BZ+uz*.535+dz_); o.rotation_euler=(math.pi/2,0,0)
        LY,LZ=.34,.20; me=bpy.data.meshes.new("cubuk"); G_=.010; v=[(q*G_*.6,-LY,-LZ) for q in(-1,1)]+[(q*G_,0,0) for q in(-1,1)]+[(q*G_,0,-.085) for q in(-1,1)]; me.from_pydata([(x,y,z+BZ) for x,y,z in v],[],[(0,1,3,2),(0,2,4),(1,5,3),(0,4,5,1),(2,3,5,4)]); koy(bpy.data.objects.new("cubuk",me),"tunc",IC,.001)
        bpy.ops.mesh.primitive_cylinder_add(radius=.030,depth=.010,location=(0,-.004,BZ),rotation=(math.pi/2,0,0),vertices=64); koy(bpy.context.object,"tunc",IC,.002)
        for q in range(N):
            a_=math.radians(-80+160*q/(N-1)); R=.80; yon((R*math.sin(a_)/LY,1,(LZ-R*math.cos(a_))/LY)); ciz(f"saat-{q:02d}")
    if ad=="masa":
        y=-3
        for k in range(16): dy=.42; kutu("t",-4,4,y,y+dy-.003,-.05,0,"mese",IC,.0015); y+=dy
        kadraj(0,0,5,3.0,5,1400,True); yon((.75,.42,-.9)); golge_dali([((-3.4,-1.6,1.9),(.9,.35,0),1.5),((-2.6,-2.6,1.9),(.55,.8,0),1.2)],5,1500)
        kutu("p1",-6,6,2.6,2.7,0,4,"siva",IC,0).visible_camera=False; ciz("masa")
