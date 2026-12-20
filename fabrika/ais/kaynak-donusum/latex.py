import re
SYM={'cdot':'·','times':'×','pm':'±','le':'≤','leq':'≤','ge':'≥','geq':'≥','ne':'≠','neq':'≠','approx':'≈','equiv':'≡','sim':'∼','cong':'≅',
'to':'→','rightarrow':'→','longrightarrow':'→','implies':'⇒','mapsto':'↦','in':'∈','notin':'∉','cap':'∩','cup':'∪','setminus':'∖','emptyset':'∅',
'subset':'⊂','subseteq':'⊆','infty':'∞','pi':'π','theta':'θ','alpha':'α','beta':'β','gamma':'γ','delta':'δ','Delta':'Δ','lambda':'λ','mu':'μ',
'rho':'ρ','omega':'ω','Omega':'Ω','varepsilon':'ε','epsilon':'ε','sigma':'σ','phi':'φ','ell':'ℓ','circ':'°','parallel':'∥','perp':'⊥','mid':'|','nmid':'∤',
'dots':'…','ldots':'…','cdots':'⋯','triangle':'△','angle':'∠','wedge':'∧','vee':'∨','veebar':'⊻','otimes':'⊗','odot':'⊙','gg':'≫','ll':'≪','propto':'∝',
'quad':' ','qquad':'  ','rightleftharpoons':'⇌','circlearrowleft':'↺','leftrightarrow':'↔','Rightarrow':'⇒','Leftrightarrow':'⇔','%':'%',',':' ',';':' ','!':'','{':'{','}':'}','&':'&','$':'$','log':'log','ln':'ln','sin':'sin','cos':'cos','tan':'tan','cot':'cot','arcsin':'arcsin','arccos':'arccos','arctan':'arctan','max':'max','min':'min','lim':'lim','pmod':'mod','gcd':'gcd'}
BAD=set()
def grup(s,i):
    """s[i]=='{' -> (içerik, bitiş+1)"""
    d=0;j=i
    while j<len(s):
        if s[j]=='{':d+=1
        elif s[j]=='}':
            d-=1
            if d==0:return s[i+1:j],j+1
        j+=1
    raise ValueError('eşleşmeyen {')
def basit(x): return bool(re.fullmatch(r'[\w.,°′]+',x)) 
def donus(s):
    out=[];i=0;n=len(s)
    while i<n:
        c=s[i]
        if c!='\\':
            out.append(c);i+=1;continue
        m=re.match(r'\\([A-Za-z]+|.)',s[i:])
        if not m: out.append(c);i+=1;continue
        k=m.group(1);i+=len(m.group(0))
        while i<n and s[i]==' ' and k.isalpha() and k not in('quad','qquad'): break
        def arg():
            nonlocal i
            while i<n and s[i]==' ':i+=1
            if i<n and s[i]=='{':
                g,i2=grup(s,i);i=i2;return g
            if i<n: a=s[i];i+=1;return a
            return ''
        if k in('frac','dfrac','tfrac'):
            a=donus(arg());b=donus(arg())
            out.append((a if basit(a) else '('+a+')')+'/'+(b if basit(b) else '('+b+')'))
            # kesir örneği: (a)/(b) sitenin biçimi; basit olanlar parantezsiz
            out[-1]='('+a+')/('+b+')'
        elif k=='sqrt':
            if i<n and s[i]=='[':
                j=s.index(']',i);idx=s[i+1:j];i=j+1;a=donus(arg());out.append(('³' if idx=='3' else idx+'.dereceden ')+'√{'+a+'}')
            else: out.append('√{'+donus(arg())+'}')
        elif k=='text' or k=='mathrm' or k=='operatorname' or k=='mathbf' or k=='textbf': out.append(donus(arg()))
        elif k=='mathbb':
            a=arg();out.append({'R':'ℝ','N':'ℕ','Z':'ℤ','Q':'ℚ','C':'ℂ'}.get(a,a))
        elif k in('widehat','hat'): out.append('∠'+donus(arg()))
        elif k in('vec','overrightarrow'): out.append('→{'+donus(arg())+'}' if False else donus(arg())+'⃗')
        elif k in('overline','bar'): out.append(donus(arg())+'̄' if False else '|'+donus(arg())+'|' if False else donus(arg())+'̅')
        elif k=='binom':
            a=donus(arg());b=donus(arg());out.append('C('+a+', '+b+')')
        elif k in('left','right','big','Big','bigg'):
            if i<n and s[i]=='\\' and s[i+1:i+2] in '{}': i+=1
            if i<n and s[i]=='.': i+=1
            elif i<n and s[i] in '()[]|' : out.append(s[i]);i+=1
            elif i<n and s[i]=='{' : pass
        elif k=='xrightarrow': out.append('—'+donus(arg())+'→')
        elif k in(' ','_','#'): out.append(' ' if k==' ' else k)
        elif k in SYM: out.append(SYM[k])
        elif k in('begin','end'): BAD.add(k);arg();out.append('\\'+k)
        elif k in('int','sum','prod'): out.append({'int':'∫','sum':'Σ','prod':'Π'}[k])
        else: BAD.add(k);out.append('\\'+k)
    return ''.join(out)
def _cases(m):
    rows=[r.strip() for r in re.split(r'\\\\',m.group(1)) if r.strip()]
    out=[]
    for r in rows:
        a,_,c=r.partition('&')
        out.append('* '+c.strip().rstrip(',')+' için: '+a.strip().rstrip(','))
    return '\n'+'\n'.join(out)+'\n'
def _ust_arti(s):
    return s.replace('ℤ^+','ℤ⁺').replace('ℕ^+','ℕ⁺').replace('ℝ^+','ℝ⁺')


def sade(s):
    s=re.sub(r'\\begin\{cases\}(.+?)\\end\{cases\}',_cases,s,flags=re.S)
    """LaTeX'li metin -> sitenin sade gösterimi"""
    s=s.replace('{,}',',')
    if '$' not in s and '\\' not in s: return s
    s=re.sub(r'\$\$(.+?)\$\$',lambda m:'\n'+m.group(1).strip()+'\n',s,flags=re.S)
    s=re.sub(r'\$(.+?)\$',lambda m:m.group(1),s,flags=re.S)
    s=s.replace('{,}',',')
    t=donus(s)
    # üst/alt simge: ^2 ^{12} -> ^{..} ; _n -> _{n}
    t=re.sub(r'\^(?=\{)','^',t)
    t=re.sub(r'\^([A-Za-z0-9])',lambda m:'^{'+m.group(1)+'}',t)
    t=t.replace('^{°}','°').replace('^°','°')
    t=re.sub(r'_([A-Za-z0-9])',lambda m:'_{'+m.group(1)+'}',t)
    t=t.replace('{ }','').replace('  ',' ') if False else t
    t=re.sub(r'[ \t]+\n','\n',t)
    t=re.sub(r'(?<=\S)  +(?=\S)',' ',t)
    return t.strip()
