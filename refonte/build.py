"""Génère ../nouveau.html à partir de ../index.html (jamais modifié) + les fichiers de ce dossier.
Usage : python3 build.py"""
import re,base64,pathlib
H=pathlib.Path(__file__).parent;L=lambda n:(H/n).read_text(encoding='utf8')
s=(H.parent/'index.html').read_text(encoding='utf8')
def un(a,b,s,drapeau=0):
    r,n=re.subn(a,lambda m:b,s,count=1,flags=drapeau)
    assert n==1,'repère introuvable dans index.html : '+a[:60]
    return r
# 1. adoucir la typographie d'origine (graisses extrêmes, capitales)
s=re.sub(r'font-weight:900','font-weight:680',s);s=re.sub(r'font-weight:800','font-weight:620',s)
s=re.sub(r'text-transform:uppercase;?','',s)
# espace insécable normale dans les prix : la fine disparaît dans cette police
for v in 'vn':
    assert '.format(%s);'%v in s;s=s.replace('.format(%s);'%v,".format(%s).replace(/\\u202f/g,'\\u00a0');"%v,1)
# 2. nouvelle coque
s=un(r'<div id="betaBar".*?</header>',L('icones.svg.html')+L('coque.html'),s,re.S)
s=un(r'<main id="app" class="wrap">','<main id="app" class="wrap" tabindex="-1">',s)
s=un(r'<meta name="theme-color" content="[^"]*">','<meta name="theme-color" content="#004d3d">',s)
# 3. police + styles
f=base64.b64encode((H/'mona-sans.woff2').read_bytes()).decode()
css="@font-face{font-family:'Mona Sans';src:url(data:font/woff2;base64,"+f+") format('woff2');font-weight:200 900;font-stretch:75% 125%;font-display:swap}\n"+L('style.css')+L('epure.css')
s=un(r'</head>','<style>'+css+'</style>\n</head>',s)
i=s.rfind('<style>',0,s.index("@font-face{font-family:'Mona Sans'"));bloc=s[i:s.index('</style>\n</head>')+8]
# les styles du corps d'origine arrivent après : on place les nôtres en dernier
s=s.replace(bloc,'')
# 4. scripts, juste avant l'initialisation
m=re.search(r'<script>\s*/\* =+ INIT =+ \*/',s);assert m,'INIT introuvable'
js='\n'.join(L(n) for n in ['icones.js','app.js','annonce.js','carte3d.js'])
s=s[:m.start()]+bloc+'<script>'+L('three.min.js').replace('</script','<\\/script')+'</script>\n<script>\n'+js+'</script>\n'+s[m.start():]
(H.parent/'nouveau.html').write_text(s,encoding='utf8');print('nouveau.html',round(len(s.encode())/1e6,2),'Mo')
