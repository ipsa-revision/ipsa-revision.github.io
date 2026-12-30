/* Python dans la page : Pyodide tourne dans un « worker », chargé au premier essai.
   La page ne se fige jamais : une boucle infinie s'arrête toute seule. Le texte de PRE sert aussi à outils/cours.py pour tout vérifier. */
const Python=(()=>{
const SRC='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/',SITE='https://ipsa-revision.github.io/',LIMITE=15;
const PRE=String.raw`import sys, io, json, base64, ast, math, re, traceback
class _Fin(BaseException): pass
class _Sortie(io.TextIOBase):
    def __init__(s): s.t = []; s.n = 0
    def write(s, x):
        s.t.append(x); s.n += len(x)
        if s.n > 12000: raise _Fin("trop", "")
        return len(x)
    def flush(s): pass
def _erreur(e, src):
    S = src.split("\n"); f = lambda k: S[k - 1].strip() if 0 < k <= len(S) else ""
    if isinstance(e, SyntaxError): return "Ligne " + str(e.lineno) + " : " + (f(e.lineno or 0) or "(fin du programme)") + "\n" + type(e).__name__ + ": " + str(e.msg)
    L = [("Ligne " if i == 0 else "  ligne ") + str(q.lineno) + ("" if q.name == "<module>" else ", dans " + q.name) + " : " + f(q.lineno) for i, q in enumerate(q for q in traceback.extract_tb(e.__traceback__) if q.filename == "<exec>")]
    if len(L) > 6: L = L[:3] + ["  …"] + L[-1:]
    return "\n".join(L + [type(e).__name__ + ": " + str(e)])
def _egal(v, w):
    if isinstance(w, bool) or w is None: return type(v) is type(w) and v == w
    if isinstance(w, (int, float)): return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isclose(v, w, rel_tol=1e-6, abs_tol=1e-9)
    if isinstance(w, (list, tuple)): return type(v) is type(w) and len(v) == len(w) and all(_egal(a, b) for a, b in zip(v, w))
    if isinstance(w, dict): return isinstance(v, dict) and v.keys() == w.keys() and all(_egal(v[k], w[k]) for k in w)
    return type(v) is type(w) and v == w
class _Tortue:   # le module turtle, version page : on note les traits, la page les dessine
    def __init__(s): s.x = s.y = 0.0; s.a = 0.0; s.bas = True; s.c = "encre"; s.w = 2; s.S = []
    def _va(s, x, y):
        if s.bas: s.S.append([round(s.x, 2), round(s.y, 2), round(x, 2), round(y, 2), s.c, s.w])
        if len(s.S) > 8000: raise _Fin("trop", "")
        s.x, s.y = x, y
    def forward(s, d): r = math.radians(s.a); s._va(s.x + d * math.cos(r), s.y + d * math.sin(r))
    def backward(s, d): s.forward(-d)
    def left(s, a): s.a = (s.a + a) % 360
    def right(s, a): s.a = (s.a - a) % 360
    def penup(s): s.bas = False
    def pendown(s): s.bas = True
    def goto(s, x, y=None): s._va(*(x if y is None else (x, y)))
    def home(s): s._va(0.0, 0.0); s.a = 0.0
    def setheading(s, a): s.a = a % 360
    def color(s, c, *k): s.c = str(c)
    def pensize(s, w): s.w = w
    def circle(s, r, e=360):
        for _ in range(36): s.left(e / 72); s.forward(2 * r * math.sin(math.radians(e / 72))); s.left(e / 72)
    def position(s): return (s.x, s.y)
    def heading(s): return s.a
    def rien(s, *a, **k): pass
def _tortue():
    import types
    t = _Tortue(); m = types.ModuleType("turtle"); m._S = t.S
    for n, f in dict(forward="fd", backward="bk back", left="lt", right="rt", penup="up pu", pendown="down pd", goto="setpos setposition", home="", setheading="seth", color="pencolor fillcolor", pensize="width", circle="", position="pos", heading="", rien="speed done bye mainloop hideturtle ht showturtle st begin_fill end_fill title bgcolor tracer update exitonclick").items():
        for k in ([n] if n != "rien" else []) + f.split(): setattr(m, k, getattr(t, n))
    sys.modules["turtle"] = m; return t
def _joue(src, rep):
    global _T; _T = _tortue() if "turtle" in src else None
    o = _Sortie(); sys.stdout = sys.stderr = o; rep = list(rep)
    def _input(t=""):
        if not rep: raise _Fin("entree", str(t))
        v = rep.pop(0); print(str(t) + v); return v
    ns = {"__name__": "__main__", "input": _input}
    trace = "matplotlib" in src or "plt." in src
    if trace:
        import matplotlib; matplotlib.use("Agg")
        import matplotlib.pyplot as p; p.close("all"); p.show = lambda *a, **k: None
    err = None
    try:
        A = ast.parse(src, "<exec>").body; cons = "# →" in src
        for i, x in enumerate(A):
            if isinstance(x, ast.Expr) and (cons or i == len(A) - 1):
                v = eval(compile(ast.Expression(x.value), "<exec>", "eval"), ns)
                if v is not None and not trace and (cons or not o.t): print(repr(v))
            else: exec(compile(ast.Module([x], []), "<exec>", "exec"), ns)
    except _Fin: raise
    except BaseException as e: err = _erreur(e, src)
    return "".join(o.t), err, ns
def _figs():
    if "matplotlib" not in sys.modules: return []
    import matplotlib.pyplot as p; r = []
    for n in p.get_fignums():
        b = io.BytesIO(); p.figure(n).savefig(b, format="png", dpi=110, bbox_inches="tight"); r.append(base64.b64encode(b.getvalue()).decode())
    p.close("all"); return r
def _lance(src, rep="[]", tests="[]"):
    a = sys.stdout, sys.stderr; R = {}
    try:
        t, err, ns = _joue(src, json.loads(rep)); R = {"t": t, "err": err, "figs": _figs(), "tortue": [_T.S, _T.x, _T.y, _T.a] if _T else None}
        if err is None:
            T = []
            for q, w, *lib in json.loads(tests):
                try:
                    m = re.match(r"\[(.+?)\] (.+)", q); s2, n2, u, e2 = src, ns, t, None
                    if m:
                        for z in m[1].split(";"):
                            k = z.split("=")[0].strip(); s2 = re.sub(r"(?m)^" + k + r"\s*=(?!=).*$", lambda _: z.strip(), s2, count=1)
                        u, e2, n2 = _joue(s2, [])
                    nom = q if not m else m[2] + "  avec  " + m[1].replace(";", ",")
                    if lib: nom = lib[0]
                    if e2: T.append([nom, 0, e2.split("\n")[-1], w]); continue
                    if (m[2] if m else q) == "print": v = u.strip(); att = eval(w, {}).strip(); nom = nom.replace("print", "affichage", 1)
                    else: sys.stdout = _Sortie(); v = eval(m[2] if m else q, n2); att = eval(w, dict(n2))
                    T.append([nom, int(_egal(v, att)), v if isinstance(v, str) and nom.startswith("affichage") else repr(v), att if nom.startswith("affichage") else repr(att)])
                except _Fin: raise
                except BaseException as e: T.append([q, 0, type(e).__name__ + ": " + str(e), w])
            R["tests"] = T
    except _Fin as e: R = {"fin": e.args[0], "q": e.args[1], "t": "".join(getattr(sys.stdout, "t", []))[:3000]}
    finally: sys.stdout, sys.stderr = a
    return json.dumps(R)
`;
const OUVRIER=`importScripts('${SRC}pyodide.js');let py;const pret=(async()=>{py=await loadPyodide({indexURL:'${SRC}'});py.runPython(${JSON.stringify(PRE)});postMessage({pret:1})})().catch(e=>postMessage({mort:String(e)}));
onmessage=async({data:d})=>{await pret;if(!py)return;try{if(/\\b(numpy|matplotlib|scipy|sympy)\\b/.test(d.src)){postMessage({id:d.id,dit:'Chargement du module…'});await py.loadPackagesFromImports(d.src)}postMessage({id:d.id,parti:1});postMessage({id:d.id,r:py.globals.get('_lance')(d.src,JSON.stringify(d.rep||[]),JSON.stringify(d.tests||[]))})}catch(e){postMessage({id:d.id,r:JSON.stringify({t:'',err:String(e.message||e).split('\\n').slice(-3).join('\\n')})})}}`;
const MOTS=/(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:[^"\\\n]|\\.)*"|f?'(?:[^'\\\n]|\\.)*')|\b(def|return|if|elif|else|for|while|in|import|from|as|and|or|not|is|None|True|False|break|continue|pass|with|try|except|finally|lambda|global|del|assert|class|raise|yield)\b|\b(print|range|len|input|int|float|str|bool|list|tuple|set|dict|type|sum|min|max|sorted|abs|round|enumerate|zip|map|reversed|divmod)\b(?=\()|\b(\d+\.?\d*(?:e[-+]?\d+)?j?)\b/g;
const ech=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function colore(s){let r='',i=0;for(const m of s.matchAll(MOTS)){r+=ech(s.slice(i,m.index));const c=m[1]?'com':m[2]?'txt':m[3]?'mot':m[4]?'fon':'nb';r+=`<i class="${c}">${ech(m[0])}</i>`;i=m.index+m[0].length}return r+ech(s.slice(i))+'\n'}
let W=null,pret=false,num=0,cours=null;
const tue=()=>{W?.terminate();W=null;pret=false};
/* lance(programme,{tests}) : promesse de {t, err, figs, tests} ou {stop:'temps'|'arret'|'reseau'} ; un seul programme à la fois */
function lance(src,{tests=[],rep=[],dit=()=>{}}={}){cours?.fin({stop:'arret'});return new Promise(ok=>{const id=++num;let h=0;const fin=r=>{clearTimeout(h);if(cours?.id===id)cours=null;ok(r)};cours={id,fin};
 try{if(!W){W=new Worker(URL.createObjectURL(new Blob([OUVRIER],{type:'text/javascript'})));W.onerror=()=>{tue();cours?.fin({stop:'reseau'})}}}catch{return fin({stop:'reseau'})}
 dit(pret?'…':'Python se prépare (une seule fois, environ 10 Mo)…');if(!pret)h=setTimeout(()=>{tue();fin({stop:'reseau'})},9e4);
 W.onmessage=async({data:m})=>{if(m.pret){pret=true;return}if(m.mort){tue();return cours?.fin({stop:'reseau'})}if(m.id!==id)return;if(m.dit)return dit(m.dit);if(m.parti){clearTimeout(h);dit('…');h=setTimeout(()=>{tue();fin({stop:'temps'})},LIMITE*1e3);return}
  const r=JSON.parse(m.r);if(r.fin==='entree'){clearTimeout(h);const v=window.prompt(r.q||'Valeur ?');if(v===null)return fin({stop:'arret'});rep=[...rep,v];return W.postMessage({id,src,rep,tests})}fin(r)};
 W.postMessage({id,src,rep,tests})})}
const PANNE={temps:`Arrêté au bout de ${LIMITE} secondes : ta boucle ne se termine sans doute jamais. Qu’est-ce qui doit changer à chaque tour ?`,arret:'Programme arrêté.'};
const panne=k=>PANNE[k]||(window.claude?`Dans l’appli Claude, les programmes ne se lancent pas. Ouvre le site pour les essayer : ${SITE}`:'Python ne se charge pas : vérifie ta connexion, puis réessaie.');
function editeur(src,go){const{el}=Cours,p=el('pre',{className:'code','aria-hidden':'true'}),t=el('textarea',{spellcheck:false,autocapitalize:'off',autocomplete:'off',value:src,'aria-label':'Programme Python, modifiable'}),maj=()=>{p.innerHTML=colore(t.value);t.rows=t.value.split('\n').length};t.setAttribute('autocorrect','off');t.oninput=maj;
 t.onkeydown=e=>{const a=t.selectionStart;if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();t.setRangeText('    ',a,t.selectionEnd,'end');maj()}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();go()}else if(e.key==='Enter'){const d=t.value.lastIndexOf('\n',a-1)+1,l=t.value.slice(d,a),r=l.match(/^ */)[0]+(/:\s*(#.*)?$/.test(l)?'    ':'');if(r){e.preventDefault();t.setRangeText('\n'+r,a,t.selectionEnd,'end');maj()}}else if(e.key==='Backspace'&&a===t.selectionEnd){const d=t.value.lastIndexOf('\n',a-1)+1,l=t.value.slice(d,a);if(/^( {4})+$/.test(l)){e.preventDefault();t.setRangeText('',a-4,a,'end');maj()}}};maj();
 return{t,maj,z:el('div',{className:'editeur'},p,t),pose:s=>{t.value=s;maj()}}}
// le dessin de la tortue, trait après trait
function tortue([S,x,y,a]){const NS='http://www.w3.org/2000/svg',n=(t,k)=>{const e=document.createElementNS(NS,t);for(const c in k)e.setAttribute(c,k[c]);return e},X=[x,0,...S.flatMap(s=>[s[0],s[2]])],Y=[-y,0,...S.flatMap(s=>[-s[1],-s[3]])],x0=Math.min(...X),y0=Math.min(...Y),w=Math.max(...X)-x0,h=Math.max(...Y)-y0,k=Math.max(w,h,40),m=k*.07,v=n('svg',{viewBox:[x0-m-(k-w)/2*(w<k*.5),y0-m,w+2*m+(k-w)*(w<k*.5),h+2*m].join(' '),class:'tortue',role:'img','aria-label':'Dessin de la tortue, '+S.length+' traits'}),e=k/170,L=S.map(s=>n('line',{x1:s[0],y1:-s[1],x2:s[2],y2:-s[3],stroke:s[4]==='encre'||s[4]==='black'?'currentColor':s[4],'stroke-width':s[5]*e*.8,'stroke-linecap':'round'})),T=n('g',{transform:`translate(${x} ${-y}) rotate(${-a}) scale(${e*1.5})`});T.append(n('path',{d:'M7 0-4-5.200-1.800 0-4 5.200Z',fill:'#18a058',stroke:'#0c5a30','stroke-width':1,'stroke-linejoin':'round'}));
 if(matchMedia('(prefers-reduced-motion:reduce)').matches||L.length<2)v.append(...L,T);else{v.append(T);const pas=Math.max(1,L.length/90);let i=0;const f=()=>{for(let j=0;j<pas&&i<L.length;j++,i++)v.insertBefore(L[i],T);const s=S[Math.max(0,i-1)],d=i>=L.length?[x,-y,-a]:[s[2],-s[3],Math.atan2(-(s[3]-s[1]),s[2]-s[0])*180/Math.PI];T.setAttribute('transform',`translate(${d[0]} ${d[1]}) rotate(${d[2]}) scale(${e*1.5})`);if(i<L.length)setTimeout(f,L.length<30?90:22)};f()}return v}
function montre(sortie,r){sortie.hidden=false;sortie.classList.toggle('err',!!(r.err||r.stop||r.fin));if(r.stop){sortie.textContent=panne(r.stop);return}
 sortie.textContent=r.fin==='trop'?r.t+'\n… Beaucoup trop d’affichages : je me suis arrêté là.':((r.t||'').trimEnd()+(r.err?(r.t?'\n':'')+r.err:'')).trim()||(r.figs?.length||r.tortue?'':'(aucun affichage)');if(r.tortue)sortie.append(tortue(r.tortue));for(const b of r.figs||[]){const i=new Image;i.src='data:image/png;base64,'+b;i.alt='Graphique produit par le programme';sortie.append(i)}}
function bloc(b){const{el,H,touche}=Cours,sortie=el('pre',{className:'sortie','aria-live':'polite'}),leg=b.t?H('p',b.t,'legende'):null;
 if(!b.r){const p=el('pre',{className:'code'});p.innerHTML=colore(b.s);if(b.o)sortie.textContent=b.o;else sortie.hidden=true;return el('div',{className:'py'},leg,p,sortie)}
 const debut=()=>{sortie.hidden=!b.o;sortie.classList.remove('err');sortie.textContent=b.o||''};debut();let actif=false;
 const go=async()=>{if(actif){tue();cours?.fin({stop:'arret'});return}actif=true;z.querySelector('span').lastChild.textContent='Arrêter';const r=await lance(E.t.value,{dit:t=>{sortie.hidden=false;sortie.classList.remove('err');sortie.textContent=t}});actif=false;z.querySelector('span').lastChild.textContent='Exécuter';montre(sortie,r)};
 const E=editeur(b.s,()=>actif||go()),z=touche('Exécuter','play',go,'vif petit'),x=touche('Remettre','refaire',()=>{E.pose(b.s);debut()},'petit nu');return el('div',{className:'py vivant'},leg,E.z,el('div',{className:'touches'},z,x),sortie)}
/* Un défi de code : l'élève complète, des tests vérifient */
function defi(b,ctx){const{el,H,touche,ico,entre}=Cours,n=ctx?.q?ctx.q():null,sortie=el('pre',{className:'sortie','aria-live':'polite'}),T=el('ul',{className:'tests','aria-live':'polite'});sortie.hidden=T.hidden=true;let actif=false,essais=0;
 const go=async()=>{if(actif){tue();cours?.fin({stop:'arret'});return}actif=true;const m=z.querySelector('span').lastChild;m.textContent='Arrêter';T.hidden=true;const r=await lance(E.t.value,{tests:b.tests,dit:t=>{sortie.hidden=false;sortie.classList.remove('err');sortie.textContent=t}});actif=false;m.textContent='Vérifier';essais++;montre(sortie,r);if(r.tests&&!r.t.trim()&&!r.figs.length&&!r.tortue)sortie.hidden=true;
  if(r.tests){T.hidden=false;T.replaceChildren(...r.tests.map(([q,ok,v,w])=>el('li',{className:ok?'bon':'mauvais'},ico(ok?'ok':'non'),el('span',{},el('code',{},q),ok?' donne bien ':' : attendu ',el('code',{},w),ok?null:el('span',{},', obtenu ',el('code',{},v===''?'rien':v))),!ok&&(v==='None'||v.includes('NoneType'))?el('small',{},'La fonction renvoie None : il manque peut-être un return.'):null)));entre(T);if(r.tests.every(x=>x[1])){T.append(el('li',{className:'fini'},'Tous les tests passent !'));n?.()}}
  if(essais>=1&&b.sol&&sol.hidden){sol.hidden=false}};
 const E=editeur(b.s,()=>actif||go()),z=touche('Vérifier','ok',go,'vif petit'),x=touche('Recommencer','refaire',()=>{E.pose(b.s);sortie.hidden=T.hidden=true},'petit nu'),sol=touche('Voir une solution','oeil',()=>{E.pose(b.sol);sortie.hidden=T.hidden=true},'petit nu');sol.hidden=true;
 return el('div',{className:'py vivant defi'},el('p',{className:'et'},ico('crayon'),'À toi de coder'),b.t?H('p',b.t,'enonce'):null,E.z,el('div',{className:'touches'},z,x,sol),sortie,T)}
return{bloc,defi,lance,PRE}})();
