# Ders Yörüngesi'nin iki katmanı (Blender/Cycles): güneş alan kadran ve aynı kadranın gölgedeki hâli. Çubuğun gölgesi tarayıcıda ve uygulamada hesapla çizilir.
#   python3 saat3.py <gun|gece> <klasor> <genislik> <ornek>      geometri ve ışık acilis.py'dendir
import sys,os
K_=os.path.dirname(os.path.abspath(__file__)); e_,KLS,GEN_,SP_=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
S=open(K_+"/acilis.py",encoding="utf-8").read()
def deg(a,b):
    global S
    assert S.count(a)==1,(S.count(a),a[:50]); S=S.replace(a,b)
deg("K_=os.path.dirname(os.path.abspath(__file__)); ","")
deg('CIK="/tmp/av/acilis"','CIK=KLS')
i=S.index("        for q in range(N):"); j=S.index('    if ad=="masa":')
S=S[:i]+'''        sc.render.resolution_x=GEN_; sc.render.resolution_y=round(GEN_/1.6); cy.samples=SP_; yon((0,1,(LZ-.80)/LY))
        for o in IC:
            if o.name.startswith(("cubuk","Cylinder")): o.visible_shadow=False; o.visible_diffuse=False
        ciz("saat-isik"); sun.energy=0; ciz("saat-golge")
'''+S[j:]
sys.argv=["acilis.py",e_,"saat:24"]; exec(S)
