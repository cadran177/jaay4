"""Fabrique icones.svg.html (sprite) et icones.js (emoji -> icone).
Source : Phosphor Icons (MIT) + 4 pictogrammes dessines pour Jaay4.
Usage : python3 icones.py <dossier @phosphor-icons/core/assets>"""
import re,sys,json,pathlib
A=pathlib.Path(sys.argv[1]);H=pathlib.Path(__file__).parent
D='duotone';R='regular';F='fill';B='bold'
UI={ # nom interne : (fichier, graisse)
 'recherche':('magnifying-glass',B),'micro':('microphone',D),'lieu':('map-pin',D),'coeur':('heart',R),'coeur-plein':('heart',F),
 'chat':('chat-circle-dots',D),'cloche':('bell',D),'compte':('user-circle',D),'panier':('shopping-cart-simple',D),'plus':('plus',B),
 'bas':('caret-down',B),'haut':('caret-up',B),'droite':('caret-right',B),'gauche':('caret-left',B),'fleche':('arrow-right',R),'fleche-g':('arrow-left',R),
 'dehors':('arrow-up-right',R),'ok':('check',B),'x':('x',B),'etoile':('star',F),'verifie':('seal-check',F),'tout':('squares-four',D),
 'lune':('moon',D),'soleil':('sun',D),'maison':('house-line',D),'boutique':('storefront',D),'relief':('cube',D),'plan':('map-trifold',D),
 'cocher':('check-square',D),'case':('square',R),'cible':('crosshair-simple',D),'liste':('list',B),'grille':('squares-four',F),'poignee':('hand-swipe-left',D)}
M='''🚗 car-profile|🏠 house-line|🏖 umbrella|📱 device-mobile|💻 laptop|💼 briefcase|🛠 wrench|🛋 armchair|👗 dress|⚽ soccer-ball|🐑 =belier|🎁 gift|🧵 yarn|🛡 shield-check|✈ airplane-tilt
🏍 motorcycle|🛵 moped|🚚 truck|⚙ gear-six|🛶 =pirogue|🚲 bicycle|🏡 house|🔑 key|🏗 buildings|📐 ruler|🏢 building-office|🏬 storefront|🏪 storefront|🛏 bed|🏝 island|🌊 waves|🛖 tent|🏛 bank
📲 device-tablet|🎧 headphones|📺 television|🧊 snowflake|❄ snowflake|🫧 washing-machine|🍳 cooking-pot|📷 camera|📸 camera|🎮 game-controller|☀ solar-panel|🔋 battery-charging|⌨ keyboard|📈 chart-line-up|☎ headset|🚕 taxi|🚖 taxi|🗂 folder-open|👩 chalkboard-teacher|👨 chef-hat|🛎 bell-simple|🔧 wrench|🖥 desktop
📚 books|🔌 plug|💇 scissors|✂ scissors|🔨 hammer|🧽 spray-bottle|🧹 broom|⚖ scales|🚛 truck-trailer|🎉 confetti|🎪 confetti|🪴 potted-plant|🧸 baby|🏺 lamp
👘 =boubou|👔 shirt-folded|🧒 baby|💍 diamond|💄 drop|🏋 barbell|🥁 =djembe|🎲 dice-five|🐄 cow|🐓 bird|🐕 dog|🐏 =belier|🐠 fish|🦴 bone|🚜 tractor|🔄 swap
📍 map-pin|🎯 crosshair-simple|🗺 map-trifold|🌍 globe-hemisphere-east|🌐 globe-simple|🧭 compass|📌 push-pin|⛶ arrows-out|🔍 magnifying-glass:bold|🔎 magnifying-glass:bold|🎙 microphone|🔔 bell|🔕 bell-slash|💬 chat-circle-dots|✨ sparkle|🤖 robot|🤝 handshake|💳 credit-card|🔒 lock-simple|💰 coins|💸 money-wavy|💵 money|🧮 calculator|🏦 bank|⚡ lightning
✅ check-circle:fill|✓ check:bold|✔ check:bold|☑ check-square|❌ x-circle:fill|✕ x:bold|⚠ warning|🚨 siren|💥 car-profile|❓ question|ℹ info|💡 lightbulb|🚀 rocket-launch|⭐ star|★ star:fill|☆ star|❤ heart:fill|♡ heart:regular|🔥 trend-up|🏆 trophy|🔝 arrow-up:bold|📣 megaphone|🏷 tag
🛒 shopping-cart-simple|🛍 shopping-bag|📦 package|📤 upload-simple|📩 envelope-simple|✉ envelope-simple|📨 paper-plane-tilt|➤ paper-plane-tilt:fill|📬 tray|📞 phone|📟 phone|🟢 whatsapp-logo:fill|🟠 circle:fill|🔗 link-simple|↗ arrow-up-right:regular|→ arrow-right:regular|← arrow-left:regular|↔ arrows-left-right|⇄ arrows-left-right|↩ arrow-u-up-left|‹ caret-left:bold|› caret-right:bold|▾ caret-down:bold
🥽 virtual-reality|🎬 film-slate|🎥 video-camera|📹 video-camera|▶ play:fill|◀ caret-left:bold|⏸ pause:fill|👁 eye|👀 eye|✏ pencil-simple|🗑 trash|🖨 printer|💾 floppy-disk|📋 clipboard-text|📄 file-text|📘 book-open|📊 chart-bar|📅 calendar-blank|⏳ hourglass-medium|⌛ hourglass-medium|⌚ watch|🎨 palette|🧩 puzzle-piece|☰ list:bold|▦ squares-four:fill|＋ plus:bold
👤 user-circle|👥 users|🧑 identification-badge|🪪 identification-card|🧍 person|👋 hand-waving|👍 thumbs-up|🤷 question|☝ hand-pointing|👆 hand-pointing|👈 arrow-left|🙂 smiley|🎓 student|🏫 graduation-cap|📏 ruler|🪡 needle|🧶 yarn|🎽 t-shirt|🌙 moon|🦺 shield-star
🚘 car-simple|🚙 jeep|🛻 truck|🚐 van|🚢 boat|🛬 airplane-landing|🏨 bed|🏙 buildings|🏘 buildings|🌴 tree-palm|🍲 bowl-steam|⚑ flag'''
CUST={
'belier':('<path d="M66 96h80c20 0 32 16 32 38s-14 38-34 38H76c-26 0-46-16-46-40 0-22 16-36 36-36Z"{T}/>',
 'M178 116c0 34-12 56-34 56H76c-26 0-46-16-46-40 0-22 16-36 36-36h56 M58 170v46 M88 172v44 M126 172v44 M156 166v50 M30 132c-8 6-10 16-8 26 M154 84a11 11 0 1 1 18-9c0 17-12 29-28 28-20-1-32-18-28-38 5-22 26-35 48-31 14 3 24 11 30 22 M194 56l34 30c7 7 3 20-8 20h-26c-10 0-16 5-16 14'),
'boubou':('<path d="M96 36 64 48 72 216H184L192 48 160 36C156 56 100 56 96 36Z"{T}/>',
 'M96 36 52 52 16 132l40 20 16-30v94h112v-94l16 30 40-20-36-80-44-16 M96 36c4 22 60 22 64 0 M128 54v70 M112 92l16 34 16-34 M96 216v-20 M160 216v-20'),
'pirogue':('<path d="M16 112c44 28 180 28 224 0-8 48-36 72-72 72H88c-36 0-64-24-72-72Z"{T}/>',
 'M16 112c44 28 180 28 224 0-8 48-36 72-72 72H88c-36 0-64-24-72-72Z M52 156h152 M128 132V36l52 72 M24 212c18-12 34-12 52 0s34 12 52 0 34-12 52 0 34 12 52 0'),
'djembe':('<path d="M44 60c2 48 34 60 50 84h68c16-24 48-36 50-84-24 26-144 26-168 0Z"{T}/>',
 'M212 58c0 14-38 24-84 24S44 72 44 58s38-24 84-24 84 10 84 24Z M44 58c2 50 34 62 50 86L76 222h104l-18-78c16-24 48-36 50-86 M94 144h68 M66 76l26 66 M100 82l8 60 M156 82l-8 60 M190 76l-26 66 M84 188h88'),
}
def sym(id,file,w):
    n=file+('' if w=='regular' else '-'+w); s=(A/w/f'{n}.svg').read_text()
    s=re.sub(r'^<svg[^>]*>|</svg>$','',s.strip()).replace('opacity="0.2"','style="fill:var(--ton,currentColor);opacity:var(--ton-o,.2)"')
    return f'<symbol id="i-{id}" viewBox="0 0 256 256">{s}</symbol>'
out={};mp={}
for k,(f,w) in UI.items(): out[k]=sym(k,f,w)
for ent in re.split(r'[|\n]',M):
    if not ent.strip(): continue
    e,n=ent.split(' ')
    if n[0]=='=': mp[e]=n[1:];continue
    f,_,w=n.partition(':');w=w or D;k='p-'+f+('' if w==D else '-'+w[0])
    if not (A/w/(f+('' if w==R else '-'+w)+'.svg')).exists(): sys.exit('absente : '+f)
    out.setdefault(k,sym(k,f,w));mp[e]=k
T=' style="fill:var(--ton,currentColor);opacity:var(--ton-o,.2)"'
for k,(t,d) in CUST.items(): out[k]=f'<symbol id="i-{k}" viewBox="0 0 256 256">{t.replace("{T}",T)}<path d="{d}" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></symbol>'
(H/'icones.svg.html').write_text('<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+''.join(out.values())+'</svg>')
(H/'icones.js').write_text('const ICO='+json.dumps(mp,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(out),'icones,',len(mp),'emojis')
