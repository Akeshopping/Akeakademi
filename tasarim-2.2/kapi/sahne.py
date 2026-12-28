# Eşik 2.2 · kapı sahnesi (Blender/Cycles, tamamı kodla kurulur; dış doku yok).
# python3 sahne.py <tema: mese|yesil> <isik: gun|gece> <cikti_kalibi> <gen> <yuk> <ornek> kare:<n>/<N> | ilerleme:<0-1> [yatay]
import bpy, sys, math
from mathutils import Vector
tema, isik, cikti, W, H, SPP, an = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7]
yatay = "yatay" in sys.argv[8:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def hexc(h): 
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in v)+(1,)
# ---------- malzeme
def mat(ad, renk, puruz=.6, metal=0, bump=None, wood=None, coat=0):
    m=bpy.data.materials.new(ad); m.use_nodes=True; nt=m.node_tree; b=nt.nodes["Principled BSDF"]; n=nt.nodes; l=nt.links
    b.inputs["Base Color"].default_value=hexc(renk); b.inputs["Roughness"].default_value=puruz; b.inputs["Metallic"].default_value=metal
    if coat: b.inputs["Coat Weight"].default_value=coat; b.inputs["Coat Roughness"].default_value=.18
    tc=n.new("ShaderNodeTexCoord")
    if wood:
        koyu, orta, acik, eksen, olcek = wood
        mp=n.new("ShaderNodeMapping"); s=[olcek*9]*3; s[eksen]=olcek*.55; mp.inputs["Scale"].default_value=s; l.new(tc.outputs["Object"],mp.inputs["Vector"])
        oi=n.new("ShaderNodeObjectInfo"); va=n.new("ShaderNodeVectorMath"); va.operation="ADD"; sc_=n.new("ShaderNodeVectorMath"); sc_.operation="SCALE"; sc_.inputs["Scale"].default_value=37
        cb=n.new("ShaderNodeCombineXYZ"); [l.new(oi.outputs["Random"],cb.inputs[i]) for i in range(3)]; l.new(cb.outputs[0],sc_.inputs[0]); l.new(mp.outputs[0],va.inputs[0]); l.new(sc_.outputs[0],va.inputs[1])
        no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=1.6; no.inputs["Detail"].default_value=7; no.inputs["Roughness"].default_value=.62; no.inputs["Distortion"].default_value=.5; l.new(va.outputs[0],no.inputs["Vector"])
        r=n.new("ShaderNodeValToRGB"); e=r.color_ramp.elements; e[0].position=.3; e[0].color=hexc(koyu); e[1].position=.72; e[1].color=hexc(acik); k=e.new(.5); k.color=hexc(orta); l.new(no.outputs["Fac"],r.inputs[0])
        hv=n.new("ShaderNodeHueSaturation"); mr=n.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value=.86; mr.inputs["To Max"].default_value=1.1; l.new(oi.outputs["Random"],mr.inputs[0]); l.new(mr.outputs[0],hv.inputs["Value"]); l.new(r.outputs[0],hv.inputs["Color"]); l.new(hv.outputs[0],b.inputs["Base Color"])
        bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=.12; bp.inputs["Distance"].default_value=.002; l.new(no.outputs["Fac"],bp.inputs["Height"]); l.new(bp.outputs[0],b.inputs["Normal"])
        rr=n.new("ShaderNodeMapRange"); rr.inputs["To Min"].default_value=puruz+.1; rr.inputs["To Max"].default_value=puruz-.08; l.new(no.outputs["Fac"],rr.inputs[0]); l.new(rr.outputs[0],b.inputs["Roughness"])
    if bump:
        ol, guc, renkfark = bump
        no=n.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value=ol; no.inputs["Detail"].default_value=9; no.inputs["Roughness"].default_value=.68; l.new(tc.outputs["Object"],no.inputs["Vector"])
        n2=n.new("ShaderNodeTexNoise"); n2.inputs["Scale"].default_value=ol*.16; n2.inputs["Detail"].default_value=4; l.new(tc.outputs["Object"],n2.inputs["Vector"])
        bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=guc; bp.inputs["Distance"].default_value=.004; l.new(no.outputs["Fac"],bp.inputs["Height"]); l.new(bp.outputs[0],b.inputs["Normal"])
        hv=n.new("ShaderNodeHueSaturation"); hv.inputs["Color"].default_value=hexc(renk); mr=n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value=.3; mr.inputs["From Max"].default_value=.7; mr.inputs["To Min"].default_value=1-renkfark; mr.inputs["To Max"].default_value=1+renkfark; l.new(n2.outputs["Fac"],mr.inputs[0]); l.new(mr.outputs[0],hv.inputs["Value"]); l.new(hv.outputs[0],b.inputs["Base Color"])
    return m
T = {
 "mese":  dict(duvar="#E4E4DC", kasa="#DEDAD1", zemin=("#6E5A45","#8F775C","#A88F72"), kapi=("#5B3A22","#8A5F3B","#B08459"), kol="#3A3633", kolm=1, dis="#B0644F", disz="#CDBFA8"),
 "yesil": dict(duvar="#DDE0D6", kasa="#33583A", zemin=("#4A3423","#6A4C33","#856446"), kapi=None, kapiduz="#33583A", kol="#B98A3E", kolm=1, dis="#E4DCC6", disz="#B9AF98"),
}[tema]
M = dict(
 duvar=mat("duvar",T["duvar"],.92,bump=(38,.22,.035)), kasa=mat("kasa",T["kasa"],.42 if tema=="yesil" else .55,coat=.25 if tema=="yesil" else 0),
 zemin=mat("zemin","#888888",.42,wood=(*T["zemin"],1,1.0)), kapi=mat("kapi","#888888",.46,wood=(*T["kapi"],2,1.0)) if T["kapi"] else mat("kapi",T["kapiduz"],.34,bump=(60,.05,.02),coat=.35),
 kol=mat("kol",T["kol"],.3,1), dis=mat("dis",T["dis"],.9,bump=(26,.3,.05)), disz=mat("disz",T["disz"],.8,bump=(14,.15,.06)), esik=mat("esik","#8C8478",.45,bump=(30,.1,.05)))
# ---------- geometri
def kutu(ad, x0,x1,y0,y1,z0,z1, m, pah=.003, ust=None):
    me=bpy.data.meshes.new(ad); v=[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); o=bpy.data.objects.new(ad,me); sc.collection.objects.link(o); me.materials.append(M[m])
    if pah: b=o.modifiers.new("b","BEVEL"); b.width=pah; b.segments=2; b.limit_method="ANGLE"
    if ust: o.parent=ust
    return o
gw, gh, kal = .46, 2.16, .24    # açıklık yarı genişliği, yüksekliği, duvar kalınlığı (y: 0 = bizim taraf, +y = dışarı)
kutu("d1",-6,-gw,0,kal,0,3.4,"duvar",0); kutu("d2",gw,6,0,kal,0,3.4,"duvar",0); kutu("d3",-gw,gw,0,kal,gh,3.4,"duvar",0)
# kasa: söve + lamba + pervaz
for s in (-1,1):
    a,b=sorted((s*gw,s*(gw-.035))); kutu("sove",a,b,-.004,kal+.004,0,gh-.035,"kasa",.002)
    a,b=sorted((s*(gw-.012),s*(gw+.075))); kutu("pervaz",a,b,-.022,0,0,gh+.075,"kasa",.004)
kutu("bas",-gw,gw,-.004,kal+.004,gh-.035,gh,"kasa",.002); kutu("pervazu",-gw-.075,gw+.075,-.024,0,gh-.012,gh+.078,"kasa",.004)
kutu("esik",-gw,gw,-.01,kal+.03,0,.012,"esik",.004)
# süpürgelik
for a,b in ((-6,-gw-.075),(gw+.075,6)): kutu("sup",a,b,-.016,0,0,.11,"kasa",.004)
# zemin: tahta döşeme (kameraya doğru uzanır)
x=-5.4; i=0
while x<3.0:
    g=.145; y=-7.2-(i*.77)%1.9
    while y<-.01:
        b=min(y+1.9,-.01); kutu("p",x+.0012,x+g-.0012,y+.0012,b-.0012,-.03,0,"zemin",.0015); y+=1.9
    x+=g; i+=1
kutu("alt",-6,6,-9,0,-.06,-.031,"esik",0); kutu("arka",-6,6,-9.2,-9,0,3.4,"duvar",0); kutu("yan1",-5.6,-5.4,-9,0,0,3.4,"duvar",0); kutu("yan2",3,3.2,-9,0,0,3.4,"duvar",0); kutu("tavan",-6,6,-9,kal,3.4,3.5,"duvar",0)
# dışarısı: güneş alan avlu, geniş basamaklar, duvar
kutu("avlu",-7,7,kal+.03,9,-.05,.0,"disz",0)
for k in range(5): kutu("bas%d"%k,-.95,3.4,3.0+k*.36,9,0,.155*(k+1),"disz",.008)
kutu("adis",-7,7,7.6,7.9,0,3.7,"dis",0); kutu("ydis",-3.1,-2.8,kal,9,0,3.3,"dis",0)
# kapı kanadı (menteşe solda, dışarı açılır)
piv=bpy.data.objects.new("mentese",None); sc.collection.objects.link(piv); piv.location=(-gw+.037,kal-.035,0)
kw=2*(gw-.037)-.004; kh=gh-.035-.014; z0=.014; kt=.045
if tema=="mese":   # dikey lamba geçmeli tahtalar
    n=6; g=kw/n
    for j in range(n): kutu("t%d"%j, j*g+.0012,(j+1)*g-.0012,-kt,0,z0,z0+kh,"kapi",.0035,piv)
    kutu("ic",.01,kw-.01,-kt+.006,-.006,z0+.005,z0+kh-.005,"kapi",0,piv)
else:              # çerçeve + iki ayna
    s=.115
    for a,b,c,d in ((0,s,0,kh),(kw-s,kw,0,kh),(s,kw-s,0,.2),(s,kw-s,kh-s,kh),(s,kw-s,.86,.98)): kutu("c",a,b,-kt,0,z0+c,z0+d,"kapi",.003,piv)
    for c,d in ((.2,.86),(.98,kh-s)):
        kutu("ayna",s-.01,kw-s+.01,-kt+.014,-.014,z0+c-.01,z0+d+.01,"kapi",0,piv); kutu("ayna2",s+.045,kw-s-.045,-kt+.006,-.006,z0+c+.045,z0+d-.045,"kapi",.009,piv)
# menteşeler
for z in (.25,1.08,1.9):
    bpy.ops.mesh.primitive_cylinder_add(radius=.0085,depth=.1,location=(-.004,-kt-.004,z)); o=bpy.context.object; o.parent=piv; o.data.materials.append(M["kol"])
# kol: rozet + mil + kol (bizim yüzümüz: y = -kt)
kp=bpy.data.objects.new("kolpiv",None); sc.collection.objects.link(kp); kp.parent=piv; kp.location=(kw-.062,-kt,1.02)
def sil(r,d,loc,rot,ust,bev=.0015):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=48); o=bpy.context.object; o.parent=ust; o.data.materials.append(M["kol"]); bpy.ops.object.shade_smooth_by_angle() if hasattr(bpy.ops.object,"shade_smooth_by_angle") else None
    b=o.modifiers.new("b","BEVEL"); b.width=bev; b.segments=3; return o
kolr=bpy.data.objects.new("rozetpiv",None); sc.collection.objects.link(kolr); kolr.parent=piv; kolr.location=kp.location
sil(.026,.008,(0,-.004,0),(math.pi/2,0,0),kolr); sil(.012,.05,(0,-.03,0),(math.pi/2,0,0),kp); sil(.0095,.125,(-.055,-.05,0),(0,math.pi/2,0),kp,.004)
sil(.013,.006,(0,-.003,-.085),(math.pi/2,0,0),kolr)
# ---------- zaman
def yum(a,b,t): t=max(0,min(1,(t-a)/(b-a))); return t*t*t*(t*(6*t-15)+10)
def sonum(a,b,t):   # hızlı başlar, ağır kapı gibi yavaş durur
    t=max(0,min(1,(t-a)/(b-a))); return 1-(1-t)**3.1 if t>0 else 0
c=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c); sc.collection.objects.link(co); sc.camera=co
def kur(an):
    if an.startswith("kare:"):
        f,N=map(int,an[5:].split("/")); t=f/(N-1)
        kol=yum(.04,.13,t)-yum(.2,.32,t); ac=.012*yum(.12,.17,t)+.988*(yum(.15,.30,t)*.18+sonum(.2,.80,t)*.82); aci=ac*98
        il=yum(.34,1.0,t)
        cam=Vector((.10-.13*il, -4.35+4.15*il, 1.42+.06*il)); bak=Vector((.02+.10*il,3.0,1.16+.24*il)); lens=33
        poz=0
    else:
        p=float(an.split(":")[1]); aci=2.5+p*88; kol=0
        if yatay: cam=Vector((-1.55,-5.6,1.45)); bak=Vector((-1.35,0,1.02)); lens=30.5
        else: cam=Vector((-.08,-4.15,1.4)); bak=Vector((-.02,0,1.06)); lens=36
    piv.rotation_euler[2]=math.radians(aci); kp.rotation_euler[1]=math.radians(-34*kol)
    co.location=cam; co.rotation_euler=(bak-cam).to_track_quat("-Z","Y").to_euler(); c.lens=lens; c.sensor_width=36; c.sensor_fit="HORIZONTAL" if yatay else "VERTICAL"
    if not yatay: c.lens=lens*.72; 
    c.dof.use_dof=True; c.dof.focus_distance=max(1.2,(Vector((0,0,1.1))-cam).length); c.dof.aperture_fstop=4.0
# ---------- ışık
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes["Background"]
sun=bpy.data.lights.new("g","SUN"); so=bpy.data.objects.new("g",sun); sc.collection.objects.link(so)
def alan(ad,loc,hedef,boy,guc,renk):
    a=bpy.data.lights.new(ad,"AREA"); a.size=boy; a.energy=guc; a.color=hexc(renk)[:3]; o=bpy.data.objects.new(ad,a); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(hedef)-Vector(loc)).to_track_quat("-Z","Y").to_euler(); o.visible_camera=False; return o
if isik=="gun":
    bg.inputs[0].default_value=hexc("#BCD3E6"); bg.inputs[1].default_value=.9
    sun.energy=6.5; sun.color=hexc("#FFF0DA")[:3]; sun.angle=math.radians(.9); so.rotation_euler=Vector((-.42,-1.0,-.60)).to_track_quat("-Z","Y").to_euler()
    alan("ic",(-2.2,-5.6,3.1),(.2,0,.9),3.2,330,"#FFF8EF"); alan("ic2",(2.4,-4.5,3.2),(-.3,0,.6),2.4,120,"#EAF1FA"); sc.view_settings.exposure=.3
else:
    bg.inputs[0].default_value=hexc("#22344E"); bg.inputs[1].default_value=.22
    sun.energy=.05; sun.color=hexc("#9DB6DC")[:3]; so.rotation_euler=Vector((-.34,-1.0,-.62)).to_track_quat("-Z","Y").to_euler()
    alan("fener",(1.5,3.6,3.0),(-.1,-1.6,0),.5,300,"#FFDDB4"); alan("ic",(-2.2,-5.6,3.1),(.2,0,.9),3.2,46,"#C3CEE0"); sc.view_settings.exposure=.45
# ---------- çıktı
sc.render.engine="CYCLES"; cy=sc.cycles; cy.device="CPU"; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser="OPENIMAGEDENOISE"; cy.max_bounces=5; cy.diffuse_bounces=4; cy.glossy_bounces=2; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.sample_clamp_indirect=4; cy.seed=1
sc.view_settings.view_transform="AgX"; sc.view_settings.look="AgX - Medium High Contrast"
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.image_settings.file_format="PNG"; sc.render.use_persistent_data=True
if an.startswith("dizi:"):   # dizi:<ilk>-<son>/<N>
    ar,N=an[5:].split("/"); p,q=map(int,ar.split("-")); isler=[("kare:%d/%s"%(f,N),cikti%f) for f in range(p,q+1)]
else: isler=[(an,cikti)]
import os
for k,yol in isler:
    if os.path.exists(yol): continue
    kur(k); sc.render.filepath=yol; bpy.ops.render.render(write_still=True)
