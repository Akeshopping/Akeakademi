import os,sys,json,subprocess
from PIL import Image
G='/tmp/g22'; os.makedirs(G,exist_ok=True)
def bul(ad): return next(p for p in (f'/tmp/r3/s/{ad}.png',f'/tmp/r2/s/{ad}.png') if os.path.exists(p))
for ad in "mese-gun mese-gece yesil-gun yesil-gece yesil-dik-gun yesil-dik-gece mese-p0 mese-p.2 mese-p.4 mese-p.8 mese-p1".split(): Image.open(bul(ad)).convert('RGB').save(f'{G}/{ad}.webp',quality=94,method=5)
def dizi(kay,ad,sut=8):
    fr=[Image.open(f'{kay}/{i:02d}.png').convert('RGB') for i in range(40)]; w,h=fr[0].size
    W=Image.new('RGB',(w*sut,h*((len(fr)+sut-1)//sut)))
    for i,f in enumerate(fr): W.paste(f,((i%sut)*w,(i//sut)*h))
    W.save(f'{G}/dizi-{ad}.webp',quality=90,method=5); return W.size
m='/tmp/r3/m'
print(dizi(m,'mese'))
if len(os.listdir('/tmp/r2/y'))==40: print(dizi('/tmp/r2/y','yesil'))
json.dump([8,5,40],open(f'{G}/dizi.json','w'))
for e in ('ana','soru'):
    for d in ('masa','telefon'):
        for k in ('acik','koyu'):
            p=f'/tmp/m21/v-{e}-{d}-{k}.jpg'
            if os.path.exists(p): Image.open(p).save(f'{G}/g-21-{e}-{d}-{k}.jpg',quality=86)
