# Eşik 2.2 · Odak Odası: avlu sahnesinin iç odası; kapı açık, önünde çalışma masası. avlu.py'nin malzeme ve mimarisini kullanır.
# python3 odak.py <gun|gece> <0|1> <yatay|dikey|dene> <cikti.png> <yukseklik> <ornek>     0 = tur başı (loş), 1 = tur sonu (aydınlık)
import sys,os,math
isik_,adim,yon,cikti,H_,SPP_=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],int(sys.argv[5]),int(sys.argv[6])
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"avlu.py"),encoding="utf-8").read().replace("UST=4.2","UST=6.2")
bas,son=src.split("# ---------- kamera:")
sys.argv=["avlu.py",isik_,"/tmp/av/odak",str(H_),str(SPP_)]; exec(bas)
MA=[]
M["mese"]=mat("mese","#B08A5E",.5,.05,1,.12,60,ahsap=1,tonf=.04,iki=("#98734A","#C3A077")); M["meseb"]=mat("meseb","#A37E54",.55,.05,1,.12,60,ahsap=3,tonf=.04,iki=("#8E6B45","#B79469"))
M["kagit"]=mat("kagit","#F3EFE6",.9,.02,20); M["kap1"]=mat("kap1","#9C4630",.7,.03,20); M["kap2"]=mat("kap2","#39423C",.7,.03,20); M["kap3"]=mat("kap3","#CBBE9F",.75,.03,20); M["seramik"]=mat("seramik","#E4DCCB",.35,.03,20); M["koyu"]=mat("koyu","#2B2926",.45,.03,20)
MX,MY,MZ=-.62,-1.75,.75
kutu("tabla",MX-.80,MX+.80,MY-.36,MY+.36,MZ-.035,MZ,"mese",MA,.004)
for sx in(-1,1): kutu("kusak",MX+sx*.70-.012,MX+sx*.70+.012,MY-.28,MY+.28,MZ-.11,MZ-.035,"mese",MA,.002)
kutu("kusak",MX-.70,MX+.70,MY+.27,MY+.292,MZ-.11,MZ-.035,"mese",MA,.002)
for sx in(-1,1):
    for sy in(-1,1): x=MX+sx*.735; y=MY+sy*.30; prizma("ayak",[(x-.018,0),(x+.018,0),(x+.026,MZ-.035),(x-.026,MZ-.035)],y-.022,y+.022,"meseb",MA,.003)
# tabure: masaya bakan, sırtı bize dönük
tx,ty=MX+.12,MY-.72
bpy.ops.mesh.primitive_cylinder_add(radius=.185,depth=.035,location=(tx,ty,.455),vertices=72); koy(bpy.context.object,"mese",MA,.006)
for k in range(3):
    t=math.radians(90+120*k); bpy.ops.mesh.primitive_cone_add(radius1=.013,radius2=.018,depth=.45,location=(tx+.15*math.cos(t),ty+.15*math.sin(t),.222),vertices=24); o=bpy.context.object; o.rotation_euler=(math.radians(5)*math.sin(t),-math.radians(5)*math.cos(t),0); koy(o,"meseb",MA)
# açık kitap: iki yana kavisli sayfa bloğu
import bmesh
def sayfa(s,cx,cy,g=.165,b=.235):
    bm=bmesh.new(); n=16; ust=[]; alt=[]
    for i in range(n+1):
        u=i/n; h=.004+.020*math.sin(math.pi*min(1,u*1.12+.10))*(1-.55*u); ust.append([bm.verts.new((cx+s*u*g,cy+j*b/2,MZ+.004+h)) for j in(-1,1)]); alt.append([bm.verts.new((cx+s*u*g,cy+j*b/2,MZ+.003)) for j in(-1,1)])
    for i in range(n):
        bm.faces.new([ust[i][0],ust[i+1][0],ust[i+1][1],ust[i][1]]); [bm.faces.new([alt[i][j],alt[i+1][j],ust[i+1][j],ust[i][j]]) for j in(0,1)]
    bm.faces.new([alt[n][0],alt[n][1],ust[n][1],ust[n][0]]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new("sayfa"); bm.to_mesh(me); bm.free(); [setattr(f,"use_smooth",True) for f in me.polygons[:]]; return koy(bpy.data.objects.new("sayfa",me),"kagit",MA)
kx,ky=MX+.10,MY-.10
for s in(-1,1): sayfa(s,kx,ky)
kutu("kapak",kx-.172,kx+.172,ky-.122,ky+.122,MZ,MZ+.003,"kap2",MA,.001)
z=MZ
for w_,d_,h_,m_,r_ in((.24,.17,.030,"kap1",6),(.225,.16,.024,"kap3",-4),(.21,.15,.034,"kap2",9)):
    e=bpy.data.objects.new("yigin",None); sc.collection.objects.link(e); e.location=(MX-.50,MY+.08,z); e.rotation_euler[2]=math.radians(r_)
    kutu("ic",-w_/2+.004,w_/2-.005,-d_/2+.004,d_/2-.004,.003,h_-.003,"kagit",MA,0,e); kutu("k",-w_/2,w_/2,-d_/2,d_/2,0,.003,m_,MA,.0008,e); kutu("k",-w_/2,w_/2,-d_/2,d_/2,h_-.003,h_,m_,MA,.0008,e); kutu("k",-w_/2,-w_/2+.003,-d_/2,d_/2,0,h_,m_,MA,.0008,e); z+=h_
bpy.ops.mesh.primitive_cylinder_add(radius=.036,depth=.085,location=(MX+.46,MY+.02,MZ+.0425),vertices=64); o=bpy.context.object; bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); tp=max(bm.faces,key=lambda f:f.calc_center_median().z); bmesh.ops.delete(bm,geom=[tp],context="FACES_ONLY"); bm.to_mesh(o.data); bm.free(); koy(o,"seramik",MA); q=o.modifiers.new("s","SOLIDIFY"); q.thickness=.004
bpy.ops.mesh.primitive_cylinder_add(radius=.0036,depth=.17,location=(kx+.24,ky-.02,MZ+.0036),rotation=(math.pi/2,0,math.radians(24)),vertices=6); koy(bpy.context.object,"kap1",MA)
# masa lambası: ince dik gövde, küçük silindir başlık
lx,ly=MX-.66,MY+.20
bpy.ops.mesh.primitive_cylinder_add(radius=.062,depth=.014,location=(lx,ly,MZ+.007),vertices=64); koy(bpy.context.object,"koyu",MA,.003)
bpy.ops.mesh.primitive_cylinder_add(radius=.0055,depth=.40,location=(lx,ly,MZ+.21),vertices=24); koy(bpy.context.object,"koyu",MA)
bpy.ops.mesh.primitive_cone_add(radius1=.092,radius2=.070,depth=.105,location=(lx,ly,MZ+.405),vertices=72,end_fill_type="NOTHING"); o=bpy.context.object; koy(o,"seramik",MA); o.modifiers.new("s","SOLIDIFY").thickness=.002
for grup in(MA,):
    for o in grup:
        if o.type=="MESH" and o["m"] in("seramik","koyu") : [setattr(f,"use_smooth",True) for f in o.data.polygons]
isik=isik_; ARGS=None
exec("# ---------- kamera:"+son.split("def bolge")[0].replace("so=bpy","so=bpy"))
kur(1)
if isik_=="gun":
    if adim==0: sun.energy=.35; bg.inputs[1].default_value=.62; bpy.data.lights["oda1"].energy=190; bpy.data.lights["oda2"].energy=80
else:
    bpy.data.lights["fener"].energy=190 if adim else 110
    if adim:
        q=bpy.data.lights.new("lamba","POINT"); q.energy=55; q.color=hexc("#FFC98F")[:3]; q.shadow_soft_size=.035; o=bpy.data.objects.new("lamba",q); sc.collection.objects.link(o); o.location=(lx,ly,MZ+.395)
# kadraj
if yon=="yatay" or yon=="dene": EN,YUK=6.6,3.7; X0,Z0=-1.62,1.10; or_=EN/YUK
else: EN,YUK=2.8,5.3; X0,Z0=-.30,1.80; or_=EN/YUK
c.lens=36*UZ/EN; c.shift_x=X0/EN; c.shift_y=(Z0-1.45)/EN if EN>YUK else (Z0-1.45)/EN
sc.render.resolution_y=H_; sc.render.resolution_x=round(H_*or_); sc.render.film_transparent=False
sc.render.filepath=cikti; bpy.ops.render.render(write_still=True)
