from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
import os
# Source Sans 3 (OFL) Türkçe ve matematik alt kümesi. Kaynak: github.com/adobe-fonts/source-sans, release/VF/SourceSans3VF-Upright.ttf · bu klasörde: python3 yap.py
K=os.path.dirname(os.path.abspath(__file__))+'/'
u=set(TTFont(K+'ake-arayuz.woff2').getBestCmap())|set(TTFont(K+'ake-metin.woff2').getBestCmap())|set(map(ord,"−×÷±≤≥≠≈√∞π°′″²³¹→←↑↓✓✕ĞğİıŞşÇçÖöÜüÂâÎîÛû₺“”‘’…–—•"))
f=TTFont('SourceSans3VF-Upright.ttf'); 
o=subset.Options(); o.layout_features=['kern','mark','mkmk','ccmp','locl','liga','pnum','tnum','lnum','frac','sups','subs','case']; o.flavor='woff2'; o.notdef_outline=True; o.hinting=False; o.name_IDs=[0,1,2,3,4,5,6,13,14]
s=subset.Subsetter(o); s.populate(unicodes=u); s.subset(f); f.flavor=None; f.save('/tmp/ara.ttf'); f=instancer.instantiateVariableFont(TTFont('/tmp/ara.ttf'),{"wght":(400,800)}); f.flavor='woff2'; f.save('ake-arayuz.woff2'); c=set(TTFont('ake-arayuz.woff2').getBestCmap()); print(os.path.getsize('ake-arayuz.woff2'),len(c),'eksik',''.join(chr(x) for x in sorted(u-c)))
