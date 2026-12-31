/* =================== REFONTE — couche d'interface posée sur le moteur Jaay4 =================== */
const ic=(n,c)=>`<svg class="ic${c?' '+c:''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const DRAPS={SN:'<svg class="drap" viewBox="0 0 30 20" aria-hidden="true"><path fill="#00853f" d="M0 0h10v20H0z"/><path fill="#fdef42" d="M10 0h10v20H10z"/><path fill="#e31b23" d="M20 0h10v20H20z"/><path fill="#00853f" d="m15 6 1 3h3l-2.500 1.900 1 3.100-2.500-1.900-2.500 1.900 1-3.100L11 9h3z"/></svg>',
 GM:'<svg class="drap" viewBox="0 0 30 20" aria-hidden="true"><path fill="#ce1126" d="M0 0h30v6.700H0z"/><path fill="#fff" d="M0 6.700h30v6.600H0z"/><path fill="#0c1c8c" d="M0 7.800h30v4.400H0z"/><path fill="#3a7728" d="M0 13.300h30V20H0z"/></svg>'};
const drap=k=>DRAPS[ctyOf(k)]||'';

/* ---------- plus un seul emoji à l'écran : chaque emoji du moteur devient une icône ---------- */
const EMO=new RegExp('[\\u{1F1E6}-\\u{1F1FF}]{2}|(?![©®™])(?:\\p{Extended_Pictographic}|['+Object.keys(ICO).filter(k=>!/\p{Extended_Pictographic}/u.test(k)).join('')+'])[\\u{1F3FB}-\\u{1F3FF}\\uFE0F]*(?:\\u200D(?:\\p{Extended_Pictographic}|[♀♂])[\\u{1F3FB}-\\u{1F3FF}\\uFE0F]*)*','gu');
const EMO1=new RegExp(EMO.source,'u');
function ico(e){e=String(e||'');if(e==='🇸🇳')return DRAPS.SN;if(e==='🇬🇲')return DRAPS.GM;if(/^[\u{1F1E6}-\u{1F1FF}]/u.test(e))return'';const k=ICO[[...e][0]];return k?ic(k):'';}
const nu=s=>s.replace(EMO,'').replace(/ {2,}/g,' ').trim();
function deEmoji(t){const s=t.nodeValue;if(!s||!EMO1.test(s))return;const p=t.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|TITLE)$/.test(p.nodeName))return;
 if(p.id==='themeBtn'){p.innerHTML=ic(S.theme==='dark'?'soleil':'lune');return;}
 if(p.nodeName==='OPTION'){t.nodeValue=nu(s);return;}
 if(p.namespaceURI==='http://www.w3.org/2000/svg'){if(nu(s)===''){const k=ICO[[...s.trim()][0]],f=parseFloat(p.getAttribute('font-size')||getComputedStyle(p).fontSize)||12;if(k&&p.nodeName==='text'){const u=document.createElementNS('http://www.w3.org/2000/svg','use');u.setAttribute('href','#i-'+k);u.setAttribute('x',(+p.getAttribute('x')||0)-f/2);u.setAttribute('y',(+p.getAttribute('y')||0)-f*.85);u.setAttribute('width',f);u.setAttribute('height',f);u.setAttribute('pointer-events','none');p.replaceWith(u);}else t.nodeValue='';}else t.nodeValue=nu(s);return;}
 let src=s;const titre=p.closest('h1,h2,h3,h4');if(titre&&nu(titre.textContent))src=src.replace(new RegExp('^\\s*(?:'+EMO.source+')\\s*','u'),'');
 if(p.closest('a,button'))src=src.replace(/\s*→\s*$/,'');
 const f=document.createDocumentFragment();let i=0;for(const m of src.matchAll(EMO)){if(m.index>i)f.append(src.slice(i,m.index));const h=ico(m[0]);if(h){const x=document.createElement('template');x.innerHTML=h;f.append(x.content);}i=m.index+m[0].length;}
 if(i<src.length)f.append(src.slice(i));t.replaceWith(f);}
function deEmojiDans(n){if(n.nodeType===3){deEmoji(n);return;}if(n.nodeType!==1)return;const w=document.createTreeWalker(n,4),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(deEmoji);
 (n.matches('[placeholder]')?[n]:[]).concat([...n.querySelectorAll('[placeholder]')]).forEach(x=>{if(EMO1.test(x.placeholder))x.placeholder=nu(x.placeholder);});}
new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')deEmoji(m.target);else if(m.type==='attributes'){const x=m.target;if(EMO1.test(x.placeholder||''))x.placeholder=nu(x.placeholder);}else m.addedNodes.forEach(deEmojiDans);})).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder']});
deEmojiDans(document.body);

/* ---------- catégories ---------- */
CAT.couture.e='👘';CAT.elec.e='💻';
const COURT={veh:'Véhicules|Vehicles',immo:'Immobilier|Property',vac:'Vacances|Holidays',mob:'Mobiles|Mobiles',elec:'Électronique|Electronics',jobs:'Emplois|Jobs',svc:'Services|Services',couture:'Couture|Tailoring',garde:'Gardiennage|Security',gp:'Colis GP|GP parcels',home:'Maison|Home',mode:'Mode|Fashion',hobby:'Loisirs|Leisure',anim:'Animaux|Animals',free:'Gratuit|Free'};
const court=c=>Lg(COURT[c.k]||c.n);
const ESPACES=()=>[['#/shops','boutique',TT('Boutiques','Shops')],['#/neuf','p-buildings',TT('Immobilier neuf','New homes')],['#/auto','p-car-simple',TT('Auto neuf','New cars')],['#/emploi','p-briefcase',TT('Jaay4 Emploi','Jaay4 Jobs')],['#/gp','p-airplane-tilt',TT('Trouver un GP','Find a GP')],['#/espacepro','p-identification-badge',TT('Espace Pro','Pro space')],['#/tarifs','p-star',TT('Packs Pro','Pro packs')]];
const zq=()=>S.zones.size?'&z='+encodeURIComponent(zStr(S.zones)):'';

{const _rs=renderShell;renderShell=function(){_rs();const lb=$('#lbar');if(lb)lb.remove();
 $('#betaBar').textContent=TT('Version bêta : les paiements sont simulés et vos annonces restent sur cet appareil.','Beta version: payments are simulated and your ads stay on this device.');
 $('#utarifs').textContent=innerWidth<700?TT('Options Pro offertes','Free Pro options'):TT('Options Pro offertes au lancement','Pro options free at launch');
 $('#hf1').textContent=TT('Mes','My');$('#hf2').textContent=TT('Favoris','Favourites');$('#sellLbl').textContent=TT('Vendre','Sell');
 $('#hq').placeholder=innerWidth<700?TT('Que cherchez-vous ?','What are you looking for?'):TT('Rechercher une voiture, une villa, un téléphone…','Search for a car, a villa, a phone…');
 $('#cbar').innerHTML=`<button type="button" class="allcat" id="allcat">${ic('tout')}<span>${TT('Tout voir','See all')}</span></button>`+CATS.map(c=>`<a href="#/s?c=${c.k}" data-k="${c.k}">${ico(c.e)}<span>${court(c)}</span></a>`).join('');
 $('#megaIn').innerHTML=`<div class="mesp"><h4>${TT('Les espaces Jaay4','Jaay4 spaces')}</h4>${ESPACES().map(e=>`<a href="${e[0]}">${ic(e[1])}${e[2]}</a>`).join('')}</div><div class="mcol">${CATS.map(c=>`<div><h4 data-go="#/s?c=${c.k}">${ico(c.e)}${esc(Lg(c.n))}</h4>${c.s.map(s=>`<a href="#/s?c=${c.k}&sub=${s[0]}">${esc(Lg(s[1]))}</a>`).join('')}</div>`).join('')}</div>`;
 const fp=$('#fpop');fp.querySelector('.logo').innerHTML=$('header.top .logo').innerHTML.replace(/ id="[^"]*"/g,'');
 fp.firstElementChild.insertAdjacentHTML('beforeend',`<a class="ancien" href="index.html">${TT('Revenir au design précédent','Back to the previous design')}</a>`);
 stripActif();entete();};}
function stripActif(){const k=S.route==='s'&&SP?SP.get('c'):null;$$('#cbar a').forEach(a=>{const on=a.dataset.k===k;a.classList.toggle('on',on);on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');});}
{const _r=render;render=function(){_r();stripActif();entete();};}

/* ---------- compte, panier ---------- */
function entete(){const u=$('#userSlot');if(!u)return;const n=DB.user?DB.user.name.split(' ')[0]:'';u.innerHTML=`<small>${n?TT('Bonjour, ','Hi, ')+esc(n):TT('Se connecter','Sign in')}</small><b>${TT('Compte','Account')}</b>`;
 let q=0,t=0;for(const s in DB.cart||{})for(const id in DB.cart[s]){const a=byId(id);if(a){q+=DB.cart[s][id];t+=a.p*DB.cart[s][id];}}$('#cartN').textContent=q;$('#cartT').textContent=fmt(t);$('#hcart').classList.toggle('vide',!q);}
{const _b=badges;badges=function(){_b();entete();};const _c=cartFab;cartFab=function(){_c();const b=$('#cartFab');if(b)b.remove();entete();};}
const fermer=()=>{$('#amenu').classList.add('hide');$('#accBtn').setAttribute('aria-expanded','false');};
$('#accBtn').addEventListener('click',e=>{e.stopPropagation();const m=$('#amenu'),h=!m.classList.contains('hide');if(h){fermer();return;}
 m.innerHTML=(DB.user?'':`<button type="button" class="btn y" data-login>${TT('Se connecter ou créer un compte','Sign in or create an account')}</button>`)+[['#/me/ads','p-tag',TT('Mes annonces','My ads')],['#/me/orders','p-package',TT('Mes commandes','My orders')],['#/me/saved','cloche',TT('Recherches et alertes','Searches and alerts')],['#/me/mesures','p-ruler',TT('Mes mensurations','My measurements')],['#/pro','boutique',TT('Ma boutique','My shop')],['#/espacepro','p-identification-badge',TT('Espace Pro','Pro space')],['#/me/account','compte',TT('Paramètres du compte','Account settings')]].map(x=>`<a href="${x[0]}" role="menuitem">${ic(x[1])}${x[2]}</a>`).join('');
 m.classList.remove('hide');$('#accBtn').setAttribute('aria-expanded','true');});
document.addEventListener('click',e=>{if(!e.target.closest('#amenu')||e.target.closest('a,button'))fermer();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){fermer();$('#mega').classList.remove('show');}});
$('#hcart').addEventListener('click',()=>{const L=Object.keys(DB.cart||{}).filter(k=>cartCount(k)&&getShop(k));if(L.length===1){openCart(L[0]);return;}
 if(L.length){modal(`<h3 style="margin-top:0">${TT('Vos paniers','Your carts')}</h3><p class="mut">${TT('Chaque boutique livre séparément.','Each shop delivers separately.')}</p>${L.map(k=>`<button type="button" class="pline" data-pan="${k}"><span class="pl" style="background:${getShop(k).color}">${ico(getShop(k).logo)}</span><b>${esc(getShop(k).name)}</b><i>${cartCount(k)}</i>${ic('droite')}</button>`).join('')}`);$('#modal').onclick=e=>{const b=e.target.closest('[data-pan]');if(b){$('#modal').onclick=null;closeModal();openCart(b.dataset.pan);}};return;}
 modal(`<div class="pvide">${ic('panier')}<h3>${TT('Votre panier est vide','Your cart is empty')}</h3><p class="mut">${TT('Les produits des boutiques s’achètent en ligne, avec un paiement bloqué jusqu’à réception.','Shop products can be bought online, with payment held until delivery.')}</p><a class="btn" href="#/shops">${TT('Voir les boutiques','See the shops')}</a></div>`);});
$('#hcat').addEventListener('click',()=>setTimeout(()=>$('#mega').classList.toggle('show')));
new IntersectionObserver(e=>document.body.classList.toggle('defile',!e[0].isIntersecting)).observe($('#cnav'));

/* une photo d'illustration n'est gardée que si elle montre bien ce qui est vendu ; sinon, l'icône */
{const SANS=['bikes','jakarta','comm','parts','boats','bicycles','land','cattle','poultry','dogs','fish','petacc','farm','teacher'];SEEDS.forEach(a=>{if(SANS.includes(a.sub))a.ill='';else if(a.sub==='new')a.ill=IMG.newp;else if(a.sub==='cars'&&hashN(a.id)%2)a.ill=IMG.show;else if(a.cat==='jobs'&&hashN(a.id)%2)a.ill=IMG.office;});}

/* ---------- cartes d'annonces ---------- */
const CADRES=['','transform:scaleX(-1)','transform:scale(1.3);transform-origin:22% 62%','transform:scale(-1.22,1.22);transform-origin:50% 40%','transform:scale(1.16);transform-origin:82% 70%'];
const photo=a=>{const p=photoOf(a);return p?`<img src="${p}" alt="" loading="lazy" ${a.photos&&a.photos.length?'':`style="${CADRES[hashN(a.id+'c')%5]}"`}>`:ico(a.e);};
card=function(a){const fav=DB.favs.includes(a.id),d=distOf(a),tp=transp(a),sh=shopOf(a),st=adSt(a.id);
 const et=st?`<span class="etq v">${st.st==='sold'?TT('Vendu','Sold'):TT('Réservé, livraison en cours','Reserved, on delivery')}</span>`:a.feat?`<span class="etq">${TT('À la une','Featured')}</span>`:'';
 return `<article class="card ${a.feat?'feat':''}" data-id="${a.id}" tabindex="0"><div class="im">${photo(a)}${et}${a.photos&&a.photos.length>1?`<span class="pc">${ic('p-camera')}${a.photos.length}</span>`:''}
  <button type="button" class="heart ${fav?'on':''}" data-fav="${a.id}" aria-label="${TT('Ajouter aux favoris','Add to favourites')}"><span>${ic(fav?'coeur-plein':'coeur')}</span></button></div>
  <div class="cb"><div class="pr">${priceTxt(a,1)}${a.ptype==='Négociable'&&!st?` <em>${TT('négociable','negotiable')}</em>`:''}</div><div class="tl">${esc(title(a))}</div><div class="sp">${esc(specLine(a).replace(/ · /g,', '))}</div>
  <div class="ft"><span>${esc(locTxt(a))}${d!=null?`, ${d<1?'<1':Math.round(d)} km`:''}</span><span>${ago(a.d)}</span></div>
  ${(a.seller&&a.seller.ver)||tp!=null||sh?`<div class="tr">${a.seller&&a.seller.ver?`<span>${ic('verifie')}${sh?esc(sh.name):TT('Vendeur vérifié','Verified seller')}</span>`:sh?`<span>${ic('boutique')}${esc(sh.name)}</span>`:''}${tp!=null?`<span title="${TT('Part de l’historique renseignée par le vendeur','Share of the history filled in by the seller')}">${TT('Historique','History')} ${tp} %</span>`:''}</div>`:''}</div></article>`;};
shopTile=function(s){const n=shopProducts(s.slug).length;return `<a class="shopt" href="#/shop/${s.slug}"><div class="sb" style="background-image:url(${s.banner||IMG[s.img]||''})"></div><div class="sbo"><span class="sl" style="background:${s.color}">${ico(s.logo)||esc(s.logo)}</span><span><b>${esc(s.name)}</b><small>${esc(tl(s.tag))}</small><small class="sn">${ic('etoile')}${s.rating||TT('Nouveau','New')}, ${n} ${TT('produits','products')}, ${esc(s.city)}</small></span></div></a>`;};

/* ---------- accueil ---------- */
pageHome=function(){const N={};SC().forEach(a=>N[a.cat]=(N[a.cat]||0)+1);
 const shops=ALLSHOPS().filter(s=>!S.countries.size||S.countries.has(shopCty(s))).slice(0,5);
 $('#app').innerHTML=`
 <section class="une">
  <form class="depot" id="depot" autocomplete="off"><h1>${TT('Vendez en 30 secondes, gratuitement','Sell in 30 seconds, for free')}</h1>
   <div class="dch"><label for="dq">${TT('Que vendez-vous ?','What are you selling?')}</label><div><input id="dq" maxlength="80" placeholder="${TT('iPhone 13, canapé, Hilux 2016…','iPhone 13, sofa, Hilux 2016…')}"><button type="submit" class="btn">${TT('Déposer','Post')}</button></div></div>
   <div class="dsu" id="dsu" aria-live="polite"></div></form>
  <a class="af" href="#/pro"><span style="background-image:url(${IMG.tailor})"></span><b>${TT('Ouvrez votre boutique en ligne','Open your online shop')}</b><p>${TT('Un mini-site à votre nom, un panier, et les paiements Wave, Orange Money ou carte.','A mini-site in your name, a cart, and Wave, Orange Money or card payments.')}</p></a>
  <a class="af s" href="#/s?c=vac"><span style="background-image:url(${IMG.lodge})"></span><b>${TT('Vos vacances au bord de l’eau','Your holidays by the water')}</b><p>${TT('Villas, lodges et appartements à réserver.','Villas, lodges and apartments to book.')}</p></a>
 </section>
 <section class="sect"><div class="sh"><h2>${TT('Parcourir les catégories','Browse categories')}</h2><button type="button" class="link" id="voirTout">${TT('Toutes les sous-catégories','All subcategories')}</button></div>
  <div class="index">${CATS.map(c=>`<div><a class="it" href="#/s?c=${c.k}${zq()}">${ico(c.e)}<b>${court(c)}</b><i>${N[c.k]||0}</i></a><p>${c.s.slice(0,3).map(s=>`<a href="#/s?c=${c.k}&sub=${s[0]}${zq()}">${esc(Lg(s[1]).split(/[:(]/)[0].trim())}</a>`).join('')}</p></div>`).join('')}</div></section>
 <section class="carte" aria-label="${TT('Carte des annonces','Ad map')}"><div class="ct"><h2>${TT('Où cherchez-vous ?','Where are you looking?')}</h2><p>${TT('Cliquez sur une région pour descendre jusqu’aux quartiers. Glissez pour tourner la carte.','Click a region to go down to its neighbourhoods. Drag to turn the map.')}</p></div>
  <div class="zwrap"><div id="hzm"></div><div class="zpanel"><div id="hcty"></div><div id="hzp"></div></div></div></section>
 <section class="sect"><div class="sh"><h2>${TT('Trois espaces dédiés','Three dedicated spaces')}</h2></div><div class="esp">${[['#/neuf','newp',TT('Immobilier neuf','New homes'),TT('Programmes sur plan, villas clé en main et paiement échelonné.','Off-plan projects, turnkey villas and staged payments.')],['#/auto','show',TT('Auto neuf','New cars'),TT('Concessions officielles, configurateur et simulateur de financement.','Official dealers, configurator and financing simulator.')],['#/emploi','office',TT('Emploi','Jobs'),TT('Offres vérifiées, CV en ligne et candidature en un clic.','Verified jobs, online CV and one-click application.')]].map(e=>`<a href="${e[0]}"><span style="background-image:url(${IMG[e[1]]})"></span><b>${e[2]}</b><p>${e[3]}</p></a>`).join('')}</div></section>
 <section class="sect"><div class="sh"><h2 id="fh"></h2><a class="link" href="#/s?feat=1${zq()}">${TT('Tout voir','See all')}</a></div><div class="grid vit" id="featGrid"></div></section>
 <section class="sect bq"><div class="sh"><h2>${TT('Boutiques à découvrir','Shops to discover')}</h2><a class="link" href="#/shops">${TT('Toutes les boutiques','All shops')}</a></div><div class="shops-grid">${shops.map(shopTile).join('')}</div></section>
 <section class="sect"><div class="sh"><h2 id="rh"></h2></div><div class="grid" id="freshGrid"></div><div class="more"><button class="btn o" type="button" id="moreBtn">${TT('Afficher plus d’annonces','Show more ads')}</button></div></section>`;
 $('#voirTout').addEventListener('click',()=>{window.scrollTo({top:0});setTimeout(()=>$('#mega').classList.add('show'));});
 const dq=$('#dq'),su=$('#dsu');const props=()=>{const ks=dq.value.trim().length>2?aiCats(dq.value).slice(0,3):[];su.innerHTML=ks.length?`<span>${TT('Publier dans','Post in')}</span>`+ks.map(k=>`<button type="button" data-sub="${k}">${ico(SUB[k].e)}${esc(Lg(SUB[k].n))}</button>`).join(''):`<span>${TT('Photos, prix conseillé et emplacement : on vous guide.','Photos, price advice and location: we guide you.')}</span>`;return ks;};props();
 const vendre=k=>{SELL=newSell();const t=dq.value.trim();if(t.length>3)SELL.title=/^.[A-Z]/.test(t)?t:t[0].toUpperCase()+t.slice(1);if(k){SELL.sub=k;SELL.cat=SUB[k].cat;SELL.step='form';if(SELL.cat==='free')SELL.ptype=k==='swap'?'Troc':'Gratuit';}location.hash='#/sell';};
 dq.addEventListener('input',props);su.addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(b)vendre(b.dataset.sub);});$('#depot').addEventListener('submit',e=>{e.preventDefault();vendre(props()[0]);});
 homeCty();homeLists();$('#hcty').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)toggleCountry(b.dataset.c);});
 const zm=ZoneMap($('#hzm'),$('#hzp'),{sel:S.zones,mode:'home',onChange:set=>{S.zones=new Set(set);savePrefs();clearTimeout(pageHome._t);pageHome._t=setTimeout(()=>homeLists(),350);},onCountry:c=>toggleCountry(c,true)});S.maps.push(zm);S.hzm=zm;};
homeCty=function(){const el=$('#hcty');if(!el)return;el.innerHTML=['SN','GM'].map(c=>`<button type="button" data-c="${c}" class="${S.countries.has(c)?'on':''}" aria-pressed="${S.countries.has(c)}">${DRAPS[c]}${COUNTRY[c][S.lang]}${S.countries.has(c)?ic('ok'):''}</button>`).join('');};
/* mélange les annonces pour que deux photos d'illustration identiques ne se suivent pas */
function meler(L){const G=new Map();L.forEach(a=>{const k=photoOf(a);(G.get(k)||G.set(k,[]).get(k)).push(a);});const out=[];while(out.length<L.length)G.forEach(g=>{if(g.length)out.push(g.shift());});return out;}
homeLists=function(ads){if(S.route!=='')return;const fg=$('#freshGrid'),ft=$('#featGrid');if(!fg)return;ads=ads||SC().filter(a=>zMatch(a,S.zones));const ou=S.zones.size?TT(' à ',' in ')+esc(zLabel(S.zones)):S.geo?TT(' autour de ',' around ')+esc(S.geo.name):'';
 $('#fh').innerHTML=TT('À la une','Featured')+ou;$('#rh').innerHTML=TT('Annonces récentes','Recent ads')+ou;
 const nette=a=>[IMG.tailor,IMG.newp,IMG.show,IMG.office,IMG.gp,IMG.guard].includes(photoOf(a));const feat=meler(ads.filter(a=>a.feat)).slice(0,5);{const i=feat.findIndex(nette);if(i>0)feat.unshift(feat.splice(i,1)[0]);}ft.classList.toggle('vit',feat.length===5);ft.innerHTML=feat.length?feat.map(card).join(''):`<div class="empty" style="grid-column:1/-1">${TT('Pas d’annonce à la une dans cette zone. Élargissez votre sélection sur la carte.','No featured ads in this area. Widen your selection on the map.')}</div>`;
 const vus=new Set(feat.map(a=>a.id)),fresh=meler(ads.filter(a=>!vus.has(a.id)).sort((a,b)=>b.d-a.d));let n=0;fg.innerHTML='';const mb=$('#moreBtn');const more=()=>{fg.insertAdjacentHTML('beforeend',fresh.slice(n,n+15).map(card).join(''));n+=15;mb.classList.toggle('hide',n>=fresh.length);};more();mb.onclick=more;
 if(!ads.length)fg.innerHTML=`<div class="empty" style="grid-column:1/-1"><h3>${TT('Aucune annonce ici pour le moment','No ads here yet')}</h3><p class="mut">${TT('Élargissez le rayon ou choisissez une autre zone.','Widen the radius or choose another area.')}</p><button class="btn" type="button" data-openloc>${TT('Changer ma zone','Change my area')}</button></div>`;};
scopeTxt=(_=>function(){return _().replace(EMO,'').replace(/^\s+/,'').replace(/ · /g,', ').replace('Partout, choisir ma zone','Sénégal et Gambie').replace('Everywhere, set my area','Senegal and The Gambia');})(scopeTxt);
