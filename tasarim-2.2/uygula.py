# avlu.css + renkler + yazı tiplerini index.html içindeki <style id="avlu"> bölümüne yazar. python3 tasarim-2.2/uygula.py
import re,subprocess,sys,os
K=os.path.dirname(os.path.abspath(__file__)); I=os.path.join(K,"..","index.html"); h=open(I,encoding="utf-8").read()
renk=subprocess.run([sys.executable,K+"/renk.py"],capture_output=True,text=True,check=True).stdout
yz="".join(f'@font-face{{font-family:"{a}";src:url(/icons/avlu/{f}.woff2) format("woff2");font-weight:{w};font-display:swap}}\n' for a,f,w in(("AKE Arayüz","ake-arayuz","400 800"),("AKE Metin","ake-metin","400 700")))
s='<style id="avlu">\n'+yz+renk+open(K+"/avlu.css",encoding="utf-8").read()+"</style>\n"
if '<style id="avlu">' in h: h=re.sub(r'<style id="avlu">.*?</style>\n',lambda m:s,h,flags=re.S)
else: i=h.index('<style id="ake-ritmi">'); j=h.index("</style>\n",i)+9; h=h[:j]+s+h[j:]
open(I,"w",encoding="utf-8").write(h); print(len(s))
