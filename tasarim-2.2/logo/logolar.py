# Eşik 2.2 · üç logo yaklaşımı. İşaret currentColor, ikinci renk --l2.
MONO='<path d="M0 79 15 0h8.5l15 79H28L19.2 28 10.4 79z"/><path d="M42 0h10v79H42zM53 39 63 0h10.4L61.6 40.8 74 79H63.4z"/><path d="M78 0h22v10H88v24h11v10H88v41h12v15H0V85h78z"/>'   # A ve K, E'nin alt kolunun oluşturduğu eşiğin üstünde durur
YAZI='<path d="M0 100 33 0h32l33 100H61V52a12 12 0 0 0-24 0v48z"/><path d="M108 0h25v38L160 0h30l-34 46 36 54h-30l-29-45v45h-25z"/><path d="M202 0h66v22h-41v17h36v21h-36v18h41v22h-66z"/>'   # A'nın içi kapı boşluğudur
SIMGE='<path fill="currentColor" d="M0 0h100v100H0z"/><path fill="var(--l2,#fff)" d="M54 14h16v48L38 100H4l50-38z"/>'   # aralanan kapı ve zemine düşen ışık
def monogram(h,ek=''): return f'<svg viewBox="0 0 100 100" height="{h}" width="{h}" fill="currentColor" role="img" aria-label="AKE" {ek}>{MONO}</svg>'
def yazi(h,ek=''): return f'<svg viewBox="0 0 268 100" height="{h}" width="{round(h*2.68,1)}" fill="currentColor" role="img" aria-label="AKE" {ek}>{YAZI}</svg>'
def simge(h,ek=''): return f'<svg viewBox="0 0 100 100" height="{h}" width="{h}" role="img" aria-label="AKE" {ek}>{SIMGE}</svg>'
