# Web ve Flutter için ortak renk dosyaları: renk.py → renkler.json + avlu_renk.dart.  python3 ortak.py   (elle düzenleme)
import os,json
K=os.path.dirname(os.path.abspath(__file__)); g={}; exec(open(K+"/../renk.py",encoding="utf-8").read().split("o=[]; kotu=[]")[0],g); A,G,V,F,X,S,D,AD=(g[k] for k in("A","G","V","F","X","S","D","AD"))
N=["zemin","kart","girinti","yukselen","murekkep","murekkep2","murekkep3","cizgi","cizgi2","cizgiGuclu"]; R={}
for p in("mercan","lavanta","zumrut","bakir"):
    R[p]=dict(ad=AD[p][0],renk={t:{**dict(zip(N,(G if i else A)[p])),"vurgu":V[p][i],"dolgu":F[p][i][0],"dolguUst":F[p][i][1],"ilerleme":X[p][i],**{"ders"+k.capitalize():S[k][i] for k in S},"dogru":D["ok"][i],"yanlis":D["bad"][i],"uyari":D["warn"][i]} for i,t in enumerate(("acik","koyu"))})
json.dump(dict(not_="Kaynak: tasarim-2.2/renk.py; elle düzenleme.",paletler=R),open(K+"/renkler.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
al=list(R["mercan"]["renk"]["acik"]); d=["// Kaynak: tasarim-2.2/renk.py. python3 tasarim-2.2/sistem/ortak.py ile üretilir; elle düzenleme.","// Eşik 2.2 onaylanınca mobile/lib/ui/ altına taşınır. Şu an uygulamaya bağlı DEĞİLDİR.","import 'dart:ui';","","class AvluRenk {","  final Color "+", ".join(al)+";","  const AvluRenk({"+", ".join("required this."+a for a in al)+"});","}","","/// Kayıtlı tercih anahtarı → (ad, açık, koyu). Anahtarlar eski sürümle aynıdır; öğrencinin seçimi silinmez.","const Map<String, (String, AvluRenk, AvluRenk)> avluPaletleri = {"]
for p,v in R.items(): d.append(f"  '{p}': ("); d.append(f"    '{v['ad']}',"); d+=["    AvluRenk("+", ".join(f"{a}: Color(0xFF{c[1:]})" for a,c in v["renk"][t].items())+")," for t in("acik","koyu")]; d.append("  ),")
open(K+"/avlu_renk.dart","w",encoding="utf-8").write("\n".join(d+["};",""]))
