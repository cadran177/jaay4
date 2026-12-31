/* =================== CARTE 3D — maquette du Sénégal et de la Gambie ===================
   Remplace ZoneMap() du moteur en gardant la même interface : {paint,Z,zoomTo,refresh,destroy}.
   Sans WebGL, l'ancienne carte SVG prend le relais. */
(function(){
const Ancienne=ZoneMap;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const webgl=(()=>{try{const c=document.createElement('canvas');return !!(window.WebGL2RenderingContext&&c.getContext('webgl2'));}catch(e){return false;}})();
const W=650,H=480,ox=x=>x-W/2,oz=y=>y-H/2;
let COARSE=null;
function coarse(){if(COARSE)return COARSE;const subs={},d=.05,dl=d*1.156/CX;let row=0;
  for(let lat=16.75;lat>12.25;lat-=d,row++)for(let lon=-17.6+(row%2?dl/2:0);lon<-11.3;lon+=dl){if(!pip(lon,lat,SN_POLY))continue;const g=pip(lon,lat,GM_POLY);const r=g?gmReg(lon,lat):snReg(lon,lat);if(r)(subs[r]=subs[r]||[]).push([px(lon),py(lat),lon,lat]);}
  return COARSE={subs,r:d*K*.667};}
/* relief : plateau bas, qui monte vers les collines de Kédougou */
const relief=(lon,lat)=>{const a=Math.hypot((lon+12.1)*CX,lat-12.6);return 7+Math.max(0,1-a/2.3)*13+Math.sin(lon*7.3+lat*3.1)*.35+Math.sin(lat*11-lon*4)*.3;};

ZoneMap=function(root,panel,o){
  if(!webgl)return Ancienne(root,panel,o);
  const T=T3;const home=o.mode==='home';
  const Z={lvl:0,cur:'',mode:'explore',sel:new Set(o.sel||[]),busy:false,alive:true,plat:false};
  const pool=o.pool||(()=>LIVE().filter(inRadius));let ADS=pool();
  root.classList.add('m3');root.innerHTML=`<canvas tabindex="-1" aria-hidden="true"></canvas><div class="m3l"></div><div class="m3t" role="status"></div>
   <div class="m3b"><button type="button" data-zt="back" class="hide">${ic('fleche-g')}<span></span></button><button type="button" data-zt="select" aria-pressed="false">${ic('cocher')}<span></span></button><button type="button" data-zt="plat" aria-pressed="false">${ic('plan')}<span></span></button></div>`;
  const cv=$('canvas',root),lab=$('.m3l',root),tip=$('.m3t',root);
  const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.5,4000);
  const hemi=new T.HemisphereLight(0xffffff,0x0b5a49,1.55);sc.add(hemi);
  const sun=new T.DirectionalLight(0xfff8ea,2.35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;sc.add(sun,sun.target);
  const mer=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({color:0x00130e,opacity:.42}));mer.rotation.x=-Math.PI/2;mer.receiveShadow=true;sc.add(mer);
  {const p=[];for(let l=-19;l<=-10;l+=1)p.push(ox(px(l)),0,oz(py(18)),ox(px(l)),0,oz(py(11)));for(let l=11;l<=18;l+=1)p.push(ox(px(-19)),0,oz(py(l)),ox(px(-10)),0,oz(py(l)));
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const L=new T.LineSegments(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.09}));L.position.y=.05;sc.add(L);}
  const mat=new T.MeshLambertMaterial({flatShading:true});
  const m4=new T.Matrix4(),col=new T.Color();const dep=[ox(px(-17.45)),oz(py(14.7))];

  /* une couche = un InstancedMesh de prismes, rangés par zone */
  function couche(subs,r,pre){const keys=Object.keys(subs);const n=keys.reduce((s,k)=>s+subs[k].length,0);const g=new T.CylinderGeometry(r*.975,r*.975,1,6);g.translate(0,.5,0);
    const mesh=new T.InstancedMesh(g,mat,n);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;const idx=new Map(),q=(x,y)=>Math.round(x/(r*.866))+'_'+Math.round(y/(r*1.5));const o0=subs[keys[0]][0];
    keys.forEach(k=>subs[k].forEach(c=>idx.set(q(c[0]-o0[0],c[1]-o0[1]),k)));
    const Q={},own=new Array(n);let i=0;keys.forEach(k=>{const C=subs[k].map(c=>{const X=Math.round((c[0]-o0[0])/(r*.866)),Y=Math.round((c[1]-o0[1])/(r*1.5));
        const bord=[[2,0],[-2,0],[1,1],[1,-1],[-1,1],[-1,-1]].some(d=>{const v=idx.get((X+d[0])+'_'+(Y+d[1]));return v&&v!==k;});
        const x=ox(c[0]),z=oz(c[1]);return{x,z,h:relief(c[2],c[3])-(bord?1.3:0),b:bord?.87:1-((X*7+Y*13)%5)*.008,d:Math.hypot(x-dep[0],z-dep[1])};});
      Q[pre+k]={i0:i,C,l:0,tl:0,e:pre?0:1,te:1,c:new T.Color('#f3f4ec'),tc:new T.Color('#f3f4ec'),sale:true};for(let j=0;j<C.length;j++)own[i++]=pre+k;});
    sc.add(mesh);return{mesh,Q,own,dispose(){sc.remove(mesh);g.dispose();mesh.dispose();}};}
  const base=coarse();const L0=couche(base.subs,base.r,'');let L2=null,L3=null;
  let intro=calme||!home?9:-1; /* -1 : attend d'être visible */
  function ecrire(L,k){const q=L.Q[k];const a=L.mesh.instanceMatrix.array;q.C.forEach((c,j)=>{let f=q.e;if(L===L0&&intro<9){const u=clamp(((intro<0?0:intro)-c.d*.0024)/.7,0,1);f*=1-Math.pow(1-u,3);}
      const n=(q.i0+j)*16;const h=Math.max(.002,(c.h+q.l)*f);a[n]=f>.01?1:.0001;a[n+1]=a[n+2]=a[n+3]=a[n+4]=0;a[n+5]=h;a[n+6]=a[n+7]=a[n+8]=a[n+9]=0;a[n+10]=f>.01?1:.0001;a[n+11]=0;a[n+12]=c.x;a[n+13]=0;a[n+14]=c.z;a[n+15]=1;
      col.copy(q.c).multiplyScalar(c.b);L.mesh.setColorAt(q.i0+j,col);});L.mesh.instanceMatrix.needsUpdate=true;L.mesh.instanceColor.needsUpdate=true;}

  /* épingles : tige + tête, une par ville */
  let pins=null;function epingles(){if(pins){sc.remove(pins.a,pins.b);pins.a.geometry.dispose();pins.b.geometry.dispose();pins=null;}const s=V3.s;const by={};
    ADS.forEach(a=>{if(S.countries.size&&!S.countries.has(REG[a.r].c))return;const fin=Z.lvl>=2;const k=fin?a.lat.toFixed(Z.lvl===3?3:2)+a.lng.toFixed(Z.lvl===3?3:2):a.city;const c=fin?[a.lat,a.lng]:CITY[a.city]||[a.lat,a.lng];(by[k]=by[k]||{la:c[0],ln:c[1],n:0}).n++;});
    const P=Object.values(by);if(!P.length)return;const ga=new T.CylinderGeometry(.32,.32,1,6);ga.translate(0,.5,0);const gb=new T.SphereGeometry(1,14,10);
    const a=new T.InstancedMesh(ga,pmA,P.length),b=new T.InstancedMesh(gb,pmB,P.length);a.frustumCulled=b.frustumCulled=false;b.castShadow=true;
    P.forEach((p,i)=>{const x=ox(px(p.ln)),z=oz(py(p.la)),y=relief(p.ln,p.la)*s,t=s*(11+Math.min(10,Math.sqrt(p.n)*2.6)),r=s*(1.5+Math.min(2.6,Math.sqrt(p.n)*.55));
      m4.makeScale(s,t,s).setPosition(x,y,z);a.setMatrixAt(i,m4);m4.makeScale(r,r,r).setPosition(x,y+t,z);b.setMatrixAt(i,m4);});sc.add(a,b);pins={a,b};}
  const pmA=new T.MeshBasicMaterial({color:0x8d9a92}),pmB=new T.MeshLambertMaterial({color:0xe2502b});
  let anneau=null;function rayon(){if(anneau){sc.remove(anneau);anneau.geometry.dispose();anneau=null;}const g=S.geo;if(!g)return;const r=Math.max(g.km,3)/111*K;anneau=new T.Mesh(new T.TorusGeometry(r,.7*V3.s,6,90),new T.MeshBasicMaterial({color:0xffc52e}));anneau.rotation.x=Math.PI/2;anneau.position.set(ox(px(g.lng)),relief(g.lng,g.lat)*V3.s+1.5*V3.s,oz(py(g.lat)));sc.add(anneau);}

  /* caméra */
  const V3={x:0,z:0,d:900,e:300,s:1,az:-.3,po:.84};let vue=Object.assign({},V3),but=Object.assign({},V3),anim=null,sz=[1,1],marge=0,PTS=[];
  /* silhouette de la zone visée : points extrêmes dans 24 directions, pour cadrer au plus juste */
  function silhouette(k){const L=zLevel(k);let P;if(L===0)P=SN_POLY.map(p=>[ox(px(p[0])),oz(py(p[1]))]);else{const C=L===1?[].concat(...Object.keys(base.subs).filter(r=>REG[r].c===k).map(r=>base.subs[r])):[].concat(...Object.values(L===2?fineGeo(k).subs:quartGeo(k).subs));P=C.map(c=>[ox(c[0]),oz(c[1])]);}
    const out=[];for(let i=0;i<24;i++){const a=i*Math.PI/12,cx=Math.cos(a),sx=Math.sin(a);let b=null,m=-1e9;P.forEach(p=>{const v=p[0]*cx+p[1]*sx;if(v>m){m=v;b=p;}});out.push(b);}return out;}
  const etendue=P=>Math.max(Math.max(...P.map(p=>p[0]))-Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))-Math.min(...P.map(p=>p[1])),4);
  const vP=new T.Vector3();
  function camera(x,z,d,s){const po=Z.plat?.02:V3.po,az=Z.plat?0:V3.az;cam.position.set(x+d*Math.sin(po)*Math.sin(az),d*Math.cos(po),z+d*Math.sin(po)*Math.cos(az));cam.near=d*.05;cam.far=d*6;cam.lookAt(x,0,z);cam.updateProjectionMatrix();cam.updateMatrixWorld();}
  /* cherche la cible et la distance qui font tenir P dans l'espace libre de l'écran */
  function cadrer(P,s){const e=etendue(P);let x=P.reduce((a,p)=>a+p[0],0)/24,z=P.reduce((a,p)=>a+p[1],0)/24,d=e*2.2;const g=home&&sz[0]>900?36:16,X0=g,X1=sz[0]-marge-g,Y0=home&&sz[0]>900?(Z.lvl?104:120):34,Y1=sz[1]-(home&&sz[0]>900?84:72);
    for(let i=0;i<7;i++){camera(x,z,d,s);let a=1e9,b=1e9,c=-1e9,f=-1e9;P.forEach(p=>[0,16*s].forEach(y=>{vP.set(p[0],y,p[1]).project(cam);const u=(vP.x+1)/2*sz[0],v=(1-vP.y)/2*sz[1];a=Math.min(a,u);b=Math.min(b,v);c=Math.max(c,u);f=Math.max(f,v);}));
      const k=Math.max((c-a)/(X1-X0),(f-b)/(Y1-Y0));const mpp=2*d*Math.tan(cam.fov*Math.PI/360)/sz[1];const az=Z.plat?0:V3.az,po=Z.plat?.02:V3.po;const du=((a+c)/2-(X0+X1)/2)*mpp,dv=((b+f)/2-(Y0+Y1)/2)*mpp/Math.max(.35,Math.cos(po));
      x+=du*Math.cos(az)+dv*Math.sin(az);z+=-du*Math.sin(az)+dv*Math.cos(az);d*=k;}return{x,z,d,e};}
  const recadrer=()=>{if(PTS.length&&sz[0]>1&&!anim)Object.assign(V3,cadrer(PTS,V3.s));};
  function taille(){const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;if(sz[0]!==w||sz[1]!==h){sz=[w,h];R.setSize(w,h,false);}
    marge=home&&w>900?Math.min(root.getBoundingClientRect().right-panel.parentElement.getBoundingClientRect().left+12,w*.48):0;cam.aspect=w/h;marge?cam.setViewOffset(w,h,marge/2,0,w,h):cam.clearViewOffset();cam.updateProjectionMatrix();recadrer();sale(true);}
  function placer(){camera(V3.x,V3.z,V3.d,V3.s);
    const e=V3.e*.62;sun.position.set(V3.x-e*1.1,e*1.35,V3.z-e*.75);sun.target.position.set(V3.x,0,V3.z);sun.target.updateMatrixWorld();const c=sun.shadow.camera;c.left=c.bottom=-e*1.15;c.right=c.top=e*1.15;c.near=e*.2;c.far=e*4.5;c.updateProjectionMatrix();sun.shadow.normalBias=V3.s*.35;sun.shadow.bias=-.0006;}

  /* états & couleurs */
  const kids=()=>zKids(Z.cur);const count=k=>k?ADS.filter(a=>zMatch(a,new Set([k]))).length:ADS.length;const off=c=>S.countries.size&&!S.countries.has(c);let hov=null;
  function etat(k){let p=k;while(p!=null&&p!==''){if(Z.sel.has(p))return'full';p=zParent(p);}for(const s of Z.sel)if(zIsAnc(k,s))return'part';return'';}
  const visee=k=>hov!=null&&(k===hov||zIsAnc(hov,k));
  function teinter(q,k,ext){const c=ctyOf(k),st=etat(k),n=isDark();let h=off(c)?(n?'#24483f':'#4f7d70'):ext?(n?'#1f4a3f':'#39705f'):c==='GM'?(n?'#8fb5a8':'#bfdccf'):(n?'#c9cfc4':'#f3f4ec');
    let l=0;if(!ext&&!off(c)){if(st==='full'){h='#ffc52e';l=2.5;}else if(st==='part')h='#ffe3a1';if(visee(k)){l+=3.2;if(!st)h=n?'#fff':'#ffffff';}}q.tc.set(h);q.tl=l;q.sale=true;}
  function paint(){const reg=Z.cur.split(':')[0];
    for(const k in L0.Q){const ext=(Z.lvl===1&&REG[k].c!==Z.cur)||Z.lvl>=2;L0.Q[k].te=Z.lvl>=2&&k===reg&&L2?0:1;teinter(L0.Q[k],k,ext);}
    if(L2)for(const k in L2.Q){L2.Q[k].te=Z.lvl<2||k.split(':')[0]!==reg||(Z.lvl===3&&k===Z.cur)?0:1;teinter(L2.Q[k],k,Z.lvl===3);}
    if(L3)for(const k in L3.Q){L3.Q[k].te=Z.lvl===3?1:0;teinter(L3.Q[k],k,false);}
    $$('button',lab).forEach(b=>{b.classList.toggle('on',etat(b.dataset.z)==='full'||(Z.lvl===0&&S.countries.has(b.dataset.z)));b.classList.toggle('off',!!off(ctyOf(b.dataset.z)));b.classList.toggle('vu',b.dataset.z===hov);});sale();}

  /* étiquettes HTML projetées */
  function centre(k){const L=zLevel(k);if(L===1)return k==='SN'?[px(-14.9),py(15.1)]:[px(-15.3),py(13.5)];if(L===2)return GEO.cen[k];const p=k.split(':');return L===3?fineGeo(p[0]).cen[p[1]]:quartGeo(p[0]+':'+p[1]).cen[p[2]];}
  let ANC=[];const v3=new T.Vector3();
  function etiquettes(){lab.innerHTML=kids().map(k=>`<button type="button" tabindex="-1" data-z="${k}"><b>${esc(zName(k))}</b><i>${count(k)}</i></button>`).join('');
    ANC=$$('button',lab).map(b=>{const k=b.dataset.z,c=centre(k);const ln=ipx(c[0]),la=ipy(c[1]);return{b,k,n:count(k)+(k===CAPITAL[Z.cur]?99:0),x:ox(c[0]),z:oz(c[1]),y:relief(ln,la)+3,w:b.offsetWidth,h:b.offsetHeight};}).sort((a,b)=>b.n-a.n);}
  function poserEtiquettes(){const pris=[];ANC.forEach(a=>{v3.set(a.x,a.y*V3.s,a.z).project(cam);const x=(v3.x+1)/2*sz[0],y=(1-v3.y)/2*sz[1];const r=[x-a.w/2-3,y-a.h-2,x+a.w/2+3,y+3];
      const vis=x>10&&x<sz[0]-marge-10&&y>20&&y<sz[1]-10&&!pris.some(p=>r[0]<p[2]&&r[2]>p[0]&&r[1]<p[3]&&r[3]>p[1]);if(vis)pris.push(r);a.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;a.b.classList.toggle('cache',!vis);});}

  /* boucle : ne tourne que s'il se passe quelque chose et si la carte est à l'écran */
  let id=0,der=0,ombre=true,visible=false;function sale(o){if(o!==0)ombre=true;if(!id&&Z.alive&&visible){der=performance.now();id=requestAnimationFrame(tour);}}
  function tour(t){id=0;if(!Z.alive)return;if(!root.isConnected){detruire();return;}const dt=Math.min(.12,(t-der)/1000);der=t;let encore=false;
    if(intro<9&&visible){if(intro<0)intro=0;intro+=dt;encore=true;ombre=true;if(intro>2.4){intro=9;epingles();lab.classList.remove('off');}for(const k in L0.Q)L0.Q[k].sale=true;}
    if(anim){const u=clamp((t-anim.t)/anim.d,0,1),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;['x','z'].forEach(p=>V3[p]=vue[p]+(but[p]-vue[p])*e);['d','e','s'].forEach(p=>V3[p]=vue[p]*Math.pow(but[p]/vue[p],e));ombre=true;if(u>=1){const f=anim.fin;anim=null;f&&f();}encore=true;}
    const f=calme?1:1-Math.exp(-dt*9);[L0,L2,L3].forEach(L=>{if(!L)return;L.mesh.scale.y=V3.s;for(const k in L.Q){const q=L.Q[k];if(!q.sale)continue;q.l+=(q.tl-q.l)*f;q.e+=(q.te-q.e)*f;q.c.lerp(q.tc,f);if(Math.abs(q.l-q.tl)<.02&&Math.abs(q.e-q.te)<.004&&Math.abs(q.c.r-q.tc.r)+Math.abs(q.c.g-q.tc.g)+Math.abs(q.c.b-q.tc.b)<.006){q.l=q.tl;q.e=q.te;q.c.copy(q.tc);q.sale=L===L0&&intro<9;}else encore=true;ecrire(L,k);ombre=true;}});
    placer();if(ombre){R.shadowMap.needsUpdate=true;ombre=false;}R.render(sc,cam);poserEtiquettes();if(encore||anim)sale();else[L0,L2,L3].forEach(L=>L&&(L.mesh.boundingSphere=null));}
  const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible){taille();sale();}},{threshold:.08});io.observe(root);
  const ro=new ResizeObserver(()=>taille());ro.observe(root);if(home)ro.observe(panel);

  function zoomTo(k){if(Z.busy)return;const L=zLevel(k);if(L>3||(L===3&&!QUART[k])||(k===Z.cur&&L===Z.lvl))return;Z.busy=true;hov=null;const reg=k.split(':')[0];
    if(L>=2&&(!L2||L2.r!==reg)){if(L2)L2.dispose();const g=fineGeo(reg);L2=couche(g.subs,g.rh/.64*.667,reg+':');L2.r=reg;}
    if(L===3){if(L3)L3.dispose();const g=quartGeo(k);L3=couche(g.subs,g.rh/.64*.667,k+':');}
    Z.lvl=L;Z.cur=k;if(intro<9)intro=9;lab.classList.add('off');PTS=silhouette(k);const ns=clamp(etendue(PTS)/W,.012,1);vue=Object.assign({},V3);but=Object.assign({},V3,cadrer(PTS,ns),{s:ns});
    paint();anim={t:performance.now(),d:calme?1:1050,fin(){Z.busy=false;for(const q in L0.Q)L0.Q[q].sale=true;etiquettes();paint();epingles();rayon();lab.classList.remove('off');}};der=performance.now();
    boutons();renderPanel();sale();if(!visible){anim.fin();Object.assign(V3,but);anim=null;}}
  function toggle(k){const sel=Z.sel;let a=null,p=zParent(k);while(p!=null&&p!==''){if(sel.has(p)){a=p;break;}p=zParent(p);}
    if(a){let cur=a;while(cur!==k){sel.delete(cur);let ch=k;while(zParent(ch)!==cur)ch=zParent(ch);zKids(cur).forEach(x=>{if(x!==ch)sel.add(x);});cur=ch;}}
    else if(sel.has(k))sel.delete(k);
    else{[...sel].forEach(s=>{if(zIsAnc(k,s))sel.delete(s);});sel.add(k);let c=k;for(;;){const pp=zParent(c);if(pp==null||pp==='')break;if(zKids(pp).every(x=>sel.has(x))){zKids(pp).forEach(x=>sel.delete(x));sel.add(pp);c=pp;}else break;}}
    paint();renderPanel();o.onChange&&o.onChange(new Set(sel));}
  function agir(k){if(k==null||Z.busy)return;if(Z.mode==='select'||!hasKids(k)){toggle(k);return;}zoomTo(k);}

  /* pointeur : survol, clic, rotation */
  const ray=new T.Raycaster(),mp=new T.Vector2();
  function sous(e){const b=cv.getBoundingClientRect();mp.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(mp,cam);const Ls=[L3,L2,L0].filter(Boolean);let best=null;Ls.forEach(L=>{const h=ray.intersectObject(L.mesh,false)[0];if(h&&(!best||h.distance<best.d)){const k=L.own[h.instanceId];if(L.Q[k].te>0)best={d:h.distance,k};}});if(!best)return null;
    let k=best.k;const l=zLevel(k);if(Z.lvl===0)return ctyOf(k);if(Z.lvl===1)return ctyOf(k)===Z.cur?k:ctyOf(k);if(Z.lvl===2)return k.startsWith(Z.cur)?k:l===2?k:null;return l===4?k:l===3?k:null;}
  let dr=null,att=0;const survol=k=>{if(k===hov)return;hov=k;cv.style.cursor=k!=null?'pointer':'grab';tip.textContent=k!=null?`${zName(k)}, ${count(k)} ${TT('annonces','ads')}`:'';tip.classList.toggle('on',k!=null);paint();};
  cv.addEventListener('pointerdown',e=>{dr={x:e.clientX,y:e.clientY,az:V3.az,po:V3.po,m:0};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{if(dr){const dx=e.clientX-dr.x,dy=e.clientY-dr.y;dr.m=Math.max(dr.m,Math.hypot(dx,dy));if(dr.m>5&&!Z.plat&&!anim){V3.az=clamp(dr.az-dx*.005,-1.25,1.25);if(e.pointerType==='mouse')V3.po=clamp(dr.po-dy*.004,.25,1.2);cv.style.cursor='grabbing';recadrer();sale(0);}return;}
    if(e.pointerType!=='mouse'||Z.busy||att)return;att=requestAnimationFrame(()=>{att=0;survol(sous(e));});});
  cv.addEventListener('pointerup',e=>{const d=dr;dr=null;cv.style.cursor='grab';if(d&&d.m<=5)agir(sous(e));});
  cv.addEventListener('pointercancel',()=>{dr=null;});root.addEventListener('pointerleave',()=>{if(!dr)survol(null);});
  lab.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)agir(b.dataset.z);});
  lab.addEventListener('pointerover',e=>{const b=e.target.closest('[data-z]');if(b&&!Z.busy)survol(b.dataset.z);});
  root.addEventListener('click',e=>{const b=e.target.closest('[data-zt]');if(!b)return;const m=b.dataset.zt;if(m==='back')zoomTo(zParent(Z.cur)||'');else if(m==='select'){Z.mode=Z.mode==='select'?'explore':'select';boutons();}else{Z.plat=!Z.plat;boutons();recadrer();sale();}});
  function boutons(){const q=k=>$(`[data-zt=${k}]`,root);q('back').classList.toggle('hide',Z.lvl===0);$('span',q('back')).textContent=Z.lvl?zName(zParent(Z.cur)):'';const s=q('select'),p=q('plat');s.setAttribute('aria-pressed',Z.mode==='select');$('span',s).textContent=TT('Cocher plusieurs zones','Tick several areas');p.setAttribute('aria-pressed',Z.plat);$('span',p).textContent=TT('Vue du dessus','Top view');}

  function renderPanel(){ADS=pool();const ks=kids();const chaine=[];let p=Z.cur;while(p!=null){chaine.unshift(p);p=zParent(p);}
    const sel=[...Z.sel],total=ADS.filter(a=>zMatch(a,Z.sel)&&inCountries(a)).length,top=Z.lvl>=1?topSold(Z.cur):[],st=etat(Z.cur);
    panel.innerHTML=`${chaine.length>1?`<div class="mfil">${chaine.slice(0,-1).map(k=>`<button type="button" data-zoom="${k}">${esc(zName(k))}</button>${ic('droite')}`).join('')}</div>`:''}
     <div class="mtit"><div><h3>${esc(Z.lvl?zName(Z.cur):TT('Sénégal et Gambie','Senegal and The Gambia'))}</h3><p>${count(Z.cur)} ${TT('annonces','ads')}${S.geo?`, ${TT('à moins de','within')} ${S.geo.km} km ${TT('de','of')} ${esc(S.geo.name)}`:''}</p></div>${Z.lvl>=2?`<label class="ck"><input type="checkbox" data-tg="${Z.cur}" ${st==='full'?'checked':''} data-ind="${st==='part'?1:''}">${TT('Tout','All')}</label>`:''}</div>
     ${top.length?`<div class="mtop"><span>${TT('Le plus vendu ici','Best sellers here')}</span>${top.map(t=>`<a href="#/s?c=${SUB[t.sub].cat}&sub=${t.sub}&z=${encodeURIComponent(Z.cur)}">${ico(SUB[t.sub].e)}${esc(Lg(SUB[t.sub].n).split(/[:(&]/)[0].trim())}</a>`).join('')}</div>`:''}
     <div class="mlis">${ks.map(k=>{const s2=etat(k);return `<div class="${off(ctyOf(k))?'off':''}"><label class="ck"><input type="checkbox" data-tg="${k}" ${s2==='full'||(Z.lvl===0&&S.countries.has(k))?'checked':''} data-ind="${s2==='part'?1:''}"><span>${Z.lvl===0?drap(k):''}${esc(zName(k))}${k===CAPITAL[Z.cur]?` <em>${TT('capitale','capital')}</em>`:''}</span></label><i>${count(k)}</i>${hasKids(k)?`<button type="button" data-zoom="${k}" aria-label="${TT('Zoomer sur','Zoom to')} ${esc(zName(k))}">${ic('droite')}</button>`:'<s></s>'}</div>`;}).join('')}</div>
     ${sel.length?`<div class="msel">${sel.map(k=>`<button type="button" data-tg="${k}" aria-label="${TT('Retirer','Remove')} ${esc(zName(k))}">${esc(zName(k))}${ic('x')}</button>`).join('')}<button type="button" class="link" data-clear>${TT('Tout effacer','Clear all')}</button></div>`:''}
     <div class="mact" aria-live="polite">${home?`<a class="btn y" href="#/s?${sel.length?'z='+encodeURIComponent(zStr(Z.sel)):''}">${TT('Voir','See')} ${total} ${TT('annonces','ads')}</a>`:`<button type="button" class="btn" data-apply>${TT('Appliquer','Apply')} (${total})</button>`}<button type="button" class="btn o" data-savez>${ic('cloche')}${TT('Créer une alerte','Create an alert')}</button></div>
     ${home?`<button type="button" class="link mray" data-openloc>${ic('cible')}${S.geo?TT('Modifier ma ville et mon rayon','Change my city and radius'):TT('Chercher autour d’une ville','Search around a city')}</button>`:''}`;
    $$('[data-ind="1"]',panel).forEach(i=>i.indeterminate=true);}
  const chg=e=>{const i=e.target.closest('input[data-tg]');if(!i)return;const k=i.dataset.tg;if(zLevel(k)===1&&o.onCountry){o.onCountry(k);renderPanel();return;}toggle(k);};
  const clk=e=>{const z=e.target.closest('[data-zoom]');if(z){zoomTo(z.dataset.zoom);return;}const x=e.target.closest('button[data-tg]');if(x){toggle(x.dataset.tg);return;}
    if(e.target.closest('[data-clear]')){Z.sel.clear();paint();renderPanel();o.onChange&&o.onChange(new Set());return;}if(e.target.closest('[data-apply]')){o.onApply&&o.onApply(new Set(Z.sel));return;}
    if(e.target.closest('[data-savez]')){const P=!home&&S.route==='s'&&SP?new URLSearchParams(SP):new URLSearchParams();if(Z.sel.size)P.set('z',zStr(Z.sel));else P.delete('z');P.delete('bb');saveSearchModal(P);}};
  panel.addEventListener('change',chg);panel.addEventListener('click',clk);
  panel.addEventListener('pointerover',e=>{const d=e.target.closest('.mlis>div');survol(d&&!Z.busy?$('input',d).dataset.tg:null);});panel.addEventListener('pointerleave',()=>survol(null));

  function detruire(){if(!Z.alive)return;Z.alive=false;cancelAnimationFrame(id);io.disconnect();ro.disconnect();[L0,L2,L3].forEach(L=>L&&L.dispose());R.dispose();R.forceContextLoss();}
  PTS=silhouette('');if(home&&intro<9)lab.classList.add('off');renderPanel();boutons();etiquettes();paint();rayon();if(intro>=9)epingles();
  const seul=[...Z.sel];if(!home&&seul.length&&seul.every(k=>ctyOf(k)===ctyOf(seul[0])))setTimeout(()=>Z.alive&&zoomTo(ctyOf(seul[0])),450);
  return{paint,Z,zoomTo,refresh(){ADS=pool();etiquettes();paint();epingles();rayon();renderPanel();sale();},destroy:detruire};
};
})();
