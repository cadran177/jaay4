/* =================== ÉPURE — page d'annonce, onglets et replis ===================
   Le moteur construit la page et branche les actions ; on déplace ses boutons (les actions suivent)
   et on remplace la mise en page. */
const pli=(t,v,corps,o)=>`<details class="pli"${o?' open':''}><summary><b>${t}</b>${v?`<span>${v}</span>`:''}${ic('bas')}</summary><div>${corps}</div></details>`;
const ligne=(t,v,c)=>`<div class="pli fixe${c?' '+c:''}"><b>${t}</b><span>${v}</span></div>`;
/* onglets accessibles : [{t:titre, b:pastille, n:noeud ou html}] */
function onglets(host,L,actif,cb){const u='o'+Math.random().toString(36).slice(2,7);host.innerHTML=`<div class="ong" role="tablist">${L.map((o,i)=>`<button type="button" role="tab" id="${u}t${i}" aria-controls="${u}p${i}">${o.t}${o.b?` <i>${o.b}</i>`:''}</button>`).join('')}</div>${L.map((o,i)=>`<div class="opan" role="tabpanel" id="${u}p${i}" aria-labelledby="${u}t${i}"></div>`).join('')}`;
 const B=$$('.ong>button',host),P=$$('.opan',host);L.forEach((o,i)=>{if(typeof o.n==='string')P[i].innerHTML=o.n;else [].concat(o.n).forEach(n=>P[i].append(n));});
 const go=(i,f)=>{B.forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1;P[j].hidden=j!==i;});if(f){B[i].focus({preventScroll:true});B[i].scrollIntoView({block:'nearest',inline:'nearest'});cb&&cb(i);}};
 B.forEach((b,i)=>{b.onclick=()=>go(i,1);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();go((i+d+B.length)%B.length,1);}};});go(Math.min(actif||0,L.length-1));return go;}

/* chiffres clés : les quatre informations que l'on cherche en premier */
const CLES=['year','km','fuel','gear','surf','rooms','bed','bath','guests','storage','ram','cond','batt','contract','mode','exp','from','to','kg','date','breed','age','power','delay'];
function valeurs(a){const x=a.a||{};return fsOf(a.sub).filter(f=>f.t!=='multi'&&!f.priv&&x[f.k]!=null&&x[f.k]!=='').map(f=>{let v=optLabel(f,x[f.k]);if(f.vin)v=String(x[f.k]).slice(0,4)+'•••••••••'+String(x[f.k]).slice(-4);else if(f.t==='num')v=nf(x[f.k])+(f.u?' '+f.u:'');if(/^\d{4}-\d\d-\d\d$/.test(v))v=new Date(v+'T12:00').toLocaleDateString(S.lang==='en'?'en-GB':'fr-FR',{day:'numeric',month:'short',year:'numeric'});return{k:f.k,l:Lg(f.l),v:String(v)};});}
function texteAnnonce(a){const lab=new Set(fsOf(a.sub).map(f=>Lg(f.l)));return (a.desc||aiDesc(a).replace(title(a),title(a).split(/ — /)[0])).split('\n').filter(l=>{const m=l.match(/^•\s*(.+?)\s*:/);return!(m&&lab.has(m[1]))&&!/^(Contactez-moi via le chat Jaay4|Contact me via Jaay4 chat)/.test(l.trim());}).join('\n').replace(/\n{3,}/g,'\n\n').replace(/(\d+) propriétaire\(s\) précédent\(s\)/g,(m,n)=>n+(n>1?' propriétaires précédents':' propriétaire précédent')).replace(/(\d+) previous owner\(s\)/g,(m,n)=>n+(n>1?' previous owners':' previous owner')).trim();}
const tab=L=>`<dl class="spec">${L.map(r=>`<div><dt>${esc(r.l)}</dt><dd>${esc(r.v)}</dd></div>`).join('')}</dl>`;
const puces=L=>`<ul class="coches">${L.map(t=>`<li>${ic('ok')}${esc(t)}</li>`).join('')}</ul>`;

function historique(a){const H=histOf(a.sub);if(!H||!a.h)return'';const h=a.h,tp=transp(a);const S1=[],out=[];
 H.f.forEach(f=>{const v=h[f.k];if(v==null||v===''||(Array.isArray(v)&&!v.length))return;const l=esc(Lg(f.l).replace(/\s*\(.*\)$/,''));
  if(f.t==='multi'){const L=v.map(o=>o===V(NONE)?TT('Aucun','None'):optLabel(f,o));out.push(L.length<3?ligne(l,esc(L.join(', '))):pli(l,L.length,puces(L)));}
  else if(f.t==='textarea'){const L=String(v).split(/\n|;/).map(s=>s.trim()).filter(Boolean);out.push(L.length<2&&L[0].length<28?ligne(l,esc(L[0])):pli(l,L.length>1?L.length:'',L.map(s=>`<p>${esc(s)}</p>`).join('')));}
  else S1.push({l:Lg(f.l),v:optLabel(f,v)});});
 return `<p class="chapo"><b>${tp>=80?TT('Historique très complet','Very complete history'):tp>=55?TT('Historique partiel','Partial history'):TT('Peu d’informations, soyez vigilant','Little information, be careful')}</b> ${TT('Déclaré par le vendeur, non vérifié par Jaay4.','Declared by the seller, not verified by Jaay4.')}</p>${S1.length?pli(TT('État et parcours','Condition and background'),S1.length,tab(S1)):''}${out.join('')}`;}

{const _pi=pageItem;pageItem=function(id){_pi(id);const a=byId(id),app=$('#app'),lay=$('.ilay',app);if(!a||!lay)return;
 const q=s=>$(s,app),own=a.mine,sh=shopOf(a),vac=a.cat==='vac',sub=SUB[a.sub],st=adSt(id);
 const gal=q('#gal'),th=q('#thumbs'),fav=q('.pbox [data-fav]'),part=q('#shareBtn'),buy=q('#buyNow'),add=q('#addCart'),chat=q('#chatBtn'),offre=q('#offerBtn'),tel=q('#phoneBtn'),wa=q('.ilay a[href*="wa.me"]'),mes=q('#measBtn'),book=q('#book'),rep=q('#reportBtn'),ban=q('.dbanner'),media=q('.media4'),vin=q('#vinItem'),ask=q('[data-askhist]'),map=q('.gmap'),sim=app.querySelector(':scope>.sect');
 const liens=$$('.ilay a[href*="google.com/maps"],.ilay a[href*="v=map"]',app),mine=$$('.ilay a[href^="#/sell/edit"],.ilay a[href="#/me"]',app),gpl=q('.ilay a[href="#/gp"]');
 const vues=((rep&&rep.parentElement.textContent.replace(/^.*?·/,'').match(/\d[\d\s\u00a0]*/))||[''])[0].trim();
 const vinTxt=vin?!!((a.a||{}).vin||a.vinr):0;
 const V=valeurs(a),C=[...CLES.map(k=>V.find(v=>v.k===k)),...V].filter((v,i,L)=>v&&v.v.length<=18&&!/^(Les deux|Both|Oui|Non|Yes|No|Autre|Other)$/i.test(v.v)&&L.indexOf(v)===i).slice(0,4),reste=V.filter(v=>!C.includes(v));
 const mult=fsOf(a.sub).filter(f=>f.t==='multi'&&Array.isArray((a.a||{})[f.k])&&a.a[f.k].length).map(f=>({l:Lg(f.l),L:a.a[f.k].map(v=>optLabel(f,v))}));
 const eq=mult.filter(m=>m.L.length>3);reste.push(...mult.filter(m=>m.L.length<4).map(m=>({l:m.l,v:m.L.join(', ')})));
 const txt=texteAnnonce(a),tp=transp(a);

 /* --- onglets --- */
 const O=[{t:TT('Description','Description'),n:`<div class="recit${txt.length>420?' long':''}">${esc(txt)}</div>${txt.length>420?`<button type="button" class="link" data-lire>${TT('Lire la suite','Read more')}</button>`:''}${eq.map(e=>`<h3>${esc(e.l)}</h3>${puces(e.L)}`).join('')}`}];
 if(reste.length)O.push({t:TT('Caractéristiques','Specifications'),n:tab(reste)});
 const hs=historique(a);
 if(hs||ask||vin){const d=document.createElement('div');d.innerHTML=hs||(ask?`<p class="chapo">${TT('Le vendeur n’a pas encore renseigné l’historique. Demandez-le avant d’acheter.','The seller hasn’t filled in the history yet. Ask for it before buying.')}</p>`:'');if(ask){ask.className='btn o';ask.textContent=TT('Demander l’historique','Ask for the history');d.append(ask);}
  if(vin){const px=vin.previousElementSibling;d.insertAdjacentHTML('beforeend',pli(TT('Rapport VIN international','International VIN report'),TT('15 pays','15 countries'),`<p>${TT('Immatriculations, kilométrage, sinistres, vol et rappels dans 15 pays.','Registrations, mileage, damage, theft and recalls across 15 countries.')}</p><div class="vinl"></div>`));const w=$('.vinl',d);if(px)w.append(px);vin.className='btn o sm';w.append(vin);}
  O.push({t:TT('Historique','History'),b:tp!=null?tp+' %':'',n:d});}
 if(media)O.push({t:a.video&&$('[data-pano]',media)?TT('Vidéo et visite','Video and tour'):a.video?TT('Vidéo','Video'):TT('Visite 360°','360° tour'),n:media});
 {const d=document.createElement('div');d.className='lieu';d.innerHTML=`<p class="chapo"><b>${esc(locTxt(a))}</b> ${a.exact?esc(a.addr||''):TT('Zone approximative. Le vendeur vous donnera l’adresse exacte.','Approximate area. The seller will give you the exact address.')}</p>`;if(map){map.removeAttribute('style');d.append(map);}const l=document.createElement('div');l.className='liens';liens.forEach((x,i)=>{x.className='link';x.textContent=[TT('Ouvrir dans Google Maps','Open in Google Maps'),TT('Itinéraire','Directions'),TT('Annonces autour','Ads nearby')][i];l.append(x);});d.append(l);O.push({t:TT('Emplacement','Location'),n:d});}

 /* --- panneau --- */
 const cur=S.cur==='EUR'?'XOF':'EUR',conseils=[TT('Payez avec Jaay4 Pay, ou en main propre après avoir vu l’article.','Pay with Jaay4 Pay, or in person after seeing the item.'),TT('Rencontrez-vous dans un lieu public.','Meet in a public place.')];
 if(a.cat==='immo')conseils.push(TT('Terrain ou maison : faites vérifier le titre par un notaire avant tout paiement.','Land or house: have the title checked by a notary before paying.'));if(a.cat==='veh')conseils.push(TT('Vérifiez le VIN et la carte grise, et faites un essai routier.','Check the VIN and registration, and take a test drive.'));if(['mob','elec'].includes(a.cat))conseils.push(TT('Vérifiez l’IMEI ou le numéro de série.','Check the IMEI or serial number.'));if(a.cat==='anim')conseils.push(TT('Demandez une vidéo récente et le carnet de vaccination.','Ask for a recent video and the vaccination record.'));
 const p=document.createElement('aside');p.className='achat';p.innerHTML=`<div class="aban"></div><p class="ou">${esc(locTxt(a))}<span>${ago(a.d)}</span></p><h1>${esc(title(a))}</h1>
  <div class="prix">${priceTxt(a,1)}${a.p&&!vac&&!['jobs','gp','garde'].includes(a.cat)?` <em>${a.ptype==='Négociable'?TT('négociable','negotiable'):TT('prix ferme','fixed price')}</em>`:''}</div>
  ${a.p?`<details class="dev"><summary>${TT('soit environ','about')} ${fmt(a.p,cur)}${ic('bas')}</summary><div>${['XOF','GMD','EUR','USD'].filter(c=>c!==S.cur&&c!==cur).map(c=>`<span>${fmt(a.p,c)}</span>`).join('')}</div></details>`:''}
  <div class="act"></div><div class="cont"></div>
  <${sh?`a href="#/shop/${sh.slug}"`:'div'} class="vend"><span class="avatar"${sh?` style="background:${sh.color}"`:''}>${sh?ico(sh.logo):esc(initials(a.seller.n))}</span><span><b>${esc(a.seller.n)}${a.seller.ver?ic('verifie'):''}</b><small>${sh?`${sh.rating}/5, ${sh.reviews} ${TT('avis','reviews')}`:`${a.seller.pro?TT('Professionnel','Business'):TT('Particulier','Private seller')} ${TT('depuis','since')} ${a.seller.since||2026}`}</small></span>${sh?ic('droite'):''}</${sh?'a':'div'}>
  <div class="plis">${book?pli(TT('Dates et réservation','Dates and booking'),'',`<div class="abook"></div>`):''}${buy&&a.cat!=='veh'?pli(TT('Acheter en ligne','Buy online'),'',`<p>${TT('Cette boutique accepte le paiement en ligne. L’argent n’est versé au vendeur qu’après réception.','This shop accepts online payment. The seller is paid only after delivery.')}</p><div class="enligne"></div>`):''}${pli(TT('Conseils avant de payer','Tips before you pay'),'',`<ul>${conseils.map(c=>`<li>${c}</li>`).join('')}</ul>`)}</div>
  <div class="ref"><span>${TT('Réf.','Ref.')} ${esc(a.id.toUpperCase())}${vues?`, ${vues} ${TT('vues','views')}`:''}</span></div>`;
 const P=s=>$(s,p),bt=(b,c,h)=>{b.className=c;b.removeAttribute('style');if(h)b.innerHTML=h;return b;};
 if(ban)P('.aban').append(ban);if(book){book.className='';P('.abook').append(book);}
 const act=P('.act'),cont=P('.cont');
 if(own)mine.forEach((m,i)=>act.append(bt(m,i?'btn o':'btn',i?TT('Mes annonces','My ads'):TT('Modifier mon annonce','Edit my ad'))));
 /* petites annonces : on contacte le vendeur ; l'achat en ligne reste une option repliée des boutiques */
 if(chat)act.append(bt(chat,'btn',a.cat==='jobs'?TT('Écrire au recruteur','Message the recruiter'):['vac','svc','couture','garde','gp','free'].includes(a.cat)?TT('Écrire à l’annonceur','Message the advertiser'):TT('Écrire au vendeur','Message the seller')));
 if(mes)act.append(bt(mes,'btn o',TT('Envoyer mes mensurations','Send my measurements')));if(gpl)act.append(bt(gpl,'btn o',TT('Comparer les GP','Compare GPs')));
 if(tel){cont.append(bt(tel,'tu',ic('p-phone')+TT('Appeler','Call')));new MutationObserver(()=>{if(/\+22/.test(tel.textContent))tel.classList.add('num');}).observe(tel,{childList:true,subtree:true});}
 if(wa)cont.append(bt(wa,'tu',ic('p-whatsapp-logo-f')+'WhatsApp'));
 if(offre)cont.append(bt(offre,'tu',ic('p-tag')+TT('Faire une offre','Make an offer')));
 if(buy&&a.cat!=='veh'){const z=P('.enligne');z.append(bt(buy,'btn o',TT('Acheter en ligne','Buy online')),bt(add,'link',TT('Mettre de côté dans la boutique','Set aside in the shop')));}
 if(rep){rep.className='link';rep.removeAttribute('style');rep.textContent=TT('Signaler','Report');P('.ref').append(rep);}

 /* --- assemblage --- */
 const outils=document.createElement('div');outils.className='outils';if(fav)outils.append(bt(fav,'heart'+(DB.favs.includes(id)?' on':'')));if(part)outils.append(bt(part,'heart',ic('dehors')));gal.append(outils);
 q('.crumbs').innerHTML=`<a href="#/s?c=${a.cat}&sub=${a.sub}">${ic('gauche')}${esc(Lg(sub.n))}</a>`;
 const g=document.createElement('div');g.className='gauche';g.append(gal);if(th)g.append(th);if(C.length)g.insertAdjacentHTML('beforeend',`<dl class="cles">${C.map(c=>`<div><dd>${esc(c.v)}</dd><dt>${esc(c.l)}</dt></div>`).join('')}</dl>`);const oh=document.createElement('div');oh.className='infos';g.append(oh);onglets(oh,O);
 lay.className='annonce';lay.replaceChildren(g,p);
 const lire=$('[data-lire]',oh);if(lire)lire.onclick=()=>{$('.recit',oh).classList.remove('long');lire.remove();};
 if(sim)sim.classList.add('sim');
 if(chat&&!own){const b=document.createElement('div');b.className='abar';b.innerHTML=`<b>${priceTxt(a,1)}</b><button type="button" class="btn y">${TT('Écrire','Message')}</button>`;$('button',b).onclick=()=>chat.click();app.append(b);}
};}

/* ---------- filtres repliables, tarifs en onglets ---------- */
const PLIE={};
function plierFiltres(){$$('#filters,.vf').forEach(F=>{const L=$$('.fs',F).filter(f=>$('h5',f)),n=F.id==='filters'?3:2;L.forEach((f,i)=>{if(f.dataset.pl)return;f.dataset.pl=1;const h=$('h5',f),sm=$('small',h);if(sm)sm.remove();const k=h.textContent.trim();
   $$('.ck',f).forEach(c=>{const s=$('small',c);if(s&&s.textContent.trim()==='0'&&!$('input',c).checked)c.remove();});$$('a.sub:not(.on)',f).forEach(s=>{const z=s.lastElementChild;if(z&&z.textContent.trim()==='0')s.remove();});
   const pris=$('input:checked,.mc .on',f)||$$('.mm input',f).some(x=>x.value);const clos=pris?false:k in PLIE?PLIE[k]:i>=n;f.classList.add('repli');f.classList.toggle('clos',clos);h.setAttribute('role','button');h.tabIndex=0;h.setAttribute('aria-expanded',!clos);h.insertAdjacentHTML('beforeend',ic('bas'));
   const go=()=>{const c=f.classList.toggle('clos');PLIE[k]=c;h.setAttribute('aria-expanded',!c);};h.onclick=go;h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}};});});}
let TARIF=0;
function rangerTarifs(){const G=$$('#app .pgroup');if(S.route!=='tarifs'||!G.length||$('#app .tong'))return;const L=G.map(g=>{const t=g.nextElementSibling,d=$('.mut',g);return{t:esc(nu($('h3',g).textContent)).split(' / ')[0],n:d?[d,t]:[t]};});
 const host=document.createElement('div');host.className='tong';G[0].before(host);onglets(host,L,TARIF,i=>TARIF=i);G.forEach(g=>g.remove());
 const h=$$('#app h3').find(x=>/Options à la carte|Add-ons|À la carte/i.test(x.textContent)),bx=h&&h.nextElementSibling;const mettre=(t,n)=>{const w=document.createElement('div');w.innerHTML=pli(t,'','');const d=w.firstChild;n.before(d);n.classList.remove('box');n.removeAttribute('style');$('div',d).append(n);return d;};
 if(bx){mettre(nu(h.textContent),bx);h.remove();}const ul=$('#app ul.tips');if(ul){const b=ul.closest('.box'),t=b&&$('b',b);if(t){const s=nu(t.textContent);t.remove();mettre(s,b);}}}
new MutationObserver(()=>{plierFiltres();rangerTarifs();}).observe($('#app'),{childList:true,subtree:true});
{const _r=render;render=function(){document.body.dataset.r='';_r();document.body.dataset.r=S.route||'accueil';};}
